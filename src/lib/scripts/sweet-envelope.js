// @ts-nocheck
/* 信封甜心模板：开屏「轻点信封，打开请帖」—— 翻开信封盖、信纸抽出，然后淡出进入正文。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('se-cv');
	if (!cv) return;
	var opened = false;
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		cv.classList.add('open');
		setTimeout(function () {
			cv.classList.add('go');
			document.body.classList.add('shown');
			setTimeout(function () { cv.style.display = 'none'; I.show(); }, I.fast ? 50 : 950);
		}, I.fast ? 200 : 1900);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
