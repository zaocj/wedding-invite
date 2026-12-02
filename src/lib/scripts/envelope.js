// @ts-nocheck
/* 信封模板：开屏「敲碎蜡封 → 掀开信盖 → 抽出信纸」。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('cv'), env = document.getElementById('env');
	if (!cv) return;
	var opened = false;
	function finish() {
		cv.classList.add('fade');
		I.show();
		setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 1100);
	}
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		if (I.fast) return finish();
		cv.classList.add('crack');
		setTimeout(function () { cv.classList.add('open'); }, 550);
		setTimeout(function () { cv.classList.add('rise'); }, 1550);
		setTimeout(finish, 3000);
	}
	cv.addEventListener('click', open);
	if (env) env.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
