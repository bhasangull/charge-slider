export function sliderSound() {
	let context: AudioContext | undefined;
	let last = -1;
	function unlock() {
		if (typeof AudioContext === 'undefined') return;
		context ??= new AudioContext();
		if (context.state === 'suspended') void context.resume();
	}
	function tick(value: number, isRelease = false, level = value, speed = 0) {
		if (!context || !value) return;
		const now = context.currentTime;
		if (!isRelease && now - last < 0.037 && level < 100) return;
		last = now;
		const accented = isRelease || level === 100;
		const length = accented ? 0.082 : 0.038 - speed * 0.009;
		const pitch = (isRelease ? 410 : 740) + level * 3 + speed * 215;
		const volume = (0.012 + 0.075 * (value / 100) ** 1.5) * (accented ? 1.18 : 1);
		// Two short, inharmonic resonances give the detent a soft wooden attack.
		for (const ratio of [1, 2.37]) {
			const source = context.createOscillator();
			const envelope = context.createGain();
			source.frequency.setValueAtTime(pitch * ratio, now);
			source.frequency.exponentialRampToValueAtTime(pitch * ratio * 0.69, now + length);
			envelope.gain.setValueAtTime(0, now);
			envelope.gain.linearRampToValueAtTime(volume / ratio, now + 0.0015);
			envelope.gain.exponentialRampToValueAtTime(0.00001, now + length / Math.sqrt(ratio));
			source.connect(envelope).connect(context.destination);
			source.start(now);
			source.stop(now + length);
		}
	}
	function endpoint(level: 0 | 100) {
		if (!context) return;
		const audio = context;
		const now = audio.currentTime;
		last = now;
		function tone(delay: number, startHz: number, endHz: number, duration: number, peak: number) {
			const start = now + delay;
			const voice = audio.createOscillator();
			const envelope = audio.createGain();
			voice.frequency.setValueAtTime(startHz, start);
			voice.frequency.exponentialRampToValueAtTime(endHz, start + duration * 0.48);
			envelope.gain.setValueAtTime(0, start);
			envelope.gain.linearRampToValueAtTime(peak, start + 0.003);
			envelope.gain.exponentialRampToValueAtTime(0.00001, start + duration);
			voice.connect(envelope).connect(audio.destination);
			voice.start(start);
			voice.stop(start + duration);
		}
		if (level === 0) {
			// Rounded impact with a short upper resonance for smaller speakers.
			tone(0, 296, 132, 0.205, 0.105);
			tone(0, 592, 264, 0.073, 0.022);
			return;
		}
		// The lighter second strike rings out after the initial contact.
		tone(0, 887, 871, 0.14, 0.048);
		tone(0.074, 1336, 1322, 0.255, 0.053);
		tone(0.074, 3520, 3480, 0.078, 0.009);
	}
	return {
		endpoint,
		unlock,
		tick,
		dispose() {
			void context?.close();
			context = undefined;
		},
	};
}
