// @ts-nocheck
/*
 * 红囍剪纸模板的开屏。依赖 invite.js
 * 1. 加 .play：对折的红纸浮上来 → 金剪刀沿虚线剪一圈（SVG animateMotion，0.9s 时用 beginElement 启动）
 *    → 边角废纸掉落、镂空露出来 → 红纸展开成双喜窗花，窗后金光亮起 → 两只灯笼垂下来点亮 → 名字浮现
 * 2. 轻触（.open）：两半窗花像两扇窗往外推开，露出正文
 * 时间轴都写在 Papercut.svelte 的 CSS 里，这里只负责启动和点击。
 */
(function () {
	var I = window.Invite, cv = document.getElementById('pc-cv');
	if (!cv) return;
	cv.classList.add('play');
	var mv = document.getElementById('pc-mv');
	if (mv && mv.beginElement && !I.fast) {
		setTimeout(function () {
			try { mv.beginElement(); } catch (e) {}
		}, 900);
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
