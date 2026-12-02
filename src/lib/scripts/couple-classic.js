// @ts-nocheck
/* 中式红 · 新人版：开屏「印章裂开 → 花枝展开 → 信封飞出」。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('cv');
	if (!cv) return;
	var opened = false;
	function done() {
		cv.style.display = 'none';
		I.show();
	}
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		if (I.fast) return done();
		cv.classList.add('opening');
		setTimeout(function () {
			cv.classList.add('away');
			setTimeout(done, 800);
		}, 550);
	}
	Array.prototype.forEach.call(cv.querySelectorAll('[data-open]'), function (b) {
		b.addEventListener('click', open);
	});
})();
