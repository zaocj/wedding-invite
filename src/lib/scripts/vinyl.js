// @ts-nocheck
/*
 * 黑胶唱片模板的开屏。依赖 invite.js
 * 1. 进场（.play）：聚光灯亮起 → 封套从下面升上来 → 唱片滑出、转起来 → 标题逐行出现
 * 2. 轻触（.open）：音乐开始（Invite.tap），唱臂摆到唱片上，频谱跳动；
 *    1.6 秒后整块向上收起（.go），露出正文
 */
(function () {
	var I = window.Invite, cv = document.getElementById('vy-cv');
	if (!cv) return;
	var started = false;
	function play() {
		if (started) return;
		started = true;
		cv.classList.add('play');
	}
	var im = cv.querySelector('.sl-img');
	if (im && !im.complete) {
		im.addEventListener('load', play);
		im.addEventListener('error', play);
		setTimeout(play, 1500);
	} else play();

	var opened = false;
	function open() {
		if (opened) return;
		opened = true;
		play();
		cv.classList.add('open');
		// 音乐必须在点击的同一时刻开始播放（iOS 只认用户手势里的 play），唱针 0.6 秒后落下，听感上刚好接上
		I.tap();
		setTimeout(function () {
			cv.classList.add('go');
			I.show();
			setTimeout(function () { cv.style.display = 'none'; }, I.fast ? 30 : 1100);
		}, I.fast ? 0 : 1700);
	}
	cv.addEventListener('click', open);
	cv.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
	});
})();
