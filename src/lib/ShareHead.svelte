<!--
  请帖页的分享 / SEO meta（标题、描述、分享图、canonical、theme-color 等），所有模板共用，放在 routes/[slug] 页面里渲染。
  文案都从请帖数据生成：shareTitle / shareDescription 有值就用，没有就按视角（新人 / 男方父母 / 女方父母）自动拼。
  分享图：shareImage，没有就用 coverPhoto；经数据万象裁成 600×600 JPG（mediaUrl 的 'share' 规格）。
  og:url / canonical 需要 PUBLIC_SITE_URL，没配就不输出这两项。
  没接微信 JS-SDK：微信里转发通常只显示标题，这些 meta 主要给 QQ、浏览器和其它 App 用。
-->
<script lang="ts">
	import type { InvitationData } from '$lib/templates/types';
	import { normalize } from '$lib/templates/types';
	import { dateTexts } from '$lib/templates/format';
	import { mediaUrl, mediaOrigin } from '$lib/media';
	import { siteUrl } from '$lib/site';

	interface Props {
		/** 数据库里的原始请帖数据（媒体字段是对象键） */
		data: Partial<InvitationData>;
		slug: string;
		/** 浏览器地址栏颜色，来自模板登记表 */
		themeColor?: string;
	}
	let { data: raw, slug, themeColor = '' }: Props = $props();

	const d = $derived(normalize(raw));
	const t = $derived(dateTexts(d.date));
	const brideSide = $derived(d.audience === 'bride-parents');
	const parents = $derived(d.audience === 'groom-parents' || d.audience === 'bride-parents');
	/** 父母版按视角排先后：女方父母 → 新娘在前 */
	const names = $derived(brideSide ? `${d.bride} & ${d.groom}` : `${d.groom} & ${d.bride}`);

	const title = $derived((d.shareTitle ?? '').trim() || `${names} · 婚礼请柬`);
	const when = $derived(
		[t.dateYMD && `于${t.dateYMD}`, d.venue && `莅临${d.venue}`].filter(Boolean).join('')
	);
	const times = $derived(
		[d.receptionTime && `${d.receptionTime}迎宾`, t.hm && `${t.hm}开席`].filter(Boolean).join('，')
	);
	const autoDescription = $derived.by(() => {
		if (parents) {
			const kids = brideSide ? `女儿${d.bride}、女婿${d.groom}` : `儿子${d.groom}、儿媳${d.bride}`;
			const head = `谨定于${t.dateYMD || '吉日'}为${kids}举行婚礼`;
			return `${head}${d.venue ? `，敬请光临${d.venue}` : '，敬请光临'}${times ? `，${times}` : ''}。`;
		}
		return `我们结婚啦！${d.groom}与${d.bride}诚邀您${when || '共赴婚礼'}${times ? `，${times}` : ''}。`;
	});
	const description = $derived((d.shareDescription ?? '').trim() || autoDescription);
	const image = $derived(mediaUrl(d.shareImage || d.coverPhoto, 'share'));
	const imageAlt = $derived(`${d.groom}与${d.bride}的婚纱合照`);
	const site = siteUrl();
	const pageUrl = $derived(site ? `${site}/${slug}` : '');
	const mediaHost = mediaOrigin();
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="robots" content="noindex, nofollow" />
	{#if themeColor}<meta name="theme-color" content={themeColor} />{/if}

	<meta property="og:type" content="website" />
	<meta property="og:locale" content="zh_CN" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	{#if pageUrl}
		<meta property="og:url" content={pageUrl} />
		<link rel="canonical" href={pageUrl} />
	{/if}
	{#if image}
		<meta property="og:image" content={image} />
		{#if image.startsWith('https://')}<meta property="og:image:secure_url" content={image} />{/if}
		<meta property="og:image:type" content="image/jpeg" />
		<meta property="og:image:width" content="600" />
		<meta property="og:image:height" content="600" />
		<meta property="og:image:alt" content={imageAlt} />
	{/if}

	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	{#if image}<meta name="twitter:image" content={image} />{/if}

	{#if mediaHost}<link rel="preconnect" href={mediaHost} />{/if}
</svelte:head>
