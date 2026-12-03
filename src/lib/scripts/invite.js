// @ts-nocheck
/*
 * 请帖页公共脚本（所有模板共用，原生 JS，无依赖）
 * 页面本身是 SSR 出来的纯 HTML（csr = false），这里只负责需要 JS 的交互：
 *   开屏后的滚动出现、页面自动滚动、背景音乐、倒计时、复制地址、出席回执、相册（轮播 / 卡片堆叠 / 滚动视差 / 胶片条 / 灯箱）。
 * 通过 data-* 属性和模板约定，不认识具体模板。
 * 各模板自己的开屏动画在 src/lib/scripts/<模板>.js 里，打开时调用 Invite.tap() 和 Invite.show()。
 */
(function () {
	'use strict';
	var $ = function (s, r) { return (r || document).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
	var fast = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
	var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
	var fill = function (tpl, vars) {
		return String(tpl || '').replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : ''; });
	};

	/* ---------- 背景音乐 ---------- */
	var mb = $('#mb');
	var au = null;
	if (mb && mb.getAttribute('data-src')) {
		au = new Audio(mb.getAttribute('data-src'));
		au.loop = true;
		au.preload = 'none';
		mb.classList.add('has');
		mb.addEventListener('click', function () {
			if (au.paused) { au.play().then(function () { mb.classList.add('on'); }, function () {}); }
			else { au.pause(); mb.classList.remove('on'); }
		});
	}

	/* ---------- 滚动出现 ---------- */
	var io = null;
	if ('IntersectionObserver' in window && !fast) {
		io = new IntersectionObserver(function (es) {
			es.forEach(function (e) {
				if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
			});
		}, { threshold: 0.12 });
	}
	function reveal() {
		$$('.rv').forEach(function (e) { if (io) io.observe(e); else e.classList.add('in'); });
	}

	var shown = false;
	var onShow = [];
	var Invite = {
		fast: fast,
		/** 用户第一次点击开屏时调用（必须在点击回调里同步调用，iOS/微信才允许播放音乐） */
		tap: function () {
			if (au && au.paused) au.play().then(function () { mb.classList.add('on'); }, function () {});
		},
		/** 开屏动画结束、正文该出现时调用 */
		show: function () {
			if (shown) return;
			shown = true;
			document.body.classList.add('shown');
			document.body.classList.remove('lock');
			window.scrollTo(0, 0);
			reveal();
			onShow.forEach(function (fn) { fn(); });
		}
	};
	window.Invite = Invite;

	// 有开屏时先锁住滚动；没有开屏就直接显示
	if ($('[data-cover]')) document.body.classList.add('lock');
	else Invite.show();

	// 微信内置浏览器：WeixinJSBridge 就绪后可以自动播放（用户仍可点按钮暂停）
	document.addEventListener('WeixinJSBridgeReady', function () { Invite.tap(); }, false);

	/* ---------- 页面自动滚动 ----------
	 * 根节点带 data-autoscroll[=速度px/s] 时启用（默认 80 px/s）：
	 *   - 开屏打开（Invite.show）后停留 1.5 秒再匀速向下滚动
	 *   - 轻触即停：用户触摸、滚轮、按下、按键或聚焦表单时立即停止（点音乐按钮 #mb 不打断）
	 *   - 滚到底部自动停止；切到后台暂停计时；prefers-reduced-motion: reduce 时不启动
	 */
	(function () {
		var el = $('[data-autoscroll]');
		if (!el || fast) return;
		var raw = el.getAttribute('data-autoscroll');
		var speed = raw === '' || raw === 'true' ? 80 : parseFloat(raw);
		if (!(speed > 0)) return;

		var stopped = false;
		var startTimer = 0;
		var rafId = 0;
		var lastTs = 0;
		var pos = 0;

		function isMusicBtn(target) {
			return !!(mb && target && (target === mb || (mb.contains && mb.contains(target))));
		}
		function stop() {
			if (stopped) return;
			stopped = true;
			clearTimeout(startTimer);
			cancelAnimationFrame(rafId);
			window.removeEventListener('touchstart', onInteract);
			window.removeEventListener('wheel', onInteract);
			window.removeEventListener('pointerdown', onInteract);
			window.removeEventListener('keydown', onInteract);
			document.removeEventListener('focusin', onInteract);
			document.removeEventListener('visibilitychange', onVis);
		}
		function onInteract(e) {
			if (isMusicBtn(e.target)) return;
			stop();
		}
		function onVis() {
			lastTs = 0;
		}
		function step(ts) {
			if (stopped) return;
			if (document.hidden) {
				lastTs = 0;
				rafId = requestAnimationFrame(step);
				return;
			}
			if (!lastTs) {
				lastTs = ts;
				pos = window.scrollY || window.pageYOffset || 0;
			} else {
				var dt = Math.min((ts - lastTs) / 1000, 0.1);
				lastTs = ts;
				pos += speed * dt;
				var maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
				if (pos >= maxY - 0.5) {
					window.scrollTo(0, maxY);
					stop();
					return;
				}
				window.scrollTo(0, pos);
			}
			rafId = requestAnimationFrame(step);
		}
		function begin() {
			if (stopped) return;
			window.addEventListener('touchstart', onInteract, { passive: true });
			window.addEventListener('wheel', onInteract, { passive: true });
			window.addEventListener('pointerdown', onInteract, { passive: true });
			window.addEventListener('keydown', onInteract);
			document.addEventListener('focusin', onInteract);
			document.addEventListener('visibilitychange', onVis);
			startTimer = setTimeout(function () {
				if (stopped) return;
				pos = window.scrollY || window.pageYOffset || 0;
				var maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
				if (pos >= maxY - 0.5) { stop(); return; }
				rafId = requestAnimationFrame(step);
			}, 1500);
		}

		if (shown) begin();
		else onShow.push(begin);
	})();

	/* ---------- 倒计时 ---------- */
	$$('[data-countdown]').forEach(function (box) {
		var T = new Date(box.getAttribute('data-countdown')).getTime();
		if (isNaN(T)) return;
		var get = function (k) { return $('[data-cd="' + k + '"]', box); };
		var text = $('[data-cd-text]', box);
		var cells = $('[data-cd-cells]', box);
		function tick() {
			var s = T - Date.now();
			if (s <= 0) {
				if (get('d')) get('d').textContent = '0';
				if (cells && box.hasAttribute('data-cd-hide-when-done')) cells.style.display = 'none';
				if (text) {
					text.textContent = s > -864e5 ? text.getAttribute('data-today') || '' : text.getAttribute('data-after') || '';
				}
				return false;
			}
			var d = Math.floor(s / 864e5);
			if (get('d')) get('d').textContent = d;
			if (get('h')) get('h').textContent = pad(Math.floor((s % 864e5) / 36e5));
			if (get('m')) get('m').textContent = pad(Math.floor((s % 36e5) / 6e4));
			if (get('s')) get('s').textContent = pad(Math.floor((s % 6e4) / 1e3));
			if (text && text.getAttribute('data-tpl')) text.textContent = fill(text.getAttribute('data-tpl'), { d: d });
			return true;
		}
		if (tick()) {
			var iv = setInterval(function () { if (!tick()) clearInterval(iv); }, 1000);
		}
	});

	/* ---------- 复制地址 ---------- */
	$$('[data-copy]').forEach(function (b) {
		var label = b.textContent;
		b.addEventListener('click', function () {
			var done = function (t) { b.textContent = t; setTimeout(function () { b.textContent = label; }, 2000); };
			try {
				navigator.clipboard.writeText(b.getAttribute('data-copy')).then(
					function () { done('已复制'); },
					function () { done('请长按地址复制'); }
				);
			} catch (err) { done('请长按地址复制'); }
		});
	});

	/* ---------- 单选按钮组（如“一定到 / 去不了”） ---------- */
	$$('[data-pick]').forEach(function (g) {
		var input = $('input[name="' + g.getAttribute('data-pick') + '"]', g.closest('form') || document);
		var btns = $$('button[data-v]', g);
		btns.forEach(function (b) {
			b.addEventListener('click', function () {
				if (input) input.value = b.getAttribute('data-v');
				btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
			});
		});
	});

	/* ---------- 相册轮播 ----------
	 * [data-carousel]（可选 data-autoplay=毫秒）
	 *   [data-track]   横向滚动 + scroll-snap 的容器（需 position: relative），子元素就是每一张
	 *   [data-prev] / [data-next]  上一张 / 下一张
	 *   [data-dot]     每张一个圆点，当前的加 .on
	 *   [data-index]   显示「01 / 06」
	 *   [data-toggle]  暂停 / 继续自动播放，暂停时容器加 .paused
	 * 当前那张加 .on，容器加 .js（模板可据此只在有 JS 时做「非当前张变暗」）。
	 * 自动播放只在请帖已打开、轮播在屏幕内、页面可见时进行；手指按住时暂停。
	 */
	$$('[data-carousel]').forEach(function (c) {
		var track = $('[data-track]', c);
		if (!track) return;
		var slides = Array.prototype.slice.call(track.children);
		var n = slides.length;
		if (!n) return;
		var dots = $$('[data-dot]', c);
		var idx = $('[data-index]', c);
		var toggle = $('[data-toggle]', c);
		var delay = +(c.getAttribute('data-autoplay') || 0);
		var playing = delay > 0 && !fast;
		var cur = -1, timer = 0, raf = 0, inView = false, holding = false;
		c.classList.add('js');

		function mark(i) {
			if (i === cur) return;
			cur = i;
			slides.forEach(function (s, k) { s.classList.toggle('on', k === i); });
			dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
			if (idx) idx.textContent = pad(i + 1) + ' / ' + pad(n);
		}
		function offset(i) {
			var s = slides[i];
			return s.offsetLeft + s.offsetWidth / 2 - track.clientWidth / 2;
		}
		function nearest() {
			var best = 0, bd = Infinity;
			for (var k = 0; k < n; k++) {
				var d = Math.abs(offset(k) - track.scrollLeft);
				if (d < bd) { bd = d; best = k; }
			}
			return best;
		}
		function go(i, instant) {
			i = (i + n) % n;
			track.scrollTo({ left: offset(i), behavior: instant || fast ? 'auto' : 'smooth' });
			mark(i);
		}
		function schedule() {
			clearTimeout(timer);
			if (playing && shown && inView && !holding && !document.hidden && n > 1) {
				timer = setTimeout(function () { go(cur + 1); schedule(); }, delay);
			}
		}

		track.addEventListener('scroll', function () {
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(function () { mark(nearest()); });
		}, { passive: true });
		track.addEventListener('pointerdown', function () { holding = true; clearTimeout(timer); });
		window.addEventListener('pointerup', function () { if (holding) { holding = false; schedule(); } });
		window.addEventListener('pointercancel', function () { if (holding) { holding = false; schedule(); } });

		var prev = $('[data-prev]', c), next = $('[data-next]', c);
		if (prev) prev.addEventListener('click', function () { go(cur - 1); schedule(); });
		if (next) next.addEventListener('click', function () { go(cur + 1); schedule(); });
		dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); schedule(); }); });
		if (toggle) {
			if (!playing) { c.classList.add('paused'); toggle.setAttribute('aria-label', '继续相册自动播放'); }
			toggle.addEventListener('click', function () {
				playing = !playing;
				c.classList.toggle('paused', !playing);
				toggle.setAttribute('aria-label', playing ? '暂停相册自动播放' : '继续相册自动播放');
				schedule();
			});
		}
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (es) { inView = es[0].isIntersecting; schedule(); }, { threshold: 0.25 }).observe(c);
		} else {
			inView = true;
		}
		document.addEventListener('visibilitychange', schedule);
		onShow.push(function () { go(cur < 0 ? 0 : cur, true); schedule(); });
		go(0, true);
		schedule();
	});

	/* ---------- 相册 · 卡片堆叠 ----------
	 * [data-stack]（可选 data-autoplay=毫秒、data-loop）
	 *   [data-deck]   一摞卡片的容器（touch-action: pan-y，竖向滑动仍然滚动页面）
	 *   [data-card]   每张卡片，第一张在最上面
	 *   [data-st-prev] / [data-st-next]  上一张 / 下一张；[data-index] 显示「01 / 06」
	 *   [data-replay] 不循环时，全部滑走后显示「再看一遍」
	 * 左右拖动最上面的卡片超过 1/4 宽度（或快速甩动）就飞走；轻点 = 下一张。
	 * 自动播放和轮播一样：请帖已打开、在屏幕内、页面可见、手指没按住时才走。
	 */
	$$('[data-stack]').forEach(function (c) {
		var deck = $('[data-deck]', c);
		if (!deck) return;
		var cards = $$('[data-card]', deck);
		var n = cards.length;
		if (!n) return;
		var loop = c.hasAttribute('data-loop');
		var delay = +(c.getAttribute('data-autoplay') || 0);
		var playing = delay > 0 && !fast && n > 1;
		var idx = $('[data-index]', c);
		var replay = $('[data-replay]', deck);
		var TILT = [0, -3, 2.5, -1.5];
		var order = cards.map(function (_, i) { return i; }); // order[0] 在最上面
		var gone = []; // 不循环时已滑走的卡片（后进先出，「上一张」拿回来）
		var busy = false, timer = 0, inView = false, holding = false;
		var DUR = fast ? 0 : 420;
		c.classList.add('js');

		function pose(el, k) {
			var d = Math.min(k, 3);
			el.style.transform = 'translate3d(0,' + d * 12 + 'px,0) scale(' + (1 - d * 0.05) + ') rotate(' + TILT[d] + 'deg)';
			el.style.opacity = k > 3 ? '0' : '1';
			el.style.zIndex = String(n - k);
			el.style.pointerEvents = k === 0 ? '' : 'none';
			el.setAttribute('aria-hidden', k === 0 ? 'false' : 'true');
		}
		function layout() {
			order.forEach(function (ci, k) { pose(cards[ci], k); });
			if (idx) idx.textContent = pad(order.length ? order[0] + 1 : n) + ' / ' + pad(n);
			if (replay) replay.hidden = order.length > 0;
		}
		function away(el, dir) {
			var w = deck.offsetWidth;
			el.style.transform = 'translate3d(' + dir * w * 1.35 + 'px,-24px,0) rotate(' + dir * 18 + 'deg)';
			el.style.opacity = '0';
			el.style.pointerEvents = 'none';
		}
		/** 最上面一张飞走（dir = -1 往左，1 往右） */
		function fling(dir) {
			if (busy || !order.length || (loop && n < 2)) return;
			busy = true;
			var ci = order.shift();
			var el = cards[ci];
			el.style.transition = '';
			away(el, dir);
			layout();
			setTimeout(function () {
				if (loop) {
					// 悄悄放到最底下，再淡入
					order.push(ci);
					el.style.transition = 'none';
					pose(el, order.length - 1);
					el.style.opacity = '0';
					void el.offsetWidth;
					el.style.transition = '';
					layout();
				} else {
					gone.push(ci);
					el.style.zIndex = '0';
				}
				busy = false;
			}, DUR);
		}
		/** 上一张：从左边飞回来盖在最上面 */
		function back() {
			if (busy) return;
			var ci = loop ? (n > 1 ? order.pop() : undefined) : gone.pop();
			if (ci === undefined) return;
			var el = cards[ci];
			el.style.transition = 'none';
			el.style.zIndex = String(n + 1);
			away(el, -1);
			void el.offsetWidth;
			el.style.transition = '';
			order.unshift(ci);
			layout();
		}
		function restart() {
			while (gone.length) order.push(gone.shift());
			cards.forEach(function (el) { el.style.transition = 'none'; });
			layout();
			void deck.offsetWidth;
			cards.forEach(function (el) { el.style.transition = ''; });
			schedule();
		}
		function schedule() {
			clearTimeout(timer);
			if (playing && shown && inView && !holding && !document.hidden && order.length > (loop ? 0 : 1)) {
				timer = setTimeout(function () { fling(-1); schedule(); }, delay);
			}
		}

		// 拖动：先判断方向，横向才接管；竖向交给浏览器滚动页面（会触发 pointercancel）
		var pid = null, sx = 0, sy = 0, dx = 0, axis = '', t0 = 0;
		deck.addEventListener('pointerdown', function (e) {
			if (busy || !order.length || pid !== null) return;
			if (e.pointerType === 'mouse' && e.button !== 0) return;
			if (replay && e.target === replay) return;
			pid = e.pointerId; sx = e.clientX; sy = e.clientY; dx = 0; axis = ''; t0 = Date.now();
			holding = true;
			clearTimeout(timer);
		});
		deck.addEventListener('pointermove', function (e) {
			if (e.pointerId !== pid || !order.length) return;
			var mx = e.clientX - sx, my = e.clientY - sy;
			if (!axis) {
				if (Math.abs(mx) < 6 && Math.abs(my) < 6) return;
				axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
				if (axis === 'x') { try { deck.setPointerCapture(pid); } catch (err) {} }
			}
			if (axis !== 'x') return;
			dx = mx;
			var el = cards[order[0]];
			el.style.transition = 'none';
			el.style.transform = 'translate3d(' + dx + 'px,' + my * 0.15 + 'px,0) rotate(' + (dx / deck.offsetWidth) * 14 + 'deg)';
		});
		function end(e) {
			if (e.pointerId !== pid) return;
			pid = null;
			holding = false;
			if (axis === 'x' && order.length) {
				var v = Math.abs(dx) / Math.max(1, Date.now() - t0);
				cards[order[0]].style.transition = '';
				if (Math.abs(dx) > deck.offsetWidth * 0.25 || (v > 0.5 && Math.abs(dx) > 30)) fling(dx > 0 ? 1 : -1);
				else layout();
			} else if (!axis && e.type === 'pointerup' && deck.contains(e.target)) {
				fling(-1); // 轻点 = 下一张
			}
			schedule();
		}
		// 松手可能在卡片外面（没进入横向拖动时不会捕获指针），所以在 window 上收尾
		window.addEventListener('pointerup', end);
		window.addEventListener('pointercancel', end);
		deck.addEventListener('dragstart', function (e) { e.preventDefault(); });

		var prev = $('[data-st-prev]', c), next = $('[data-st-next]', c);
		if (prev) prev.addEventListener('click', function () { back(); schedule(); });
		if (next) next.addEventListener('click', function () { fling(-1); schedule(); });
		if (replay) replay.addEventListener('click', restart);
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (es) { inView = es[0].isIntersecting; schedule(); }, { threshold: 0.4 }).observe(c);
		} else {
			inView = true;
		}
		document.addEventListener('visibilitychange', schedule);
		onShow.push(schedule);
		layout();
		schedule();
	});

	/* ---------- 相册 · 滚动视差 ----------
	 * [data-parallax=强度]（0–0.6）里的每个 [data-px]：比外框高出「强度」倍，
	 * 随页面滚动在外框里上下错位移动。只更新屏幕附近的图片，用 transform 不触发重排。
	 */
	$$('[data-parallax]').forEach(function (c) {
		var s = parseFloat(c.getAttribute('data-parallax') || '0');
		if (!(s > 0) || fast) return;
		var items = $$('[data-px]', c);
		if (!items.length) return;
		var live = [];
		var ticking = false;
		function update() {
			ticking = false;
			var vh = window.innerHeight || document.documentElement.clientHeight;
			live.forEach(function (el) {
				var r = el.parentNode.getBoundingClientRect();
				// p：外框中心在屏幕中心下方 = 正，上方 = 负，范围 -1…1
				var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
				p = Math.max(-1, Math.min(1, p));
				el.style.transform = 'translate3d(0,' + (-p * s * r.height / 2).toFixed(1) + 'px,0)';
			});
		}
		function req() {
			if (!ticking && live.length) { ticking = true; requestAnimationFrame(update); }
		}
		if ('IntersectionObserver' in window) {
			var ob = new IntersectionObserver(function (es) {
				es.forEach(function (e) {
					var el = e.target.firstElementChild;
					var i = live.indexOf(el);
					if (e.isIntersecting && i < 0) live.push(el);
					else if (!e.isIntersecting && i >= 0) live.splice(i, 1);
				});
				req();
			}, { rootMargin: '120px 0px' });
			items.forEach(function (el) { ob.observe(el.parentNode); });
		} else {
			live = items.slice();
		}
		window.addEventListener('scroll', req, { passive: true });
		window.addEventListener('resize', req);
		onShow.push(req);
		req();
	});

	/* ---------- 相册 · 胶片条 ----------
	 * [data-filmstrip]（data-speed=px/秒）里的 [data-fs-strip] 是横向滚动容器，照片放了两份（第二份带 data-clone），
	 * 匀速往左走，走过一份的宽度就无缝跳回开头。手指按住或滑动时暂停，松手 1.8 秒后从当前位置继续。
	 * 只在请帖已打开、胶片在屏幕内、页面可见时走；prefers-reduced-motion 时不自动走（仍可手动滑）。
	 */
	$$('[data-filmstrip]').forEach(function (c) {
		var strip = $('[data-fs-strip]', c);
		var speed = +(c.getAttribute('data-speed') || 0);
		if (!strip || !(speed > 0) || fast) return;
		var track = strip.firstElementChild;
		var clone = $('[data-clone]', track);
		if (!clone) return;
		var pos = 0, last = 0, raf = 0, inView = false, holding = false, resumeT = 0;
		function loopWidth() { return clone.offsetLeft - track.firstElementChild.offsetLeft; }
		function ok() { return shown && inView && !holding && !document.hidden; }
		function step(ts) {
			raf = 0;
			if (!ok()) { last = 0; return; }
			if (last) {
				pos += speed * Math.min((ts - last) / 1000, 0.1);
				var w = loopWidth();
				if (w > 0 && pos >= w) pos -= w;
				strip.scrollLeft = pos;
			}
			last = ts;
			raf = requestAnimationFrame(step);
		}
		function kick() {
			if (raf || !ok()) return;
			pos = strip.scrollLeft;
			var w = loopWidth();
			if (w > 0 && pos >= w) { pos -= w; strip.scrollLeft = pos; }
			last = 0;
			raf = requestAnimationFrame(step);
		}
		function hold() {
			holding = true;
			clearTimeout(resumeT);
			cancelAnimationFrame(raf);
			raf = 0;
		}
		function release() {
			if (!holding) return;
			holding = false;
			clearTimeout(resumeT);
			resumeT = setTimeout(kick, 1800);
		}
		strip.addEventListener('pointerdown', hold);
		strip.addEventListener('touchstart', hold, { passive: true });
		strip.addEventListener('wheel', function () { hold(); release(); }, { passive: true });
		window.addEventListener('pointerup', release);
		window.addEventListener('pointercancel', release);
		window.addEventListener('touchend', release, { passive: true });
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (es) { inView = es[0].isIntersecting; kick(); }, { threshold: 0.3 }).observe(c);
		} else {
			inView = true;
		}
		document.addEventListener('visibilitychange', kick);
		onShow.push(kick);
		kick();
	});

	/* ---------- 相册 · 灯箱（点开全屏大图） ----------
	 * [data-lightbox] 容器里每个 [data-lb=序号]（可选 data-lb-cap=说明）点一下就全屏打开，左右滑切换，轻点或 × 关闭。
	 * 胶片条的复制品（[data-clone] 里）按序号指向原图。打开时锁住页面滚动，并压一条历史记录：安卓 / 微信的返回键会先关灯箱。
	 * 灯箱 DOM 和样式第一次打开时由这里创建，模板不用写任何东西。
	 */
	var LB_CSS =
		'.inv-lb{position:fixed;inset:0;z-index:9999;background:rgba(12,10,8,.94);animation:inv-lb-in .22s ease-out}' +
		'@keyframes inv-lb-in{from{opacity:0}to{opacity:1}}' +
		'.inv-lb[hidden]{display:none}' +
		'.inv-lb-track{position:absolute;inset:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;' +
		'scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}' +
		'.inv-lb-track::-webkit-scrollbar{display:none}' +
		'.inv-lb-s{flex:none;width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;' +
		'padding:calc(env(safe-area-inset-top,0px) + 56px) 10px calc(env(safe-area-inset-bottom,0px) + 92px);scroll-snap-align:center;scroll-snap-stop:always}' +
		'.inv-lb-s img{display:block;max-width:100%;max-height:100%;object-fit:contain;-webkit-user-select:none;user-select:none}' +
		'.inv-lb-x{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);right:12px;width:40px;height:40px;padding:0;border:0;' +
		'border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font:300 26px/40px sans-serif;cursor:pointer}' +
		'.inv-lb-bar{position:absolute;left:0;right:0;bottom:0;padding:16px 22px calc(env(safe-area-inset-bottom,0px) + 20px);' +
		'color:rgba(255,255,255,.92);text-align:center;font-size:14px;line-height:1.7;letter-spacing:.06em;pointer-events:none}' +
		'.inv-lb-i{display:block;margin-bottom:2px;font-size:12px;letter-spacing:.2em;opacity:.55}';
	var lb = null;
	function lbBuild() {
		var st = document.createElement('style');
		st.textContent = LB_CSS;
		document.head.appendChild(st);
		var root = document.createElement('div');
		root.className = 'inv-lb';
		root.hidden = true;
		root.setAttribute('role', 'dialog');
		root.setAttribute('aria-modal', 'true');
		root.setAttribute('aria-label', '查看大图');
		var track = document.createElement('div');
		track.className = 'inv-lb-track';
		var x = document.createElement('button');
		x.type = 'button';
		x.className = 'inv-lb-x';
		x.setAttribute('aria-label', '关闭');
		x.textContent = '×';
		var bar = document.createElement('div');
		bar.className = 'inv-lb-bar';
		var i = document.createElement('span');
		i.className = 'inv-lb-i';
		var cap = document.createElement('p');
		cap.style.margin = '0';
		bar.appendChild(i);
		bar.appendChild(cap);
		root.appendChild(track);
		root.appendChild(x);
		root.appendChild(bar);
		document.body.appendChild(root);
		lb = { root: root, track: track, i: i, cap: cap, list: [], cur: -1, open: false, pushed: false, raf: 0 };
		function sync() {
			var k = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
			k = Math.max(0, Math.min(lb.list.length - 1, k));
			if (k === lb.cur) return;
			lb.cur = k;
			i.textContent = pad(k + 1) + ' / ' + pad(lb.list.length);
			cap.textContent = lb.list[k].cap;
		}
		lb.sync = sync;
		track.addEventListener('scroll', function () {
			cancelAnimationFrame(lb.raf);
			lb.raf = requestAnimationFrame(sync);
		}, { passive: true });
		// 轻点图片区域关闭（滑动切换时浏览器不会触发 click）
		track.addEventListener('click', function () { lbClose(); });
		x.addEventListener('click', function () { lbClose(); });
		document.addEventListener('keydown', function (e) {
			if (!lb.open) return;
			if (e.key === 'Escape') lbClose();
			else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
				var k = lb.cur + (e.key === 'ArrowRight' ? 1 : -1);
				if (k >= 0 && k < lb.list.length) track.scrollTo({ left: k * track.clientWidth, behavior: fast ? 'auto' : 'smooth' });
			}
		});
		window.addEventListener('popstate', function () { if (lb.open) lbClose(true); });
	}
	function lbOpen(list, start) {
		if (!list.length) return;
		if (!lb) lbBuild();
		lb.list = list;
		lb.cur = -1;
		lb.track.textContent = '';
		list.forEach(function (it, k) {
			var s = document.createElement('div');
			s.className = 'inv-lb-s';
			var im = document.createElement('img');
			im.src = it.src;
			im.alt = it.cap || '照片 ' + (k + 1);
			im.decoding = 'async';
			if (Math.abs(k - start) > 1) im.loading = 'lazy';
			im.draggable = false;
			s.appendChild(im);
			lb.track.appendChild(s);
		});
		lb.root.hidden = false;
		lb.open = true;
		document.documentElement.style.overflow = 'hidden';
		document.body.style.overflow = 'hidden';
		lb.track.scrollLeft = start * lb.track.clientWidth;
		lb.sync();
		try { history.pushState({ invLb: 1 }, ''); lb.pushed = true; } catch (err) { lb.pushed = false; }
		lb.root.querySelector('.inv-lb-x').focus({ preventScroll: true });
	}
	function lbClose(fromHistory) {
		if (!lb || !lb.open) return;
		lb.open = false;
		lb.root.hidden = true;
		lb.track.textContent = '';
		document.documentElement.style.overflow = '';
		document.body.style.overflow = '';
		if (lb.pushed && !fromHistory) history.back();
		lb.pushed = false;
	}
	$$('[data-lightbox]').forEach(function (c) {
		c.addEventListener('click', function (e) {
			var el = e.target.closest ? e.target.closest('[data-lb]') : null;
			if (!el || !c.contains(el)) return;
			var img = $('img', el);
			if (!img) return;
			// 同一个相册里的原图（不含胶片条的复制品），按序号去重排好
			var seen = {};
			var list = [];
			$$('[data-lb]', c).forEach(function (x) {
				var k = +x.getAttribute('data-lb');
				var im = $('img', x);
				if (seen[k] || !im) return;
				seen[k] = 1;
				list.push({ k: k, src: im.currentSrc || im.src, cap: x.getAttribute('data-lb-cap') || '' });
			});
			list.sort(function (a, b) { return a.k - b.k; });
			var want = +el.getAttribute('data-lb');
			var start = 0;
			list.forEach(function (it, j) { if (it.k === want) start = j; });
			lbOpen(list, start);
		});
	});

	/* ---------- 高德内嵌地图 ----------
	 * [data-amap=Key] data-amap-sec=安全密钥 data-keyword=地点 data-city=城市（可选）
	 * 滚动到附近才加载高德 JS API；地址解析成功就把地图铺满这个容器，失败则保留原来的占位内容。
	 */
	var amapLoading = null;
	function loadAMap(key, sec) {
		if (window.AMap) return Promise.resolve(window.AMap);
		if (amapLoading) return amapLoading;
		if (sec) window._AMapSecurityConfig = { securityJsCode: sec };
		amapLoading = new Promise(function (ok, fail) {
			var s = document.createElement('script');
			s.src = 'https://webapi.amap.com/maps?v=2.0&key=' + encodeURIComponent(key);
			s.async = true;
			s.onload = function () { if (window.AMap) ok(window.AMap); else fail(); };
			s.onerror = fail;
			document.head.appendChild(s);
		});
		return amapLoading;
	}
	$$('[data-amap]').forEach(function (box) {
		var key = box.getAttribute('data-amap');
		if (!key) return;
		var keyword = box.getAttribute('data-keyword') || '';
		var city = box.getAttribute('data-city') || '';
		function init() {
			loadAMap(key, box.getAttribute('data-amap-sec')).then(function (AMap) {
				AMap.plugin('AMap.Geocoder', function () {
					new AMap.Geocoder({ city: city }).getLocation(keyword, function (status, result) {
						if (status !== 'complete' || !result.geocodes || !result.geocodes.length) return;
						var pos = result.geocodes[0].location;
						var el = document.createElement('div');
						el.style.cssText = 'position:absolute;inset:0;z-index:1';
						box.appendChild(el);
						var map = new AMap.Map(el, { zoom: 16, viewMode: '2D', center: pos });
						new AMap.Marker({ position: pos, map: map, title: keyword });
					});
				});
			}, function () {});
		}
		if ('IntersectionObserver' in window) {
			var ob = new IntersectionObserver(function (es) {
				if (es[0].isIntersecting) { ob.disconnect(); init(); }
			}, { rootMargin: '300px' });
			ob.observe(box);
		} else {
			init();
		}
	});

	/* ---------- 出席回执 ---------- */
	$$('form[data-rsvp]').forEach(function (f) {
		var ok = document.getElementById(f.getAttribute('data-ok') || 'ok');
		var sending = false;
		f.addEventListener('submit', function (e) {
			e.preventDefault();
			if (sending) return;
			var fd = new FormData(f);
			var name = String(fd.get('name') || '').trim();
			if (!name) return;
			var going = fd.get('attending') ? fd.get('attending') !== 'no' : fd.get('guests') !== '0';
			var btn = e.submitter || $('[type=submit]', f);
			sending = true;
			if (btn) btn.disabled = true;

			// 模板预览页（/templates/<id>）没有请帖 id：演示模式，不提交，直接显示成功
			var send = fd.get('invitationId')
				? fetch(f.action, { method: 'POST', body: fd, headers: { accept: 'application/json' } })
				: Promise.resolve({ ok: true, json: function () { return {}; } });
			send
				.then(function (r) {
					if (r.ok) return r.json();
					// 4xx（如提交太频繁、回执已满）带有给人看的提示，直接显示；其它当网络问题
					return r.json().then(
						function (b) { var e = new Error(r.status); e.tip = r.status < 500 && b && b.message; throw e; },
						function () { throw new Error(r.status); }
					);
				})
				.then(function () {
					var delay = +(f.getAttribute('data-stamp-delay') || 0);
					if (btn && delay && !fast) btn.classList.add('stp');
					setTimeout(function () {
						var t = $('[data-ok-text]', ok) || ok;
						t.textContent = fill(f.getAttribute(going ? 'data-ok-yes' : 'data-ok-no'), { name: name });
						if (ok && f.contains(ok)) {
							// 回执成功提示在表单内部：隐藏其它内容
							Array.prototype.forEach.call(f.children, function (el) { if (el !== ok) el.style.display = 'none'; });
						} else {
							f.style.display = 'none';
						}
						if (ok) ok.style.display = 'block';
					}, fast ? 0 : delay);
				})
				.catch(function (err) {
					sending = false;
					if (btn) btn.disabled = false;
					alert((err && err.tip) || '提交失败，请检查网络后再试一次');
				});
		});
	});
})();
