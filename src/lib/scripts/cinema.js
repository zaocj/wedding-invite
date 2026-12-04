// @ts-nocheck
/*
 * 港风电影模板的开屏。依赖 invite.js
 * 进场（加载完就播）：胶片片头倒数 3-2-1 → 白闪 → 出品字幕 → 上下黑边拉开露出画面、光斑扫过 → 两句黄色字幕
 * 轻触（.open）：放映机闪两下，黑边合上，整块淡出露出正文
 */
(function () {
	var I = window.Invite, cv = document.getElementById('cn-cv');
	if (!cv) return;
	cv.classList.add('play');

	var opened = false;
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		cv.classList.add('open');
		setTimeout(I.show, I.fast ? 0 : 900);
		setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 1700);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
