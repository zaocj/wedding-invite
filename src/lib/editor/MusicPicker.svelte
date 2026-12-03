<!--
  背景音乐，两行：
  1. 婚礼曲库：点按钮弹窗，下拉框（$lib/ui/Select，不用浏览器原生 select）选曲库里的歌，弹窗里可以完整试听，点「用这首」生效
  2. 自己上传：点按钮选文件（mp3、m4a，10MB 以内），传完按钮上显示歌名，旁边可以试听，右上角 × 删除
  data.music 只有一个值，所以两行同时只有一行在用（标「使用中」）；选了曲库的歌，上传的那首就不用了。
-->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import { mediaUrl } from '$lib/media';
	import type { LibrarySong } from '$lib/music-library';
	import Select from '$lib/ui/Select.svelte';
	import { MUSIC_MAX, musicType, upload } from './upload';

	interface Props {
		/** data.music：COS 对象键，'' = 不要音乐 */
		value: string | undefined;
		/** data.musicTitle：自己上传的歌名（文件名去掉扩展名） */
		title: string | undefined;
		editKey: string;
		/** 公共曲库（编辑页 load 从数据库读的，含已下架的） */
		library: LibrarySong[];
		onchange: (key: string, title: string) => void;
	}
	let { value, title, editKey, library, onchange }: Props = $props();
	/** 弹窗里能选的：只有上架的 */
	const MUSIC_LIBRARY = $derived(library.filter((s) => s.enabled));

	const v = $derived(value ?? '');
	const libSong = $derived(library.find((s) => s.key === v));
	/** 当前是不是自己上传（或旧数据里）的歌 */
	const own = $derived(v !== '' && !libSong);

	// ---------- 第一行：婚礼曲库弹窗 ----------
	let dialog = $state<HTMLDialogElement>();
	let pick = $state('');
	function openDialog() {
		pick = libSong?.key ?? MUSIC_LIBRARY[0]?.key ?? '';
		stopRow();
		dialog?.showModal();
	}

	function confirm() {
		const k = pick;
		dialog?.close();
		if (k) onchange(k, '');
	}

	// ---------- 第二行：自己上传 ----------
	let busy = $state(false);
	let progress = $state(0);
	let err = $state('');
	let input = $state<HTMLInputElement>();

	async function onFile(e: Event & { currentTarget: HTMLInputElement }) {
		const file = e.currentTarget.files?.[0];
		e.currentTarget.value = '';
		if (!file) return;
		err = '';
		const type = musicType(file);
		if (!type) {
			err = '只支持 mp3 或 m4a 格式';
			return;
		}
		if (file.size > MUSIC_MAX) {
			err = `文件太大（${(file.size / 1024 / 1024).toFixed(1)}MB），最大 10MB`;
			return;
		}
		stopRow();
		busy = true;
		progress = 0;
		try {
			const key = await upload(editKey, 'music', file, type, (p) => (progress = p));
			onchange(key, file.name.replace(/\.[^.]+$/, '').slice(0, 60));
		} catch (e) {
			err = e instanceof Error ? e.message : '上传失败';
		} finally {
			busy = false;
		}
	}

	/** 第二行的试听：点一下播放，再点停止 */
	let player: HTMLAudioElement | null = null;
	let playing = $state(false);
	function toggleRow() {
		if (playing) return stopRow();
		player ??= new Audio();
		player.src = mediaUrl(v);
		player.onended = () => (playing = false);
		player.onerror = () => {
			playing = false;
			err = '这首歌播放不了，可能还没传完或文件已损坏';
		};
		player.play().then(
			() => (playing = true),
			() => (playing = false)
		);
	}
	function stopRow() {
		player?.pause();
		playing = false;
	}
	function removeOwn() {
		stopRow();
		onchange('', '');
	}
	onDestroy(stopRow);
</script>

<div class="music">
	<div class={['row', libSong && 'on']}>
		<button type="button" class="main" onclick={openDialog}>
			<span class="label">婚礼曲库</span>
			<strong>{libSong ? `♪ ${libSong.title}` : '挑一首适合婚礼的歌'}</strong>
		</button>
		{#if libSong}<span class="tag">使用中</span>{/if}
	</div>

	<div class={['row', own && 'on']}>
		<button type="button" class="main" onclick={() => input?.click()} disabled={busy}>
			<span class="label">我的音乐</span>
			<strong>
				{#if busy}上传中 {Math.round(progress * 100)}%{:else if own}♪ {title || '我上传的音乐'}{:else}上传音乐（mp3、m4a，10MB 以内）{/if}
			</strong>
		</button>
		{#if own && !busy}
			<button type="button" class="play" onclick={toggleRow}>{playing ? '停止' : '试听'}</button>
			<span class="tag">使用中</span>
			<button type="button" class="del" onclick={removeOwn} aria-label="删除上传的音乐">×</button>
		{/if}
	</div>
	{#if err}<p class="err">{err}</p>{/if}
	<input bind:this={input} type="file" accept=".mp3,.m4a,audio/mpeg,audio/mp4,audio/x-m4a" hidden onchange={onFile} />
</div>

<dialog bind:this={dialog} onclose={() => (pick = '')}>
	<div class="dlg">
		<h3>从婚礼曲库挑一首</h3>
		{#if MUSIC_LIBRARY.length}
			<Select
				label="婚礼曲库"
				icon="♪"
				options={MUSIC_LIBRARY.map((x) => ({ value: x.key, label: x.title, sub: x.artist }))}
				value={pick}
				onchange={(k) => (pick = k)}
			/>
			{#if pick}
				{#key pick}
					<audio controls preload="none" src={mediaUrl(pick)}></audio>
				{/key}
			{/if}
		{:else}
			<p class="empty">曲库里还没有歌。</p>
		{/if}
		<div class="acts">
			<button type="button" class="btn ghost" onclick={() => dialog?.close()}>取消</button>
			<button type="button" class="btn solid" onclick={confirm} disabled={!pick}>用这首</button>
		</div>
	</div>
</dialog>

<style>
	.music {
		display: grid;
		gap: 10px;
		margin-top: 4px;
	}
	.row {
		position: relative;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 4px 12px 4px 4px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: #fff;
	}
	.row.on {
		border-color: var(--ink);
		box-shadow: inset 0 0 0 1px var(--ink);
	}
	.main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2px;
		padding: 8px 10px;
		border: 0;
		border-radius: 8px;
		background: none;
		font: inherit;
		color: inherit;
		text-align: left;
		cursor: pointer;
	}
	.main:hover:not(:disabled) {
		background: #f6f3ee;
	}
	.main:disabled {
		cursor: default;
	}
	.label {
		font-size: 12px;
		color: var(--muted);
	}
	.main strong {
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 15px;
		font-weight: 500;
	}
	.tag {
		flex: none;
		font-size: 12px;
		color: var(--muted);
	}
	.play {
		flex: none;
		padding: 5px 12px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: #fff;
		font: inherit;
		font-size: 13px;
		cursor: pointer;
	}
	.del {
		position: absolute;
		top: -9px;
		right: -9px;
		width: 22px;
		height: 22px;
		padding: 0;
		border: 1px solid var(--line);
		border-radius: 50%;
		background: #fff;
		color: var(--muted);
		font-size: 14px;
		line-height: 1;
		cursor: pointer;
	}
	.del:hover {
		color: var(--ink);
		border-color: var(--ink);
	}
	.err {
		margin: 0;
		color: #c0392b;
		font-size: 13px;
	}
	dialog {
		width: min(420px, calc(100vw - 32px));
		padding: 0;
		border: 0;
		border-radius: 14px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
		overflow: visible; /* 下拉列表可以伸出弹窗 */
		color: var(--ink, #1f1b17);
	}
	dialog::backdrop {
		background: rgba(20, 16, 12, 0.45);
	}
	.dlg {
		display: grid;
		gap: 14px;
		padding: 20px;
	}
	h3 {
		margin: 0;
		font-size: 17px;
	}
	audio {
		width: 100%;
	}
	.empty {
		margin: 0;
		color: #6f655b;
	}
	.acts {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}
	.btn {
		height: 36px;
		padding: 0 16px;
		border-radius: 999px;
		font: inherit;
		cursor: pointer;
	}
	.btn.ghost {
		border: 1px solid #d9d1c5;
		background: #fff;
	}
	.btn.solid {
		border: 1px solid #1f1b17;
		background: #1f1b17;
		color: #fff;
	}
	.btn:disabled {
		opacity: 0.5;
		cursor: default;
	}
</style>
