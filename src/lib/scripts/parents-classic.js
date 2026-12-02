// @ts-nocheck
/* 中式红 · 父母版：开屏「翻开封口 → 信纸上移 → 封套淡出」。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('cv'), env = document.getElementById('env');
	if (!cv) return;
	var opened = false;
	function open(e) {
		if (opened) return;
		opened = true;
		I.tap();
		var b = e && e.currentTarget;
		if (b) {
			b.disabled = true;
			var txt = b.querySelector('[data-open-text]');
			if (txt) txt.textContent = '喜帖开启中';
		}
		if (env) env.classList.add('is-opening');
		cv.classList.add('go');
		setTimeout(function () {
			cv.style.display = 'none';
			I.show();
		}, I.fast ? 100 : 1100);
	}
	Array.prototype.forEach.call(cv.querySelectorAll('[data-open]'), function (b) {
		b.addEventListener('click', open);
	});
})();
