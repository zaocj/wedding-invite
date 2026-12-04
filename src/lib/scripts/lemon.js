// @ts-nocheck
/*
 * 地中海柠檬模板的开屏。依赖 invite.js
 * 1. 等柠檬图加载好（最多 2.5 秒）再加 .play：蓝色百叶窗推开 → 阳光照进来 → 柠檬枝从上面垂下、晃两下 → 瓷砖名牌弹出来
 * 2. 轻触（.open）：镜头穿过窗口推进去，白光一闪，露出正文
 */
(function () {
	var I = window.Invite, cv = document.getElementById('lm-cv');
	if (!cv) return;
	var imgs = Array.prototype.slice.call(cv.querySelectorAll('img'));
	var started = false;
	function play() {
		if (started) return;
		started = true;
		cv.classList.add('play');
	}
	var left = imgs.length;
	function one() { if (--left <= 0) play(); }
	imgs.forEach(function (im) {
		if (im.complete) one();
		else { im.addEventListener('load', one); im.addEventListener('error', one); }
	});
	if (!imgs.length) play();
	setTimeout(play, 2500);

	var opened = false;
	function open() {
		if (opened) return;
		opened = true;
		play();
		I.tap();
		cv.classList.add('open');
		setTimeout(I.show, I.fast ? 0 : 800);
		setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 1500);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
