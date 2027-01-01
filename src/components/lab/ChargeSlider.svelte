<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { type Lang, useTranslations } from '../../i18n';
	import { sliderSound } from './slider-sound';
	let { locale, autoplay = false }: { locale: Lang; autoplay?: boolean } = $props();
	const t = $derived(useTranslations(locale));
	const sound = sliderSound();
	let muted = $state(false);
	let step = $state(0);
	let levels = $state([68, 50]);
	let demo = $state(68);
	const value = $derived(autoplay ? demo : (levels[step] ?? 0));
	const labels = $derived([t('lab.charge.body'), t('lab.charge.mind'), t('lab.charge.result')]);
	const percent = (n: number) => (locale === 'tr' ? '%' + n : n + '%');
	function change(n: number) {
		if (!muted && Math.floor(value / 5) !== Math.floor(n / 5)) {
			sound.unlock();
			sound.tick(40, false, n);
		}
		levels[step] = n;
	}
	function next() {
		if (step === 2) levels = [68, 50];
		step = (step + 1) % 3;
		if (!muted) {
			sound.unlock();
			sound.tick(45, true, step === 2 ? 100 : 45);
		}
	}
	onDestroy(sound.dispose);
	onMount(() => {
		if (!autoplay) return;
		let frame: number;
		const start = performance.now();
		function loop(now: number) {
			demo = Math.round(54 + 46 * Math.sin((now - start) * 0.00122 + 0.31));
			frame = requestAnimationFrame(loop);
		}
		frame = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(frame);
	});
</script>

{#snippet cell(n: number)}
	<div
		class="cell"
		aria-hidden="true"
		style:--charge={n + '%'}
		style:--tint={'hsl(' + (5 + n * 1.48) + ' 78% 57%)'}
	>
		<div class="glass">
			<div class="liquid"></div>
			<div class="ribs"></div>
			<svg viewBox="0 0 32 40" fill="currentColor"
				><path
					d="M18.6 1.9C19.9.3 22 1.3 21.6 3.3L18.8 16H28Q31 16 29 18.7L13.4 38.1C12.1 39.7 10 38.7 10.4 36.7L13.2 24H4Q1 24 3 21.3Z"
				/></svg
			>
		</div>
	</div>
{/snippet}
<div class="meter" class:preview={autoplay}>
	{#if !autoplay}
		<div class="head">
			<span aria-live="polite"
				>{#key step}<span class="question">{labels[step]}</span>{/key}</span
			><span class="dots" aria-hidden="true"
				><i class:on={step !== 1}></i><i class:on={step !== 0}></i></span
			>
		</div>
	{/if}
	{#if step < 2}
		<div class="adjust">
			{@render cell(value)}
			{#if !autoplay}
				<div class="scale" aria-hidden="true">
					{#each Array.from({ length: 41 }) as _, index (index)}
						<i class:major={index % 5 === 0} class:lit={index * 2.5 <= value}></i>
					{/each}
					<b style:left={value + '%'}></b>
				</div>
				<input
					type="range"
					min="0"
					max="100"
					step="1"
					{value}
					aria-label={labels[step]}
					aria-valuetext={percent(value)}
					oninput={(e) => change(e.currentTarget.valueAsNumber)}
				/>
			{/if}
		</div>
	{:else}
		<div class="pair" role="status">
			{#each levels as n, index (index)}
				<div>
					<span>{t(index === 0 ? 'lab.charge.physical' : 'lab.charge.mental')}</span>{@render cell(
						n,
					)}<strong>{percent(n)}</strong>
				</div>
			{/each}
		</div>
	{/if}
	{#if !autoplay}
		<div class="actions">
			{#if step > 0}<button type="button" aria-label={t('lab.charge.back')} onclick={() => step--}
					><svg viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7" /></svg></button
				>{:else}<span></span>{/if}
			<strong>{step < 2 ? percent(value) : ''}</strong>
			<button
				type="button"
				class="next"
				aria-label={step === 2
					? t('lab.charge.reset')
					: t(step === 1 ? 'lab.charge.result' : 'lab.charge.next')}
				onclick={next}
			>
				<svg viewBox="0 0 24 24"
					>{#if step === 2}<path d="M4 10a8 8 0 1 1 1.2 6M4 4v6h6" />{:else if step === 1}<path
							d="m4 12 5 5 11-11"
						/>{:else}<path d="M4 12H20m-7-7 7 7-7 7" />{/if}</svg
				>
			</button>
		</div>
	{/if}
</div>
{#if !autoplay}
	<button
		type="button"
		class="sound"
		aria-label={t('lab.slider.ticks')}
		aria-pressed={!muted}
		onclick={(event) => {
			if (event.detail) event.currentTarget.blur();
			muted = !muted;
			if (!muted) {
				sound.unlock();
				sound.tick(40, true, value);
			}
		}}
	>
		<svg
			viewBox="0 0 24 24"
			width="20"
			height="20"
			fill="none"
			stroke="currentColor"
			stroke-width="1.6"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M3 9h4l5-4v14l-5-4H3z" />
			{#if muted}<path d="m16 10 5 5m0-5-5 5" />{:else}<path d="M15 9q3 3 0 6m3-9q6 6 0 12" />{/if}
		</svg>
	</button>
{/if}

<style>
	.meter {
		width: min(100%, 324px);
		margin: 2rem auto;
		color: var(--fg);
		user-select: none;
	}
	.preview {
		width: 67%;
		margin: 0;
	}
	.head,
	.actions,
	.scale,
	.dots,
	.pair {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.head {
		font-size: 1.1rem;
		font-weight: 550;
		letter-spacing: -0.03em;
	}
	.question {
		display: inline-block;
		animation: enter 320ms ease-out;
	}
	.dots {
		gap: 4px;
		margin-left: 5px;
	}
	.dots i {
		width: 6px;
		height: 6px;
		border-radius: 10px;
		background: var(--border);
		transition:
			width 0.26s,
			background 0.26s;
	}
	.dots .on {
		background: var(--fg);
		width: 16px;
	}
	.adjust,
	.pair {
		position: relative;
		margin: 34px 0 24px;
	}
	.adjust {
		padding-inline: 4%;
	}
	.preview .adjust {
		margin: 0;
		padding: 0;
	}
	.cell {
		position: relative;
		aspect-ratio: 2.45;
		container-type: inline-size;
		border-radius: 12% / 28%;
		background: linear-gradient(165deg, #8b8b89, #444443 45%, #303031);
		box-shadow:
			inset 0 1px 1px #ffffff70,
			inset 0 -1px 1px #0006,
			0 4px 10px #0002,
			0 12px 35px -15px #0005;
	}
	.cell::after {
		content: '';
		position: absolute;
		top: 34%;
		height: 32%;
		left: 101%;
		width: 4%;
		border-radius: 0 75% 75% 0 / 0 40% 40% 0;
		background: linear-gradient(#898987, #505051 55%, #353537);
		box-shadow: inset 0 1px 1px #fff5;
	}
	.glass {
		position: absolute;
		inset: 2.6cqw;
		border-radius: 9.5cqw;
		overflow: hidden;
		background: #1c1d1e;
		box-shadow:
			0 1px 1px #ffffff45,
			0 -1px 1px #0009,
			inset 0 1.5cqw 4cqw #0007;
	}
	.liquid,
	.ribs {
		position: absolute;
		inset: 0;
	}
	.liquid {
		width: var(--charge);
		background: linear-gradient(#fff4, transparent 35%, #0002), var(--tint);
		box-shadow: 0 0 6cqw color-mix(in srgb, var(--tint) 38%, transparent);
		transition:
			width 85ms ease-out,
			background-color 100ms;
		overflow: hidden;
	}
	.liquid::after {
		content: '';
		position: absolute;
		right: 0;
		width: 1cqw;
		height: 100%;
		background: #ffffff47;
	}
	.ribs {
		background: repeating-linear-gradient(
			90deg,
			#0002 0 0.3%,
			#ffffff12 0.3% 0.6%,
			transparent 0.6% 2%
		);
		box-shadow: inset 0 0 1.4cqw #0004;
		border-radius: inherit;
	}
	.glass svg {
		position: absolute;
		inset: 0;
		margin: auto;
		height: 58%;
		width: 24%;
		color: white;
		filter: drop-shadow(0 2px 3px #0004);
		transition: transform 230ms cubic-bezier(0.2, 0.85, 0.35, 1.6);
	}
	.adjust:has(input:active) svg {
		transform: scale(1.13) rotate(-6deg);
	}
	.scale {
		height: 26px;
		position: relative;
		margin-top: 22px;
	}
	.scale i {
		height: 8px;
		width: 2px;
		border-radius: 2px;
		background: var(--border);
	}
	.scale .major {
		height: 15px;
	}
	.scale .lit {
		background: var(--muted);
	}
	.scale b {
		position: absolute;
		transform: translateX(-50%);
		width: 6px;
		height: 26px;
		border-radius: 5px;
		background: var(--fg);
		box-shadow: 0 0 0 3px var(--bg);
	}
	input {
		position: absolute;
		inset: 0;
		width: 96%;
		height: 100%;
		margin: auto;
		opacity: 0;
		cursor: ew-resize;
		touch-action: pan-y;
	}
	.adjust:has(input:focus-visible) .scale {
		outline: 2px solid var(--muted);
		outline-offset: 6px;
		border-radius: 4px;
	}
	.actions {
		display: grid;
		grid-template-columns: 44px 1fr 44px;
		text-align: center;
	}
	strong {
		font-variant-numeric: tabular-nums;
		font-size: 1.55rem;
		letter-spacing: -0.055em;
		font-weight: 550;
	}
	button {
		display: grid;
		place-items: center;
		border: none;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--surface);
		color: var(--fg);
		transition: transform 0.18s;
	}
	.next {
		background: var(--fg);
		color: var(--bg);
	}
	button:active {
		transform: scale(0.9);
	}
	button svg {
		width: 20px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.pair {
		aspect-ratio: 1.91;
		text-align: center;
		animation: enter 0.38s ease;
	}
	.pair > div {
		width: 43%;
		font-size: 0.93rem;
		color: var(--muted);
	}
	.pair .cell {
		margin: 14px 0;
	}
	.pair strong {
		color: var(--fg);
	}
	@keyframes enter {
		from {
			opacity: 0;
			transform: translateY(6px);
			filter: blur(3px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.meter * {
			animation: none;
			transition: none;
		}
	}
	.sound {
		position: absolute;
		top: 0.25rem;
		right: 0;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 0;
		background: none;
		color: var(--muted);
		border-radius: 50%;
	}
	.sound:hover,
	.sound:focus-visible {
		color: var(--fg);
	}
</style>
