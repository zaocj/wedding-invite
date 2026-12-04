// @ts-nocheck
/*
 * 繁花模板的开屏。依赖 invite.js
 * 1. 等四角的花图加载好（最多等 2.5 秒）再加 .play：金线画出拱门、玫瑰从四角长出来、名字逐字浮现、花瓣飘落
 * 2. 轻触：四角的花向外散开、拱门放大淡出，正文显出来
 */
(function () {
	var I = window.Invite, cv = document.getElementById('bl-cv');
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
		setTimeout(I.show, I.fast ? 0 : 650);
		setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 1700);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
