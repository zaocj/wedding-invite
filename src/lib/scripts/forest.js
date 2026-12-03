// @ts-nocheck
/* 森系自然模板：开屏「tap to open」—— 花环放大淡出、叶子向四周迸散，然后进入正文。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('fn-cv');
	if (!cv) return;
	var hero = document.getElementById('fn-hero');
	var opened = false;
	function burst() {
		if (I.fast) return;
		for (var n = 0; n < 18; n++) {
			var an = Math.random() * 6.283, d = 140 + Math.random() * 220;
			var b = document.createElement('i');
			b.className = 'fn-bst';
			b.style.setProperty('--x', (Math.cos(an) * d).toFixed(0) + 'px');
			b.style.setProperty('--y', (Math.sin(an) * d).toFixed(0) + 'px');
			b.style.setProperty('--r', (Math.random() * 720 - 360).toFixed(0) + 'deg');
			b.style.background = n % 3 ? '#c98f7a' : '#7f8f47';
			b.style.animationDelay = n * 15 + 'ms';
			document.body.appendChild(b);
			setTimeout(function (x) { x.remove(); }, 1700, b);
		}
	}
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		cv.classList.add('open');
		burst();
		if (hero) hero.classList.add('hero-in');
		setTimeout(function () { cv.style.display = 'none'; I.show(); }, I.fast ? 50 : 1500);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
