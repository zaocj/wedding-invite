// @ts-nocheck
/**
 * 访问统计上报（推广效果用），不依赖框架，页面里用 <script src defer data-page=...> 引入：
 *   - 请帖页 /<slug>：data-page="invite" data-inv="<请帖 id>"
 *       打开时报 view；点底部署名「我也做一份 →」报 credit，并把链接改成 /?from=credit
 *   - 模板广场 /：data-page="plaza"，打开时报 plaza
 *   - 模板预览 /templates/<id>：data-page="tpl" data-tpl="<模板 id>"，打开时报 tpl
 *   广场和预览页提交「用这套做请帖」（form action=/edit/new）时报 use。
 * 访客 ID 是 localStorage 里的随机串（存不了就每次新生成，等于不去重）。
 * 从署名进广场后 24 小时内，广场 / 预览 / 用这套的事件都带 src=credit，后台据此算转化。
 * 服务端规则（去重、排除主人和管理员）见 src/routes/api/hit/+server.ts。
 */
(function () {
	var me = document.currentScript;
	if (!me) return;
	var page = me.getAttribute('data-page');
	var inv = me.getAttribute('data-inv') || undefined;
	var tpl = me.getAttribute('data-tpl') || undefined;
	var DAY = 864e5;

	function store(k, v) {
		try {
			if (v === undefined) return localStorage.getItem(k);
			localStorage.setItem(k, v);
		} catch (e) {}
		return null;
	}

	var vid = store('mi_vid');
	if (!vid || !/^[a-z0-9]{16,32}$/.test(vid)) {
		vid = '';
		for (var i = 0; i < 24; i++) vid += 'abcdefghijklmnopqrstuvwxyz0123456789'.charAt(Math.floor(Math.random() * 36));
		store('mi_vid', vid);
	}

	// 从署名进来：记下时间，24 小时内算「署名带来的」
	if (/[?&]from=credit(&|$)/.test(location.search)) store('mi_src', 'credit:' + Date.now());
	var src;
	var s = store('mi_src');
	if (s && s.indexOf('credit:') === 0 && Date.now() - Number(s.slice(7)) < DAY) src = 'credit';

	function send(type, extra) {
		var body = { t: type, v: vid };
		if (inv) body.inv = inv;
		if (extra && extra.tpl) body.tpl = extra.tpl;
		if (src && type !== 'view' && type !== 'credit') body.src = src;
		var json = JSON.stringify(body);
		try {
			if (navigator.sendBeacon && navigator.sendBeacon('/api/hit', new Blob([json], { type: 'application/json' }))) return;
		} catch (e) {}
		try {
			fetch('/api/hit', { method: 'POST', body: json, headers: { 'content-type': 'application/json' }, keepalive: true, credentials: 'same-origin' });
		} catch (e) {}
	}

	if (page === 'invite') {
		send('view');
		document.addEventListener(
			'click',
			function (e) {
				var a = e.target && e.target.closest && e.target.closest('.credit a');
				if (!a) return;
				a.setAttribute('href', '/?from=credit');
				send('credit');
			},
			true
		);
	} else if (page === 'plaza' || page === 'tpl') {
		send(page, { tpl: tpl });
		document.addEventListener(
			'submit',
			function (e) {
				var f = e.target;
				if (!f || !f.getAttribute || f.getAttribute('action') !== '/edit/new') return;
				var input = f.querySelector('input[name="templateId"]');
				send('use', { tpl: input ? input.value : tpl });
			},
			true
		);
	}
})();
