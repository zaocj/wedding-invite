// @ts-nocheck
/* 杂志大片模板：开屏是一本杂志的封面，轻触后封面沿左边翻过去，露出目录页。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('ed-cv');
	if (!cv) return;
	var opened = false;
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		I.show();
		cv.classList.add('open');
		setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 1350);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
