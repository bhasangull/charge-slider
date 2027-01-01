<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { prefersReducedMotion, Spring } from 'svelte/motion';
	import { type Lang, useTranslations } from '../../i18n';
	import { chargeShape, dragSpeed, magneticLevel, wheel } from './charge-motion';
	import { sliderSound } from './slider-sound';
	let { locale, autoplay = false }: { locale: Lang; autoplay?: boolean } = $props();
	const t = $derived(useTranslations(locale));
	const sound = sliderSound();
	let muted = $state(false);
	let value = $state(50);
	const glide = new Spring(50, { stiffness: 0.26, damping: 0.74, precision: 0.025 });
	const follow = new Spring(50, { stiffness: 0.16, damping: 0.72, precision: 0.025 });
	const pos = $derived(Math.max(0, Math.min(100, glide.current)));
	const shape = $derived(chargeShape(pos, follow.current));
	let pointerType = '';
	let speed = 0;
	let lastMove = 0;
	let lastBuzz = -Infinity;
	function begin(e: PointerEvent) {
		pointerType = e.pointerType;
		lastMove = 0;
		speed = 0;
	}
	function finish() {
		pointerType = '';
		speed = 0;
	}
	function slide(input: HTMLInputElement) {
		const raw = input.valueAsNumber;
		const level = pointerType ? magneticLevel(raw) : raw;
		if (raw !== level) input.valueAsNumber = level;
		if (pointerType && level !== value) {
			const now = performance.now();
			if (lastMove) speed = dragSpeed(level - value, now - lastMove, speed);
			lastMove = now;
			if (
				pointerType === 'touch' &&
				(level === 0 || level === 100) &&
				now - lastBuzz > 160 &&
				!prefersReducedMotion.current
			) {
				navigator.vibrate?.(level === 100 ? 14 : 9);
				lastBuzz = now;
			}
		}
		change(level);
	}
	const high = $derived(Math.max(0, (pos - 50) / 50));
	const full = $derived(value === 100 && pos >= 98);
	const percent = $derived(locale === 'tr' ? '%' + value : value + '%');
	function change(n: number) {
		if (value === n) return;
		if (
			!autoplay &&
			!muted &&
			(n === 0 || n === 100 || Math.floor(n / 5) !== Math.floor(value / 5))
		) {
			sound.unlock();
			if (n === 0 || n === 100) sound.endpoint(n);
			else sound.tick(40, false, n, speed);
		}
		value = n;
		const instant = prefersReducedMotion.current;
		void glide.set(n, { instant: instant || autoplay });
		void follow.set(n, { instant });
	}
	onDestroy(sound.dispose);
	onMount(() => {
		if (!autoplay || prefersReducedMotion.current) return;
		let frame: number;
		const start = performance.now();
		function loop(time: number) {
			const wave = Math.sin((time - start) * 0.001);
			const n = Math.round(50 + 50 * Math.max(-1, Math.min(1, 1.1 * wave)));
			if (n !== value) change(n);
			frame = requestAnimationFrame(loop);
		}
		frame = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(frame);
	});
</script>

<div class="meter" class:preview={autoplay}>
	{#if !autoplay}<p>{t('lab.charge.question')}</p>{/if}
	<div class="control">
		<div class="symbols" aria-hidden="true">
			{#each [0, 50, 100] as mark (mark)}
				{@const proximity = Math.max(0, 1 - Math.abs(mark - pos) / 50)}
				<div
					class="symbol"
					style:left={mark + '%'}
					style:--weight={proximity}
					class:burst={mark === 100 && full}
					class:empty={mark === 0 && value === 0}
				>
					<div class="battery">
						<div
							class="power"
							style:width={(mark === 0
								? 12
								: mark === 50
									? 53
									: 100 - 65 * (1 - high) * Math.min(1, high * 10)) + '%'}
						></div>
						{#if mark === 100}
							<svg viewBox="0 0 24 24" style:opacity={full ? 0 : Math.min(1, high * 6)}
								><path d="M14 1 4 14h7l-1 9 10-13h-7z" /></svg
							>
						{/if}
					</div>
					{#if full && mark === 100}
						{#each [0, 1, 2, 3] as j (j)}<i style:--j={j}></i>{/each}
					{/if}
				</div>
			{/each}
		</div>
		<div class="track">
			<div class="path" aria-hidden="true">
				<div
					class="tint"
					class:low={shape.fill < 50}
					style:opacity={Math.min(1, Math.abs(shape.fill - 50) / 6)}
					style:left={Math.min(shape.fill, 50) + '%'}
					style:width={Math.abs(shape.fill - 50) + '%'}
				></div>
				<div
					class="thumb"
					style:--stretch={shape.stretch}
					style:--lean={shape.lean}
					style:left={pos + '%'}
				>
					<span></span>
				</div>
			</div>
			{#if !autoplay}
				<input
					class="cursor-ew-resize"
					type="range"
					min="0"
					max="100"
					{value}
					step="1"
					aria-label={t('lab.charge.question')}
					aria-valuetext={percent}
					onpointerdown={begin}
					onpointerup={finish}
					onpointercancel={finish}
					onkeydown={finish}
					onblur={finish}
					oninput={(e) => slide(e.currentTarget)}
				/>
			{/if}
		</div>
	</div>
	{#if !autoplay}
		<div class="foot">
			<output aria-live="off"
				><span class="visually-hidden">{percent}</span><span class="readout" aria-hidden="true">
					{#if locale === 'tr'}%{/if}
					{#each [100, 10, 1] as place (place)}
						{@const digit = wheel(pos, place)}
						<span class="window" style:width={digit.width + 'ch'}
							><span class="wheel" style:transform={'translateY(' + -50 * digit.turn + '%)'}
								><span>{digit.from}</span><span>{digit.to}</span></span
							></span
						>
					{/each}
					{#if locale === 'en'}%{/if}
				</span></output
			>
			<button
				type="button"
				class="reset"
				aria-label={t('lab.charge.reset')}
				disabled={value === 50}
				onclick={() => change(50)}
			>
				<svg
					viewBox="0 0 24 24"
					width="18"
					height="18"
					fill="none"
					stroke="currentColor"
					stroke-width="1.7"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.2 6M4 4v6h6" /></svg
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
		container-type: inline-size;
		width: min(100%, 23rem);
		margin: 2rem auto;
		user-select: none;
		color: var(--fg);
	}
	.preview {
		width: 76%;
		margin: 0;
	}
	p {
		font-size: 7.6cqw;
		line-height: 1.18;
		letter-spacing: -0.045em;
		font-weight: 600;
		text-align: center;
		margin: 0 auto 11cqw;
		text-wrap: balance;
	}
	.control {
		--base: color-mix(in srgb, var(--fg) 9%, var(--surface));
	}
	.symbols,
	.path {
		position: relative;
		margin: 0 10%;
		height: 100%;
	}
	.symbols {
		height: 14cqw;
		margin-bottom: 7cqw;
	}
	.symbol {
		position: absolute;
		top: 50%;
		width: 17cqw;
		height: 10.8cqw;
		transform: translate(-50%, -50%) scale(calc(0.72 + 0.28 * var(--weight)));
		--color: #ff664a;
		--case: color-mix(in srgb, var(--fg) 19%, var(--surface));
	}
	.symbol:nth-child(2) {
		--color: #ffb43e;
	}
	.symbol:nth-child(3) {
		--color: #27d782;
	}
	.battery {
		position: absolute;
		inset: 0 6% 0 0;
		border-radius: 2.65cqw;
		padding: 0.68cqw;
		background: linear-gradient(#ffffff25, transparent), var(--case);
		box-shadow:
			0 0.7cqw 1.4cqw -0.5cqw #0004,
			inset 0 0.22cqw 0.3cqw #ffffff3b,
			inset 0 -0.24cqw 0.3cqw #0002;
	}
	.battery:after {
		content: '';
		position: absolute;
		left: 100%;
		width: 7%;
		height: 37%;
		top: 31%;
		border-radius: 0 1cqw 1cqw 0;
		background: var(--case);
	}
	.power {
		height: 100%;
		border-radius: 1.95cqw;
		background: linear-gradient(#ffffff36, transparent 68%, #0001), var(--color);
		box-shadow:
			inset 0 1px 1px #ffffff59,
			0 1px 2px #0002;
	}
	.battery svg {
		position: absolute;
		inset: 0;
		margin: auto;
		fill: white;
		height: 76%;
		width: 65%;
		filter: drop-shadow(0 1px 2px #0003);
	}
	.burst .battery::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		box-shadow:
			0 0 3cqw #32ed9680,
			0 0 8cqw #24db804a;
		animation: afterglow 1.35s ease-out both;
	}
	.burst .battery svg {
		animation: flash 0.29s ease-out both;
	}
	@keyframes flash {
		from {
			opacity: 1;
			transform: scale(1);
		}
		34% {
			opacity: 1;
			transform: scale(1.16);
		}
		to {
			opacity: 0;
			transform: scale(0.55) translateY(-18%);
		}
	}
	@keyframes afterglow {
		from {
			opacity: 0;
		}
		14% {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	.empty:before,
	.burst:before {
		content: '';
		position: absolute;
		inset: -1.5cqw;
		border: 1.5px solid var(--color);
		border-radius: 6cqw;
		animation: ring 0.72s ease-out both;
	}
	.burst i {
		position: absolute;
		left: 45%;
		top: 35%;
		width: 3cqw;
		height: 3cqw;
		background: var(--color);
		clip-path: polygon(50% 0, 63% 36%, 100% 50%, 63% 64%, 50% 100%, 37% 64%, 0 50%, 37% 36%);
		animation: star 0.78s calc(105ms + var(--j) * 35ms) ease-out both;
		rotate: calc(40deg + var(--j) * 88deg);
	}
	@keyframes star {
		from {
			transform: translateY(-4cqw) scale(0);
		}
		40% {
			opacity: 1;
			transform: translateY(-10.5cqw);
		}
		to {
			opacity: 0;
			transform: translateY(-14cqw) scale(0.25);
		}
	}
	@keyframes ring {
		to {
			transform: scale(1.5);
			opacity: 0;
		}
	}
	.track {
		position: relative;
		height: 15cqw;
		border-radius: 10cqw;
		background: var(--base);
		box-shadow: inset 0 1px 3px #0001;
	}
	.path:before,
	.path:after {
		content: '';
		width: 1.6cqw;
		height: 1.6cqw;
		border-radius: 50%;
		background: var(--fg);
		opacity: 0.21;
		position: absolute;
		top: 50%;
		transform: translate(-50%, -50%);
	}
	.path:after {
		left: 100%;
	}
	/* Keep the entire painted thumb transparent to pointer input. */
	.path {
		pointer-events: none;
	}
	.tint {
		position: absolute;
		inset-block: 0;
		background: linear-gradient(90deg, #ffc14b, #2bda80);
		border-radius: 10cqw;
		margin-left: -10cqw;
		padding-inline: 10cqw;
		box-sizing: content-box;
	}
	.low {
		background: linear-gradient(90deg, #ff6148, #ffc14b);
	}
	.thumb {
		position: absolute;
		z-index: 1;
		top: 50%;
		transform: translate(-50%, -50%)
			scale(calc(1 + 0.16 * var(--stretch)), calc(1 - 0.09 * var(--stretch)));
		width: 17cqw;
		height: 12cqw;
		border-radius: 5.8cqw;
		background: linear-gradient(white, #f7f6f3);
		box-shadow:
			0 1px 2px #0002,
			0 0.7cqw 1.2cqw -0.4cqw #0003,
			inset 0 -1px 1px #0001;
		display: grid;
		place-items: center;
		transition: scale 0.16s;
	}
	.thumb span {
		height: 5cqw;
		width: 1cqw;
		border-radius: 1cqw;
		background: #c5c4c1;
		transform: translateX(calc(var(--lean) * 0.65cqw));
	}
	.track:has(input:active) .thumb {
		scale: 0.97;
	}
	input {
		position: absolute;
		z-index: 2;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		appearance: none;
		opacity: 0;
		touch-action: pan-y;
	}
	input::-webkit-slider-thumb {
		cursor: inherit;
		appearance: none;
		width: 20cqw;
		height: 15cqw;
	}
	input::-moz-range-thumb {
		cursor: inherit;
		width: 20cqw;
		height: 15cqw;
		border: none;
	}
	.track:has(input:focus-visible) {
		outline: 2px solid var(--muted);
		outline-offset: 4px;
	}
	.foot {
		margin-top: 8cqw;
		border-top: 1px solid var(--border);
		display: grid;
		place-items: center;
		position: relative;
		height: 18cqw;
	}
	output {
		font-variant-numeric: tabular-nums;
		font-size: 5.2cqw;
		font-weight: 550;
		letter-spacing: -0.04em;
	}
	.visually-hidden {
		position: absolute;
		clip-path: inset(50%);
		width: 1px;
		height: 1px;
		overflow: hidden;
	}
	.readout {
		display: flex;
		align-items: center;
		line-height: 1.25;
		letter-spacing: 0;
	}
	.window {
		height: 1.25em;
		overflow: hidden;
	}
	.wheel,
	.wheel span {
		display: block;
		text-align: center;
	}
	.wheel span {
		height: 1.25em;
	}
	.reset {
		position: absolute;
		right: 0;
		display: grid;
		place-items: center;
		background: none;
		border: none;
		color: var(--muted);
		width: 44px;
		height: 44px;
		transition: opacity 0.2s;
	}
	.reset:disabled {
		opacity: 0.35;
	}
	.reset:enabled:hover {
		color: var(--fg);
	}
	@media (prefers-reduced-motion: reduce) {
		.burst .battery svg {
			animation: none;
		}
		.burst .battery::before,
		.burst i,
		.empty:before,
		.burst:before {
			display: none;
		}
		.thumb,
		.reset {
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
