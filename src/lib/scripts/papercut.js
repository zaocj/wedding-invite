// @ts-nocheck
/*
 * 红囍剪纸模板的开屏。依赖 invite.js
 * 1. 加 .play：对折的红纸浮上来 → 金剪刀在纸上左闪右闪（每 0.22 秒跳一处、刀尖闪一下），剪到的碎片掉下去，最后剩下一个「喜」
 *    → 红纸展开成「囍」，字后金光亮起 → 两只灯笼垂下来点亮 → 名字浮现（这些时间轴写在 Papercut.svelte 的 CSS 里）
 * 2. 轻触（.open）：两半像两扇窗往外推开，露出正文
 */
(function () {
	var I = window.Invite, cv = document.getElementById('pc-cv');
	if (!cv) return;
	cv.classList.add('play');

	var cut = cv.querySelector('.cut'), sc = cv.querySelector('.scis'), spark = cv.querySelector('.spark');
	var pcs = cut ? cut.querySelectorAll('.pz') : [];
	var order = [];
	try { order = JSON.parse(cut.getAttribute('data-order')); } catch (e) {}

	if (I.fast || !sc) {
		for (var k = 0; k < pcs.length; k++) pcs[k].style.display = 'none';
	} else {
		var START = 800, STEP = 220;
		order.forEach(function (idx, n) {
			var p = pcs[idx];
			if (!p) return;
			setTimeout(function () {
				// SVG 坐标 -150~150 → 舞台的 0%~100%；剪刀尖朝左朝右交替，再随机偏一点
				var x = +p.getAttribute('data-x'), y = +p.getAttribute('data-y');
				sc.style.left = (50 + x / 3) + '%';
				sc.style.top = (50 + y / 3) + '%';
				sc.style.setProperty('--r', ((n % 2 ? 160 : -20) + Math.random() * 40) + 'deg');
				sc.classList.add('on');
			}, START + n * STEP);
			setTimeout(function () {
				spark.classList.remove('sn');
				void spark.offsetWidth;
				spark.classList.add('sn');
				p.classList.add('off');
			}, START + n * STEP + 140);
		});
		setTimeout(function () { sc.classList.add('gone'); }, START + order.length * STEP + 120);
	}

	var opened = false;
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		cv.classList.add('open');
		setTimeout(I.show, I.fast ? 0 : 750);
		setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 1400);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
