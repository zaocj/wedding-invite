/**
 * 腾讯云 COS（只在服务端用）。永久密钥从 $env/dynamic/private 读，不会进前端包。
 * 浏览器上传走「预签名 URL + 原生 fetch PUT」：服务端给某一个对象键签一个几分钟有效的 PUT 地址，
 * 签名里带上 Content-Type 和 Content-Length，浏览器只能按申请时的类型和大小上传这一个文件。
 * 规则见 AGENTS.md「图片 / 音乐存储」，变量见 docs/ENV.md。
 */
import COS from 'cos-nodejs-sdk-v5';
import { env } from '$env/dynamic/private';

interface CosConfig {
	secretId: string;
	secretKey: string;
	bucket: string;
	region: string;
}

function readConfig(): CosConfig | null {
	const secretId = env.COS_SECRET_ID ?? '';
	const secretKey = env.COS_SECRET_KEY ?? '';
	const bucket = env.COS_BUCKET ?? '';
	const region = env.COS_REGION ?? '';
	if (!secretId || !secretKey || !bucket || !region) return null;
	return { secretId, secretKey, bucket, region };
}

/** COS 相关环境变量是否都配好了 */
export function cosConfigured(): boolean {
	return readConfig() !== null;
}

let client: { cos: COS; cfg: CosConfig } | null = null;

/** 进程内单例。没配环境变量时抛错（调用方先用 cosConfigured() 判断） */
export function getCos(): { cos: COS; cfg: CosConfig } {
	if (client) return client;
	const cfg = readConfig();
	if (!cfg) throw new Error('[cos] 缺少 COS_SECRET_ID / COS_SECRET_KEY / COS_BUCKET / COS_REGION，见 docs/ENV.md');
	client = { cos: new COS({ SecretId: cfg.secretId, SecretKey: cfg.secretKey }), cfg };
	return client;
}

/** 对象键里的每一段做 URL 编码，`/` 保留 */
function encodeKey(key: string): string {
	return key.split('/').map(encodeURIComponent).join('/');
}

export interface PresignedPut {
	/** 浏览器 PUT 的地址（COS 源站域名，签名在 query 里） */
	url: string;
	/** 浏览器 PUT 时必须带上的请求头（参与了签名，改了就 403） */
	headers: Record<string, string>;
	/** 地址失效时间，Unix 秒 */
	expiresAt: number;
}

/**
 * 给一个对象键签 PUT 上传地址。
 * Content-Length 也签进去了：浏览器发的文件大小必须和 size 完全一致，所以服务端校验过的大小上限不会被绕过。
 * 浏览器会根据 body 自动带 Content-Length，前端只需要手动设 Content-Type。
 */
export function presignPut(key: string, contentType: string, size: number, expiresSec = 600): PresignedPut {
	const { cos, cfg } = getCos();
	const auth = cos.getAuth({
		Method: 'PUT',
		Bucket: cfg.bucket,
		Region: cfg.region, // 传了 Bucket + Region，签名会带上 Host，防止拿去别的桶用
		Key: key,
		Expires: expiresSec,
		Headers: { 'Content-Type': contentType, 'Content-Length': String(size) }
	});
	return {
		url: `https://${cfg.bucket}.cos.${cfg.region}.myqcloud.com/${encodeKey(key)}?${auth}`,
		headers: { 'Content-Type': contentType },
		expiresAt: Math.floor(Date.now() / 1000) + expiresSec
	};
}

/** 删除一个对象（「我的照片」里删掉没有请帖在用的照片时用）。需要密钥有这个目录的 DeleteObject 权限 */
export function deleteObject(key: string): Promise<void> {
	const { cos, cfg } = getCos();
	return new Promise((resolve, reject) =>
		cos.deleteObject({ Bucket: cfg.bucket, Region: cfg.region, Key: key }, (err) => (err ? reject(err) : resolve()))
	);
}
