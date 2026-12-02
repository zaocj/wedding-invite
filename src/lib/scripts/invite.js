// @ts-nocheck
/*
 * 请帖页公共脚本（所有模板共用，原生 JS，无依赖）
 * 页面本身是 SSR 出来的纯 HTML（csr = false），这里只负责需要 JS 的交互：
 *   开屏后的滚动出现、页面自动滚动、背景音乐、倒计时、复制地址、出席回执、相册轮播。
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

			fetch(f.action, { method: 'POST', body: fd, headers: { accept: 'application/json' } })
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
