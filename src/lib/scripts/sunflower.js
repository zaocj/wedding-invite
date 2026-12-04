// @ts-nocheck
/*
 * 向日葵田模板的开屏。依赖 invite.js
 * 1. 等向日葵图加载好（最多 2.5 秒）再加 .play：太阳升起、天变亮 → 花田里低着头的向日葵从中间往两边抬头转向太阳 → 前景的大向日葵长出来 → 名字一笔笔写出来 → 蜜蜂飞进来
 * 2. 轻触（.open）：前景的花往两边分开、镜头推进花田，阳光一闪，露出正文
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
