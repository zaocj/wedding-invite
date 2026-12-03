// @ts-nocheck
/* 水彩花园模板：开屏「轻触，晕开一场花事」。第一次点：水彩晕开、花苞开花、蝴蝶飞走；再点一次或 5.4 秒后进入正文。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('wc-cover');
	if (!cv) return;
	var hero = document.getElementById('wc-hero');
	var timer = 0, done = false;
	function finish() {
		if (done) return;
		done = true;
		clearTimeout(timer);
		cv.classList.add('out');
		if (hero) hero.classList.add('hero-in');
		setTimeout(function () { cv.style.display = 'none'; I.show(); }, I.fast ? 50 : 1100);
	}
	function open() {
		if (done) return;
		if (cv.classList.contains('lit')) { finish(); return; }
		I.tap();
		cv.classList.add('lit');
		timer = setTimeout(finish, I.fast ? 200 : 5400);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
