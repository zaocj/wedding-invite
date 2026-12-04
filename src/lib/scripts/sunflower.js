// @ts-nocheck
/*
 * 向日葵田模板的开屏。依赖 invite.js
 * 1. 加 .play：花茎长上来 → 花萼张开、两层花瓣一片片绽放、花盘旋转长大 → 花田的向日葵从中间往两边冒出来 → 名字逐字写出 → 花瓣飘落、蜜蜂飞过（页面里有图片时先等加载，最多 2.5 秒）
 * 2. 轻触（.open）：镜头一路推进花盘，阳光一闪，露出正文
 */
(function () {
	var I = window.Invite, cv = document.getElementById('sf-cv');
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
