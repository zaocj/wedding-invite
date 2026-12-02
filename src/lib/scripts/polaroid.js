// @ts-nocheck
/* 拍立得模板：开屏「翻开手帐」 + 照片墙点击放大。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('cv'), bk = document.getElementById('bk');
	if (cv && bk) {
		var opened = false;
		var open = function () {
			if (opened) return;
			opened = true;
			I.tap();
			cv.classList.add('go');
			document.body.classList.add('shown');
			setTimeout(I.show, I.fast ? 30 : 700);
			setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 60 : 1900);
		};
		bk.addEventListener('click', open);
		bk.addEventListener('keydown', function (e) {
			if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
		});
	}
	document.querySelectorAll('.wall .pol').forEach(function (p) {
		p.addEventListener('click', function () { p.classList.toggle('up'); });
	});
})();
