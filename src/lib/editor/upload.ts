/**
 * 编辑器上传（只在浏览器里用），文件都是浏览器直接 PUT 到 COS，不经过本站服务器。
 * - 照片：uploadPhoto()，进「我的照片」（归账号），服务端见 src/routes/api/photos/
 * - 音乐：upload()，放在请帖目录下，服务端见 src/routes/api/upload-url/+server.ts
 */

export interface Compressed {
	blob: Blob;
	type: 'image/webp' | 'image/jpeg';
	width: number;
	height: number;
}

/** 压缩后的照片长边。照片库里的照片一律 1600（头像也是，显示时由数据万象缩小）；avatar 已不用 */
export const EDGE = { photo: 1600, avatar: 800 } as const;

/** 读出图片（<img> 解码会按 EXIF 方向摆正，iOS 选图时 HEIC 会自动转成 JPEG） */
function loadImage(file: Blob): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			URL.revokeObjectURL(url);
			resolve(img);
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error('这张照片读不出来，换成 JPG 或 PNG 再试（电脑上的 HEIC 要先转格式）'));
		};
		img.src = url;
	});
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
	new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

/**
 * 压缩：长边缩到 maxEdge 以内，转 webp（quality 0.82）；Safari 的 canvas 不支持编码 webp，就用 @jsquash/webp（WebAssembly）编码，再失败才用 jpeg。
 * 重新绘制到 canvas 会去掉 EXIF（拍摄地点、设备等）。
 */
export async function compressImage(file: File, maxEdge: number): Promise<Compressed> {
	if (!file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) throw new Error('请选择照片文件');
	const img = await loadImage(file);
	const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
	const width = Math.max(1, Math.round(img.naturalWidth * scale));
	const height = Math.max(1, Math.round(img.naturalHeight * scale));
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('浏览器不支持图片处理');
	ctx.drawImage(img, 0, 0, width, height);

	const webp = await toBlob(canvas, 'image/webp', 0.82);
	if (webp && webp.type === 'image/webp') return { blob: webp, type: 'image/webp', width, height };
	// Safari（含 iPhone）的 canvas 不支持编码 webp，改用 WebAssembly 编码器；只有这时才下载它
	try {
		const { default: encode } = await import('@jsquash/webp/encode');
		const buf = await encode(ctx.getImageData(0, 0, width, height), { quality: 82 });
		return { blob: new Blob([buf], { type: 'image/webp' }), type: 'image/webp', width, height };
	} catch (e) {
		console.warn('[upload] webp 编码失败，改传 jpeg', e);
	}
	const jpeg = await toBlob(canvas, 'image/jpeg', 0.85);
	if (!jpeg) throw new Error('照片压缩失败');
	return { blob: jpeg, type: 'image/jpeg', width, height };
}

/** 音乐文件的类型：有的系统给的 type 是空的，按扩展名补 */
export function musicType(file: File): string | null {
	const t = file.type.toLowerCase();
	if (t === 'audio/mpeg' || t === 'audio/mp3') return 'audio/mpeg';
	if (t === 'audio/mp4' || t === 'audio/x-m4a' || t === 'audio/m4a') return 'audio/mp4';
	if (t === 'audio/aac') return 'audio/aac';
	if (/\.mp3$/i.test(file.name)) return 'audio/mpeg';
	if (/\.m4a$/i.test(file.name)) return 'audio/mp4';
	return null;
}

export const MUSIC_MAX = 10 * 1024 * 1024;

/**
 * 上传音乐文件，返回 COS 对象键。onProgress 收到 0–1。
 * 用 XHR 而不是 fetch：fetch 拿不到上传进度。
 */
export async function upload(
	editKey: string,
	kind: 'music',
	blob: Blob,
	contentType: string,
	onProgress?: (p: number) => void
): Promise<string> {
	const r = await fetch('/api/upload-url', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ editKey, kind, contentType, size: blob.size })
	});
	if (!r.ok) {
		const msg = await r.json().then((b) => b?.message, () => '');
		throw new Error(msg || `申请上传失败（${r.status}）`);
	}
	const { key, url, headers } = (await r.json()) as { key: string; url: string; headers: Record<string, string> };

	await new Promise<void>((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open('PUT', url);
		for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
		xhr.upload.onprogress = (e) => {
			if (e.lengthComputable) onProgress?.(e.loaded / e.total);
		};
		xhr.onload = () =>
			xhr.status >= 200 && xhr.status < 300
				? resolve()
				: reject(new Error(xhr.status === 403 ? '存储服务拒绝了上传（403），请稍后再试' : `上传失败（${xhr.status}）`));
		xhr.onerror = () => reject(new Error('上传失败，检查一下网络'));
		xhr.send(blob);
	});
	onProgress?.(1);
	return key;
}

/** 同时最多跑 limit 个任务（相册一次选很多张时用） */
export async function runLimited<T>(items: T[], limit: number, fn: (item: T, i: number) => Promise<void>): Promise<void> {
	let next = 0;
	const worker = async () => {
		while (next < items.length) {
			const i = next++;
			await fn(items[i], i);
		}
	};
	await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

/* ---------------- 「我的照片」：照片归账号，不归请帖 ---------------- */

/** 照片库里的一张照片（/api/photos 返回的） */
export interface LibraryPhoto {
	id: number;
	/** COS 对象键 */
	key: string;
	width: number | null;
	height: number | null;
	/** 有几张请帖在用 */
	used: number;
}

/** 原图指纹：SHA-256 十六进制。按原图算，因为压缩后的 webp 不同手机、浏览器算出来可能不一样 */
export async function sha256(file: Blob): Promise<string> {
	const buf = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
	return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
	const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
	if (!r.ok) {
		const msg = await r.json().then((b) => b?.message, () => '');
		throw new Error(msg || `请求失败（${r.status}）`);
	}
	return r.json() as Promise<T>;
}

function put(url: string, headers: Record<string, string>, blob: Blob, onProgress?: (p: number) => void): Promise<void> {
	return new Promise<void>((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open('PUT', url);
		for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
		xhr.upload.onprogress = (e) => {
			if (e.lengthComputable) onProgress?.(e.loaded / e.total);
		};
		xhr.onload = () =>
			xhr.status >= 200 && xhr.status < 300
				? resolve()
				: reject(new Error(xhr.status === 403 ? '存储服务拒绝了上传（403），请稍后再试' : `上传失败（${xhr.status}）`));
		xhr.onerror = () => reject(new Error('上传失败，检查一下网络'));
		xhr.send(blob);
	});
}

/**
 * 上传一张照片到「我的照片」，返回照片库里的这张照片。
 * 先用原图指纹问服务器这个账号传过没有：传过就直接返回原来那张（秒传，不压缩也不上传）；
 * 没传过再压缩成长边 1600 的 webp，直传 COS，再登记。头像也存 1600，显示时由数据万象缩小。
 * onProgress 收到 0–1。
 */
export async function uploadPhoto(file: File, onProgress?: (p: number) => void): Promise<LibraryPhoto> {
	if (!file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) throw new Error('请选择照片文件');
	const hash = await sha256(file);
	const first = await postJson<{ photo: LibraryPhoto | null }>('/api/photos/upload', { hash });
	if (first.photo) {
		onProgress?.(1);
		return first.photo;
	}
	const c = await compressImage(file, EDGE.photo);
	const signed = await postJson<{ photo?: LibraryPhoto; key: string; url: string; headers: Record<string, string> }>('/api/photos/upload', {
		hash,
		contentType: c.type,
		size: c.blob.size
	});
	if (signed.photo) return signed.photo;
	await put(signed.url, signed.headers, c.blob, (p) => onProgress?.(p * 0.95));
	const { photo } = await postJson<{ photo: LibraryPhoto }>('/api/photos', { hash, key: signed.key, width: c.width, height: c.height, size: c.blob.size });
	onProgress?.(1);
	return photo;
}

/** 读「我的照片」列表（新的在前） */
export async function listLibrary(): Promise<LibraryPhoto[]> {
	const r = await fetch('/api/photos');
	if (!r.ok) throw new Error(r.status === 401 ? '登录已过期，请重新登录' : `读取照片失败（${r.status}）`);
	return ((await r.json()) as { photos: LibraryPhoto[] }).photos;
}
