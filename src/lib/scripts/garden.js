// @ts-nocheck
/* 花园模板：开屏「推开花园之门」+ 花瓣飘落。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('cv');
	if (!cv) return;
	var opened = false;
	function petals() {
		if (I.fast) return;
		for (var i = 0; i < 22; i++) {
			var p = document.createElement('i');
			p.className = 'pt';
			p.style.left = Math.random() * 100 + 'vw';
			p.style.setProperty('--t', 4 + Math.random() * 3 + 's');
			p.style.setProperty('--x', Math.random() * 120 - 60 + 'px');
			p.style.setProperty('--r', Math.random() * 540 - 270 + 'deg');
			p.style.animationDelay = Math.random() * 1.6 + 's';
			p.style.background = Math.random() > 0.4 ? '#C98482' : '#F4EBD9';
			document.body.appendChild(p);
			setTimeout(function (x) { x.remove(); }, 8000, p);
		}
	}
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		cv.classList.add('open');
		petals();
		setTimeout(function () {
			cv.classList.add('go');
			document.body.classList.add('shown');
			setTimeout(function () { cv.style.display = 'none'; I.show(); }, I.fast ? 50 : 1000);
		}, I.fast ? 200 : 1500);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
