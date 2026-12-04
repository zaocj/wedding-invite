// @ts-nocheck
/* 水墨东方模板：开屏「轻触展卷」—— 朱印盖下，整幅立轴向上卷起，露出正文。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('iw-cv');
	if (!cv) return;
	var opened = false;
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		cv.classList.add('open');
		setTimeout(function () {
			cv.classList.add('go');
			I.show();
			setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 1300);
		}, I.fast ? 0 : 900);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
