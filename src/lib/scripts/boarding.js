// @ts-nocheck
/*
 * 海岛度假（登机牌）模板的开屏。依赖 invite.js
 * 进场（加载完就播）：云飘过 → 小飞机拖着名字横幅飞过 → 登机牌从打印口一格一格打出来 → 入境章盖下
 * 轻触（.open）：登机牌沿虚线撕下存根、往上飞走，整块向上收起露出正文
 */
(function () {
	var I = window.Invite, cv = document.getElementById('bd-cv');
	if (!cv) return;
	cv.classList.add('play');

	var opened = false;
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		cv.classList.add('open');
		setTimeout(function () {
			cv.classList.add('go');
			I.show();
			setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 1000);
		}, I.fast ? 0 : 1100);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
