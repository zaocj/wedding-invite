#!/usr/bin/env bash
# 部署到腾讯云服务器（Docker 官方 Node 镜像 + 挂载 build，前面是服务器上已有的 Nginx）。在本机项目根目录运行：
#
#   scripts/deploy.sh setup      第一次：建目录，用本机 .env 生成服务器 .env（已存在就不动）
#   scripts/deploy.sh            检查 + 构建 + 上传一个新版本 + 装依赖 + 备份并迁移数据库 + 切换 + 重启 + 健康检查
#   scripts/deploy.sh rollback   切回上一个版本并重启（数据库不回滚，迁移前的备份在 /var/lib/wedding-invite/backups/）
#
# 服务器布局：
#   /srv/wedding-invite/compose.yaml   deploy/compose.yaml 的副本
#   /srv/wedding-invite/.env           生产环境变量（600）
#   /srv/wedding-invite/releases/<时间>/  build/ + package.json + 生产 node_modules + drizzle/ + scripts/migrate.js、backup-db.js、rsvp-link.js、assign-owner.js、music.js、create-user.js
#   /srv/wedding-invite/current        → 当前版本的符号链接
#   /var/lib/wedding-invite/app.db     数据库（容器里是 /data/app.db）
#
# 需要：本机能 `ssh $DEPLOY_HOST`（密钥登录），服务器用户有免密 sudo（docker 用 sudo 跑）。
set -euo pipefail

HOST=${DEPLOY_HOST:-ubuntu@124.222.10.61}
APP=/srv/wedding-invite
DATA=/var/lib/wedding-invite
IMAGE=mirror.ccs.tencentyun.com/library/node:22-bookworm-slim
KEEP=5
SITE=https://minvitation.site

cd "$(dirname "$0")/.."
remote() { ssh -o BatchMode=yes "$HOST" "$@"; }

case "${1:-deploy}" in
setup)
	remote "set -e
		sudo mkdir -p $APP/releases $DATA/backups
		sudo chown -R 1000:1000 $APP $DATA
		chmod 750 $DATA
		sudo docker pull -q $IMAGE"
	if remote "test -f $APP/.env"; then
		echo '· 服务器 .env 已存在，没有改动'
	else
		[ -f .env ] || { echo '本机没有 .env'; exit 1; }
		# 只取需要的变量，值不打印；PUBLIC_SITE_URL 固定为正式域名
		{ grep -E '^(PUBLIC_|COS_)' .env | grep -v '^PUBLIC_SITE_URL='; echo "PUBLIC_SITE_URL=$SITE"; } |
			remote "umask 077; cat > $APP/.env"
		echo '✓ 已生成服务器 .env'
	fi
	echo '✓ setup 完成'
	;;

deploy)
	git diff --quiet 2>/dev/null || echo '! 注意：有未提交的改动，也会一起部署'
	npm run check
	npm run build
	REL=$(date +%Y%m%d-%H%M%S)
	echo "→ 上传版本 $REL"
	# 用 tar 打包上传（macOS 自带的 openrsync 不一定支持 -R）；COPYFILE_DISABLE 防止带上 ._ 文件
	COPYFILE_DISABLE=1 tar --no-xattrs --no-mac-metadata -czf - build package.json package-lock.json drizzle scripts/migrate.js scripts/backup-db.js scripts/rsvp-link.js scripts/assign-owner.js scripts/music.js scripts/create-user.js |
		remote "mkdir -p $APP/releases/$REL && tar -xzf - -C $APP/releases/$REL"
	remote "cat > $APP/compose.yaml" < deploy/compose.yaml
	remote "set -e
		cd $APP/releases/$REL
		echo '→ 安装生产依赖'
		sudo docker run --rm -u 1000:1000 -v \$PWD:/app -w /app -e HOME=/tmp -e npm_config_update_notifier=false \
			-e npm_config_registry=https://registry.npmmirror.com \
			-e npm_config_better_sqlite3_binary_host=https://registry.npmmirror.com/-/binary/better-sqlite3 \
			$IMAGE npm ci --omit=dev --no-audit --no-fund --loglevel=error
		if [ -f $DATA/app.db ]; then
			echo '→ 备份数据库'
			sqlite3 $DATA/app.db \".backup $DATA/backups/app-$REL.db\"
			ls -1t $DATA/backups/app-*.db | tail -n +11 | xargs -r rm -f
		fi
		echo '→ 迁移数据库'
		sudo docker run --rm -u 1000:1000 -v \$PWD:/app:ro -v $DATA:/data -w /app -e DATABASE_URL=/data/app.db \
			$IMAGE node scripts/migrate.js
		cd $APP
		ln -sfn releases/$REL current.tmp && mv -Tf current.tmp current
		echo '→ 重启容器'
		sudo docker compose up -d --force-recreate --remove-orphans
		for i in \$(seq 1 30); do
			code=\$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/ || true)
			case \$code in 2??|3??|404) echo \"✓ 新版本已启动（HTTP \$code）\"; break;; esac
			[ \$i = 30 ] && { echo '✗ 30 秒内没起来，看日志：sudo docker compose -f $APP/compose.yaml logs --tail 50'; exit 1; }
			sleep 1
		done
		ls -1d releases/* | sort | head -n -$KEEP | xargs -r rm -rf"
	echo "✓ 部署完成：$REL"
	;;

rollback)
	remote "set -e
		cd $APP
		cur=\$(readlink current)
		prev=\$(ls -1d releases/* | sort | grep -B1 -x \"\$cur\" | head -n 1)
		[ -n \"\$prev\" ] && [ \"\$prev\" != \"\$cur\" ] || { echo '没有更早的版本'; exit 1; }
		ln -sfn \$prev current.tmp && mv -Tf current.tmp current
		sudo docker compose up -d --force-recreate
		echo \"✓ 已回滚：\$cur → \$prev\""
	;;

*)
	echo "用法：$0 [setup|deploy|rollback]"
	exit 1
	;;
esac
