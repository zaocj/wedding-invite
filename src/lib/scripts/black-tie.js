// @ts-nocheck
/* 黑白礼服模板：开屏点开后内容淡出、中线拉开、上下幕布滑走；回执的出席人数加减。依赖 invite.js */
(function () {
	var I = window.Invite, cv = document.getElementById('bt-cv');

	if (cv) {
		var opened = false;
		var open = function () {
			if (opened) return;
			opened = true;
			I.tap();
			cv.classList.add('open');
			// 幕布开始滑走时正文出现，首屏照片同步开始缓慢缩放
			setTimeout(function () { I.show(); }, I.fast ? 0 : 800);
			setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 2000);
		};
		cv.addEventListener('click', open);
		cv.addEventListener('keydown', function (e) {
			if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
		});
	}

	/* 回执：人数加减（1–10），选「遗憾缺席」时隐藏人数 */
	var form = document.querySelector('form[data-rsvp]');
	if (!form) return;
	var guests = form.querySelector('input[name="guests"]');
	var out = form.querySelector('[data-bt-count]');
	var row = form.querySelector('[data-bt-guests]');
	Array.prototype.forEach.call(form.querySelectorAll('[data-bt-step]'), function (b) {
		b.addEventListener('click', function () {
			var n = Math.max(1, Math.min(10, (+guests.value || 1) + +b.getAttribute('data-bt-step')));
			guests.value = n;
			out.textContent = n;
		});
	});
	Array.prototype.forEach.call(form.querySelectorAll('[data-pick] button[data-v]'), function (b) {
		b.addEventListener('click', function () {
			if (row) row.classList.toggle('off', b.getAttribute('data-v') === 'no');
		});
	});
})();
