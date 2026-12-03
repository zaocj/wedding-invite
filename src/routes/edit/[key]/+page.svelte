<script lang="ts">
	import { onMount } from 'svelte';
	import { fitTemplate, type MEDIA_FIELDS } from '$lib/templates/editable';
	import PhotoSlot from '$lib/editor/PhotoSlot.svelte';
	import GalleryEditor from '$lib/editor/GalleryEditor.svelte';
	import MusicPicker from '$lib/editor/MusicPicker.svelte';
	import { EDGE } from '$lib/editor/upload';
	import Select from '$lib/ui/Select.svelte';

	type MediaField = (typeof MEDIA_FIELDS)[number];
	import { ALBUM_MAX, albumOptions } from '$lib/templates/types';
	import type { AlbumConfig, AlbumStyle, InvitationData } from '$lib/templates/types';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// 编辑中的内容放在本地 state 里，从服务端数据复制一份（写成函数，明确只取初始值）
	const initial = () => ({ templateId: data.templateId, draft: structuredClone(data.draft) as InvitationData });
	let templateId = $state(initial().templateId);
	let draft = $state(initial().draft);

	const def = $derived(data.templates.find((t) => t.id === templateId) ?? data.templates[0]);
	/** 当前模板会用到这个字段吗（registry.ts 的 fields） */
	const has = (k: keyof InvitationData) => def.fields.includes(k);
	const req = (k: keyof InvitationData) => def.required.includes(k);
	const isParents = $derived(def.audiences.some((a) => a !== 'couple'));

	// ---------- 自动保存 ----------
	type SaveState = 'saved' | 'pending' | 'saving' | 'error';
	let saveState = $state<SaveState>('saved');
	let saveError = $state('');
	const snapshot = $derived(JSON.stringify({ templateId, data: draft }));
	/** 最后一次保存成功的内容；不是 state，改它不会触发重新保存 */
	let lastSaved = JSON.stringify({ templateId: initial().templateId, data: initial().draft });

	async function save(body: string) {
		saveState = 'saving';
		try {
			const r = await fetch(`/edit/${data.key}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body });
			if (!r.ok) {
				const msg = await r.json().then((b) => b?.message, () => '');
				throw new Error(msg || `保存失败（${r.status}）`);
			}
			lastSaved = body;
			saveError = '';
			saveState = snapshot === body ? 'saved' : 'pending';
		} catch (e) {
			saveError = e instanceof Error ? e.message : '保存失败';
			saveState = 'error';
		}
	}

	$effect(() => {
		const body = snapshot;
		if (body === lastSaved) return;
		saveState = 'pending';
		const t = setTimeout(() => save(body), 1500);
		return () => clearTimeout(t);
	});

	const SAVE_TEXT: Record<SaveState, string> = { saved: '已保存', pending: '有改动…', saving: '保存中…', error: '保存失败' };

	// ---------- 右边 iframe 实时预览 ----------
	let frame = $state<HTMLIFrameElement>();
	function pushToFrame() {
		frame?.contentWindow?.postMessage({ type: 'draft', templateId, draft: $state.snapshot(draft) }, location.origin);
	}
	$effect(() => {
		void snapshot; // 内容或模板一变就推给 iframe
		pushToFrame();
	});

	// ---------- 编辑链接提醒 ----------
	let showKeyTip = $state(false);
	let copied = $state(false);
	const editUrl = () => `${location.origin}/edit/${data.key}`;
	const TIP_KEY = 'wi-edit-tip-dismissed';

	async function copyLink() {
		const url = editUrl();
		let ok = false;
		try {
			await navigator.clipboard.writeText(url);
			ok = true;
		} catch {
			const ta = document.createElement('textarea');
			ta.value = url;
			ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
			document.body.appendChild(ta);
			ta.select();
			try {
				ok = document.execCommand('copy');
			} catch {
				ok = false;
			}
			ta.remove();
		}
		copied = ok;
		if (!ok) prompt('复制下面的链接保存好：', url);
	}
	function dismissTip() {
		showKeyTip = false;
		try {
			localStorage.setItem(`${TIP_KEY}:${data.key}`, '1');
		} catch {
			/* 隐私模式等情况下存不了，下次再提醒也没关系 */
		}
	}

	onMount(() => {
		// 没点过「我已保存」就一直提醒（记在本机浏览器里）
		let dismissed = false;
		try {
			dismissed = localStorage.getItem(`${TIP_KEY}:${data.key}`) === '1';
		} catch {
			dismissed = false;
		}
		showKeyTip = !dismissed;

		function onMessage(e: MessageEvent) {
			if (e.origin === location.origin && e.source === frame?.contentWindow && e.data?.type === 'frame-ready') pushToFrame();
		}
		function onBeforeUnload(e: BeforeUnloadEvent) {
			if (saveState !== 'saved') e.preventDefault();
		}
		addEventListener('message', onMessage);
		addEventListener('beforeunload', onBeforeUnload);
		return () => {
			removeEventListener('message', onMessage);
			removeEventListener('beforeunload', onBeforeUnload);
		};
	});

	// ---------- 字段读写的小工具 ----------
	function changeTemplate(id: string) {
		templateId = id;
		draft = fitTemplate(id, $state.snapshot(draft) as InvitationData);
	}

	/** 婚礼时间：表单用 datetime-local（YYYY-MM-DDTHH:MM），存成北京时间 ISO（带 +08:00） */
	const dateLocal = $derived(draft.date ? draft.date.slice(0, 16) : '');
	function setDate(v: string) {
		draft.date = v ? `${v}:00+08:00` : '';
	}

	/** 按行的文案（letter / announcement）用 textarea 编辑，一行一句 */
	const joinLines = (v: string[] | undefined) => (v ?? []).join('\n');
	const splitLines = (v: string) => (v === '' ? [] : v.split('\n'));

	function addSchedule() {
		draft.schedule = [...(draft.schedule ?? []), { time: '', title: '' }];
	}
	function removeSchedule(i: number) {
		draft.schedule = draft.schedule.filter((_, j) => j !== i);
	}
	function addHost() {
		draft.hosts = [...(draft.hosts ?? []), { label: '', name: '' }];
	}
	function removeHost(i: number) {
		draft.hosts = (draft.hosts ?? []).filter((_, j) => j !== i);
	}

	// ---------- 相册展示（data.album，含义见 types.ts 的 AlbumConfig） ----------
	const ALBUM_STYLE_LIST: { id: AlbumStyle; name: string; desc: string }[] = [
		{ id: 'carousel', name: '轮播', desc: '左右滑动，自动翻页' },
		{ id: 'timeline', name: '时间轴', desc: '照片配日期和小故事' },
		{ id: 'stack', name: '卡片堆叠', desc: '像翻相片一样一张张翻' },
		{ id: 'parallax', name: '滚动视差', desc: '随页面滚动错位移动' },
		{ id: 'masonry', name: '瀑布流', desc: '两三列拼贴，可看大图' },
		{ id: 'filmstrip', name: '胶片条', desc: '横向胶片自动滚动' }
	];
	/** 算好默认值后的相册参数，表单显示用 */
	const album = $derived(albumOptions(draft.album, def.galleryMax));
	/** 改相册参数：值为 undefined 的项去掉（= 用默认值） */
	function setAlbum(patch: Partial<AlbumConfig>) {
		const next: AlbumConfig = { ...(draft.album ?? {}), ...patch };
		for (const k of Object.keys(next) as (keyof AlbumConfig)[]) if (next[k] === undefined) delete next[k];
		draft.album = next;
	}

	// ---------- 照片（单张） ----------
	const PHOTO_SLOTS: { k: MediaField; label: string; hint: string; avatar?: boolean }[] = [
		{ k: 'coverPhoto', label: '封面照片', hint: '开屏和首屏的大图，竖图最好' },
		{ k: 'endPhoto', label: '结尾照片', hint: '请帖最后一屏' },
		{ k: 'groomAvatar', label: '新郎头像', hint: '正方形最好', avatar: true },
		{ k: 'brideAvatar', label: '新娘头像', hint: '正方形最好', avatar: true }
	];

	/** 手机上在「填写」和「预览」之间切换 */
	let view = $state<'form' | 'preview'>('form');
</script>

<svelte:head>
	<title>编辑请帖 · {def.name}</title>
	<meta name="robots" content="noindex, nofollow" />
	<meta name="referrer" content="no-referrer" />
</svelte:head>

<div class="ed">
	<header class="top">
		<a class="brand" href="/">M · 喜帖</a>
		<div class="tpl">
			<Select
				size="compact"
				label="模板"
				options={data.templates.map((t) => ({ value: t.id, label: t.name }))}
				value={templateId}
				onchange={changeTemplate}
			/>
		</div>
		<span class={['save', saveState]} role="status" title={saveError}>{SAVE_TEXT[saveState]}{saveState === 'error' && saveError ? `：${saveError}` : ''}</span>
		<div class="top-actions">
			<a class="btn line" href="/edit/{data.key}/preview" target="_blank" rel="noopener">完整预览</a>
			<button class="btn solid" type="button" disabled title="下一步开放">发布 · 即将开放</button>
		</div>
	</header>

	{#if showKeyTip}
		<div class="tip">
			<p><strong>这个链接就是你的钥匙。</strong>没有登录，以后要继续修改，只能用这个链接打开。请收藏，或复制发给自己。别发给其他人，拿到链接的人都能改这份请帖。</p>
			<div class="tip-actions">
				<button class="btn solid sm" type="button" onclick={copyLink}>{copied ? '已复制' : '复制编辑链接'}</button>
				<button class="btn ghost sm" type="button" onclick={dismissTip}>我已保存</button>
			</div>
		</div>
	{/if}

	<div class="tabs" role="tablist" aria-label="切换填写和预览">
		<button role="tab" aria-selected={view === 'form'} class={[view === 'form' && 'on']} onclick={() => (view = 'form')}>填写</button>
		<button role="tab" aria-selected={view === 'preview'} class={[view === 'preview' && 'on']} onclick={() => (view = 'preview')}>预览</button>
	</div>

	<div class="body">
		<form class={['form', view !== 'form' && 'hide-m']} onsubmit={(e) => e.preventDefault()}>
			<details open>
				<summary>{isParents ? '新人与长辈' : '新人信息'}</summary>
				{#if isParents}
					<fieldset class="row">
						<legend>以谁的名义发</legend>
						<label class="radio"><input type="radio" name="audience" value="groom-parents" bind:group={draft.audience} />男方父母</label>
						<label class="radio"><input type="radio" name="audience" value="bride-parents" bind:group={draft.audience} />女方父母</label>
					</fieldset>
				{/if}
				<div class="grid2">
					<label class="f"><span>新郎姓名{#if req('groom')}<i>*</i>{/if}</span><input bind:value={draft.groom} maxlength="20" placeholder="如 子墨" /></label>
					<label class="f"><span>新娘姓名{#if req('bride')}<i>*</i>{/if}</span><input bind:value={draft.bride} maxlength="20" placeholder="如 念安" /></label>
				</div>
				{#if has('phoneGroom') || has('phoneBride')}
					<div class="grid2">
						<label class="f"><span>新郎电话</span><input type="tel" bind:value={draft.phoneGroom} maxlength="20" /></label>
						<label class="f"><span>新娘电话</span><input type="tel" bind:value={draft.phoneBride} maxlength="20" /></label>
					</div>
				{/if}
				{#if has('seal')}
					<label class="f"><span>蜡封上的字</span><input bind:value={draft.seal} maxlength="8" placeholder="两人姓名首字母，如 Z&N" /></label>
				{/if}
				{#if has('tagline')}
					<label class="f"><span>首屏标语</span><input bind:value={draft.tagline} maxlength="40" placeholder="如 佳期已定 · 敬候佳音" /></label>
				{/if}
				{#if has('coverSubtitle')}
					<label class="f"><span>开屏称呼</span><input bind:value={draft.coverSubtitle} maxlength="30" placeholder="不填自动生成，如 爱子囍儿媳新婚之喜" /></label>
				{/if}
				{#if has('hosts')}
					<div class="f">
						<span>长辈署名<small>女方父母版按习惯可以不填</small></span>
						{#each draft.hosts ?? [] as h, i (i)}
							<div class="pair">
								<input bind:value={h.label} maxlength="10" placeholder="称呼，如 父亲" aria-label="称呼" />
								<input bind:value={h.name} maxlength="20" placeholder="姓名" aria-label="姓名" />
								<button type="button" class="x" onclick={() => removeHost(i)} aria-label="删除这一位">×</button>
							</div>
						{/each}
						<button type="button" class="add" onclick={addHost}>＋ 添加一位长辈</button>
					</div>
				{/if}
			</details>

			<details open>
				<summary>时间地点</summary>
				<div class="grid2">
					<label class="f"><span>婚礼时间{#if req('date')}<i>*</i>{/if}<small>北京时间</small></span><input type="datetime-local" value={dateLocal} oninput={(e) => setDate(e.currentTarget.value)} /></label>
					{#if has('receptionTime')}
						<label class="f"><span>迎宾时间<small>不填只显示开席时间</small></span><input type="time" bind:value={draft.receptionTime} /></label>
					{/if}
				</div>
				{#if has('lunar')}
					<label class="f"><span>农历日期</span><input bind:value={draft.lunar} maxlength="30" placeholder="如 农历三月廿五" /></label>
				{/if}
				{#if has('city')}
					<label class="f"><span>城市</span><input bind:value={draft.city} maxlength="20" placeholder="如 杭州" /></label>
				{/if}
				<label class="f"><span>酒店 / 场地{#if req('venue')}<i>*</i>{/if}</span><input bind:value={draft.venue} maxlength="60" placeholder="如 云栖宴会厅" /></label>
				<label class="f"><span>详细地址{#if req('address')}<i>*</i>{/if}</span><input bind:value={draft.address} maxlength="120" placeholder="导航会用到，写到门牌号" /></label>
			</details>

			{#if has('announcement') || has('letter') || has('thanksTitle')}
				<details open>
					<summary>文案</summary>
					{#if has('announcement')}
						<label class="f"><span>宣告语<small>一行一句，不填用模板自带的</small></span>
							<textarea rows="3" value={joinLines(draft.announcement)} oninput={(e) => (draft.announcement = splitLines(e.currentTarget.value))}></textarea>
						</label>
					{/if}
					{#if has('letter')}
						<label class="f"><span>邀请正文<small>一行一段，不填用模板自带的</small></span>
							<textarea rows="5" value={joinLines(draft.letter)} oninput={(e) => (draft.letter = splitLines(e.currentTarget.value))}></textarea>
						</label>
					{/if}
					{#if has('thanksTitle')}
						<label class="f"><span>结尾致谢标题</span><input bind:value={draft.thanksTitle} maxlength="30" /></label>
					{/if}
					{#if has('thanksText')}
						<label class="f"><span>结尾致谢正文</span><textarea rows="3" bind:value={draft.thanksText} maxlength="500"></textarea></label>
					{/if}
				</details>
			{/if}

			{#if has('schedule')}
				<details open>
					<summary>当天流程</summary>
					{#each draft.schedule ?? [] as s, i (i)}
						<div class="pair">
							<input type="time" bind:value={s.time} aria-label="时间" />
							<input bind:value={s.title} maxlength="30" placeholder="如 迎宾签到" aria-label="内容" />
							<button type="button" class="x" onclick={() => removeSchedule(i)} aria-label="删除这一项">×</button>
						</div>
					{/each}
					<button type="button" class="add" onclick={addSchedule}>＋ 添加一项</button>
				</details>
			{/if}

			{#if PHOTO_SLOTS.some((s) => has(s.k))}
				<details open>
					<summary>封面与头像</summary>
					<p class="soon">照片会在你的浏览器里先压缩再上传，拍摄地点等信息会去掉。</p>
					<div class="slots">
						{#each PHOTO_SLOTS.filter((s) => has(s.k)) as s (s.k)}
							<PhotoSlot
								label={s.label}
								hint={s.hint}
								value={draft[s.k]}
								editKey={data.key}
								edge={s.avatar ? EDGE.avatar : EDGE.photo}
								round={s.avatar}
								onchange={(key) => (draft[s.k] = key)}
							/>
						{/each}
					</div>
				</details>
			{/if}

			{#if has('gallery')}
				<details open>
					<summary>相册展示</summary>
					<p class="soon">先选好展示方式，再到下面「相册照片」上传。</p>
					<div class="styles" role="radiogroup" aria-label="相册样式">
						{#each ALBUM_STYLE_LIST as s (s.id)}
							<label class={['style', album.style === s.id && 'on']}>
								<input type="radio" name="album-style" value={s.id} checked={album.style === s.id} onchange={() => setAlbum({ style: s.id })} />
								<strong>{s.name}</strong>
								<span>{s.desc}</span>
							</label>
						{/each}
					</div>
					<div class="grid2">
						<label class="f">
							<span>最多显示几张<small>{album.style === 'carousel' ? `这个模板最多 ${def.galleryMax} 张` : `最多 ${ALBUM_MAX} 张`}</small></span>
							<input
								type="number"
								min="1"
								max={album.style === 'carousel' ? def.galleryMax : ALBUM_MAX}
								value={album.max}
								onchange={(e) => {
									const n = e.currentTarget.valueAsNumber;
									setAlbum({ max: Number.isFinite(n) && n >= 1 ? Math.min(Math.floor(n), ALBUM_MAX) : undefined });
								}}
							/>
						</label>
						{#if album.style === 'carousel' || album.style === 'stack'}
							<label class="f">
								<span>自动翻页间隔<small>秒，填 0 不自动翻</small></span>
								<input
									type="number"
									min="0"
									max="20"
									step="0.5"
									value={album.autoplay / 1000}
									onchange={(e) => {
										const n = e.currentTarget.valueAsNumber;
										if (!Number.isFinite(n)) return;
										setAlbum({ autoplay: n <= 0 ? false : Math.min(20000, Math.max(800, Math.round(n * 1000))) });
									}}
								/>
							</label>
						{/if}
						{#if album.style === 'masonry'}
							<fieldset class="row">
								<legend>列数</legend>
								<label class="radio"><input type="radio" name="album-cols" checked={album.columns === 2} onchange={() => setAlbum({ columns: 2 })} />2 列</label>
								<label class="radio"><input type="radio" name="album-cols" checked={album.columns === 3} onchange={() => setAlbum({ columns: 3 })} />3 列</label>
							</fieldset>
						{/if}
					</div>
					{#if album.style === 'parallax'}
						<label class="f">
							<span>视差强度<small>{album.parallax.toFixed(2)}，0 = 关闭</small></span>
							<input type="range" min="0" max="0.6" step="0.05" value={album.parallax} oninput={(e) => setAlbum({ parallax: e.currentTarget.valueAsNumber })} />
						</label>
					{/if}
					{#if album.style === 'filmstrip'}
						<label class="check"><input type="checkbox" checked={album.speed > 0} onchange={(e) => setAlbum({ autoplay: e.currentTarget.checked ? undefined : false })} />胶片自动滚动</label>
						{#if album.speed > 0}
							<label class="f">
								<span>滚动速度<small>{album.speed} 像素/秒</small></span>
								<input type="range" min="10" max="120" step="5" value={album.speed} oninput={(e) => setAlbum({ speed: e.currentTarget.valueAsNumber })} />
							</label>
						{/if}
					{/if}
					{#if album.style === 'stack'}
						<label class="check"><input type="checkbox" checked={album.loop} onchange={(e) => setAlbum({ loop: e.currentTarget.checked })} />翻完最后一张后从头再来</label>
					{/if}
					{#if album.style !== 'carousel' && album.style !== 'stack'}
						<label class="check"><input type="checkbox" checked={album.lightbox} onchange={(e) => setAlbum({ lightbox: e.currentTarget.checked })} />点照片全屏看大图</label>
					{/if}
					{#if album.style !== 'carousel'}
						<label class="check"><input type="checkbox" checked={album.captions} onchange={(e) => setAlbum({ captions: e.currentTarget.checked })} />显示照片的日期和说明</label>
						<label class="check"><input type="checkbox" checked={album.hint} onchange={(e) => setAlbum({ hint: e.currentTarget.checked })} />显示操作提示（如「轻触照片，查看大图」）</label>
					{/if}
					<p class="soon">右边的实时预览里相册是静止的，滑动、自动播放和看大图请点「完整预览」看。</p>
				</details>
			{/if}

			{#if has('gallery')}
				<details open>
					<summary>相册照片</summary>
					<p class="soon">当前展示方式：{ALBUM_STYLE_LIST.find((s) => s.id === album.style)?.name}。{album.style === 'timeline' ? '时间轴会显示每张的日期、小标题和说明，记得填上。' : ''}</p>
					<GalleryEditor bind:photos={draft.gallery} editKey={data.key} max={ALBUM_MAX} shown={album.max} />
				</details>
			{/if}

			{#if has('music')}
				<details open>
					<summary>背景音乐</summary>
					<MusicPicker
						value={draft.music}
						title={draft.musicTitle}
						editKey={data.key}
						onchange={(key, title) => {
							draft.music = key;
							draft.musicTitle = title;
						}}
					/>
					<p class="soon">宾客打开请帖时播放，实时预览里不放音乐。</p>
				</details>
			{/if}

			<details>
				<summary>回执与分享</summary>
				<label class="check"><input type="checkbox" bind:checked={() => draft.rsvp !== false, (v) => (draft.rsvp = v)} />显示出席回执表单</label>
				<label class="check"><input type="checkbox" bind:checked={() => draft.autoScroll !== false, (v) => (draft.autoScroll = v)} />打开后自动慢慢滚动</label>
				<label class="f"><span>分享标题<small>不填自动生成</small></span><input bind:value={draft.shareTitle} maxlength="60" /></label>
				<label class="f"><span>分享描述<small>不填自动生成</small></span><textarea rows="2" bind:value={draft.shareDescription} maxlength="120"></textarea></label>
			</details>
		</form>

		<div class={['preview', view !== 'preview' && 'hide-m']}>
			<div class="phone">
				<iframe bind:this={frame} src="/edit/{data.key}/frame" title="请帖实时预览"></iframe>
			</div>
			<p class="hint">实时预览不含开屏动画和音乐，点上面的「完整预览」看真实效果。</p>
		</div>
	</div>
</div>

<style>
	:global(body) {
		margin: 0;
		background: #faf8f4;
	}
	.ed {
		--ink: #1f1b17;
		--muted: #6f655b;
		--line: #d9d1c5;
		--rule: #e6dfd4;
		--card: #fff;
		--accent: #a33a2c;
		color: var(--ink);
		font-family: -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
		font-size: 14px;
		min-height: 100vh;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
	button,
	input,
	textarea {
		font: inherit;
		color: inherit;
	}

	/* 顶栏 */
	.top {
		position: sticky;
		top: 0;
		z-index: 5;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 12px 16px;
		padding: 12px 24px;
		background: rgba(250, 248, 244, 0.96);
		border-bottom: 1px solid var(--rule);
	}
	.brand {
		font-family: 'Noto Serif SC', 'Songti SC', serif;
		font-weight: 700;
		font-size: 18px;
		letter-spacing: 0.08em;
		text-decoration: none;
		color: inherit;
	}
	.tpl {
		width: 180px;
	}
	.save {
		font-size: 13px;
		color: var(--muted);
		max-width: 320px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.save.error {
		color: #b42318;
	}
	.top-actions {
		margin-left: auto;
		display: flex;
		gap: 8px;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 38px;
		padding: 0 16px;
		border-radius: 19px;
		font-size: 14px;
		text-decoration: none;
		cursor: pointer;
		border: 1px solid var(--ink);
		background: transparent;
		color: var(--ink);
	}
	.btn.solid {
		background: var(--ink);
		color: #fff;
	}
	.btn.ghost {
		border-color: var(--line);
	}
	.btn:disabled {
		background: #e9e3da;
		border-color: #e9e3da;
		color: var(--muted);
		cursor: default;
	}
	.btn.sm {
		height: 34px;
		font-size: 13px;
	}

	.tip {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 20px;
		margin: 16px 24px 0;
		padding: 14px 18px;
		border-radius: 12px;
		background: #fdf1dc;
		border: 1px solid #f0d9a8;
	}
	.tip p {
		flex: 1 1 360px;
		margin: 0;
		line-height: 1.7;
	}
	.tip-actions {
		display: flex;
		gap: 8px;
	}

	.tabs {
		display: none;
	}

	/* 左表单 + 右预览 */
	.body {
		display: flex;
		align-items: flex-start;
		gap: 32px;
		max-width: 1280px;
		margin: 0 auto;
		padding: 24px;
	}
	.form {
		flex: 1 1 0;
		min-width: 0;
		max-width: 680px;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	details {
		background: var(--card);
		border: 1px solid var(--rule);
		border-radius: 14px;
		padding: 4px 20px 16px;
	}
	summary {
		cursor: pointer;
		padding: 14px 0 10px;
		font-size: 16px;
		font-weight: 600;
	}
	.f {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin-top: 12px;
	}
	.f > span {
		font-size: 13px;
		color: var(--muted);
	}
	.f i {
		color: var(--accent);
		font-style: normal;
		margin-left: 2px;
	}
	.f small {
		margin-left: 8px;
		color: #9a8f84;
		font-size: 12px;
	}
	input:not([type='checkbox']):not([type='radio']),
	textarea {
		box-sizing: border-box;
		width: 100%;
		padding: 9px 12px;
		border: 1px solid var(--line);
		border-radius: 8px;
		background: #fff;
		font-size: 15px;
	}
	input:focus,
	textarea:focus {
		outline: 2px solid #c9b79f;
		outline-offset: 0;
		border-color: #b9a58b;
	}
	textarea {
		resize: vertical;
		line-height: 1.6;
	}
	.grid2 {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 12px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 20px;
		margin: 8px 0 0;
		padding: 0;
		border: 0;
	}
	.row legend {
		width: 100%;
		padding: 0;
		margin-bottom: 8px;
		font-size: 13px;
		color: var(--muted);
	}
	.radio,
	.check {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 36px;
		font-size: 15px;
		cursor: pointer;
	}
	.check {
		margin-top: 4px;
	}
	.radio input,
	.check input {
		width: 18px;
		height: 18px;
		margin: 0;
		accent-color: var(--ink);
	}
	.pair {
		display: grid;
		grid-template-columns: 120px minmax(0, 1fr) 36px;
		gap: 8px;
		margin-top: 8px;
	}
	.x {
		border: 0;
		background: transparent;
		color: var(--muted);
		font-size: 20px;
		cursor: pointer;
		border-radius: 8px;
	}
	.x:hover {
		background: #f1ece4;
	}
	.add {
		align-self: flex-start;
		margin-top: 10px;
		padding: 6px 0;
		border: 0;
		background: none;
		color: var(--accent);
		cursor: pointer;
	}
	.styles {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
		margin-top: 4px;
	}
	.style {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 10px 12px;
		border: 1px solid var(--line);
		border-radius: 10px;
		cursor: pointer;
	}
	.style input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.style strong {
		font-size: 14px;
	}
	.style span {
		font-size: 12px;
		color: var(--muted);
	}
	.style.on {
		border-color: var(--ink);
		box-shadow: inset 0 0 0 1px var(--ink);
	}
	.style:has(input:focus-visible) {
		outline: 2px solid #c9b79f;
	}
	input[type='range'] {
		padding: 0;
		border: 0;
		accent-color: var(--ink);
	}
	.slots {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px 16px;
		margin-top: 12px;
	}
	@media (max-width: 520px) {
		.slots {
			grid-template-columns: 1fr;
		}
	}
	.soon {
		margin: 4px 0 0;
		color: var(--muted);
		line-height: 1.7;
	}

	.preview {
		position: sticky;
		top: 88px;
		flex: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
	}
	.phone {
		width: 375px;
		height: min(760px, calc(100vh - 150px));
		padding: 10px;
		border-radius: 44px;
		background: var(--ink);
		box-shadow: 0 24px 60px rgba(31, 27, 23, 0.25);
	}
	.phone iframe {
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
		border-radius: 34px;
		background: #fff;
	}
	.hint {
		margin: 0;
		max-width: 375px;
		text-align: center;
		font-size: 12px;
		color: var(--muted);
	}

	/* 手机：上面切换「填写 / 预览」 */
	@media (max-width: 900px) {
		.top {
			padding: 10px 16px;
		}
		.save {
			order: 3;
		}
		.top-actions {
			width: 100%;
			margin-left: 0;
		}
		.top-actions .btn {
			flex: 1;
		}
		.tip {
			margin: 12px 16px 0;
		}
		.tabs {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			margin: 12px 16px 0;
			padding: 4px;
			border-radius: 12px;
			background: #efe9df;
		}
		.tabs button {
			height: 38px;
			border: 0;
			border-radius: 9px;
			background: transparent;
			font-size: 15px;
			cursor: pointer;
		}
		.tabs button.on {
			background: #fff;
			font-weight: 600;
		}
		.body {
			display: block;
			padding: 12px 16px 32px;
		}
		.form {
			max-width: none;
		}
		.hide-m {
			display: none;
		}
		.preview {
			position: static;
		}
		.phone {
			width: min(375px, 100%);
			height: 72vh;
			box-sizing: border-box;
		}
		.pair {
			grid-template-columns: 96px minmax(0, 1fr) 36px;
		}
		.styles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
