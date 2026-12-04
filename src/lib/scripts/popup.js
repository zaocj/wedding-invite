// @ts-nocheck
/*
 * 立体书模板的开屏。依赖 invite.js
 * 进场（.play）：合着的书升上来 → 封面往前倒下变成「地面」那一页 → 纸做的城堡、树、名字横幅、新人、花丛从后往前一层层立起来
 *   → 太阳转、云飘、纸鸟飞，日期牌弹出
 * 轻触（.open）：镜头冲进书里，纸色一闪，露出正文
 */
(function () {
	var I = window.Invite, cv = document.getElementById('pb-cv');
	if (!cv) return;
	cv.classList.add('play');

	var opened = false;
	function open() {
		if (opened) return;
		opened = true;
		I.tap();
		cv.classList.add('open');
		setTimeout(I.show, I.fast ? 0 : 900);
		setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 1600);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
