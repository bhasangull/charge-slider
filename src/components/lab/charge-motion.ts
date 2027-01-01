// Only pointer input uses this curve. Keyboard steps stay exact.
export function magneticLevel(raw: number) {
	const anchor = Math.round(raw / 50) * 50;
	const distance = raw - anchor;
	const t = Math.min(1, Math.abs(distance) / 9);
	return Math.round(anchor + distance * t * t * (3 - 2 * t));
}

// The two springs separate during motion. Limit the trail to keep the fill attached.
export function chargeShape(position: number, follower: number) {
	const lag = Math.tanh((position - follower) / 9);
	const fill = Math.max(0, Math.min(100, position - 3.2 * lag));
	return { fill, stretch: Math.abs(lag), lean: lag };
}

export function wheel(position: number, place: number) {
	const whole = Math.floor(position);
	const next = Math.min(100, whole + 1);
	const digit = (n: number) => (n < place && place > 1 ? '' : String(Math.floor(n / place) % 10));
	const from = digit(whole);
	const to = digit(next);
	const turn = from === to ? 0 : position - whole;
	return { from, to, turn, width: from === '' ? turn : 1 };
}

// Sample in percentage points per millisecond, independent of the screen width.
export function dragSpeed(delta: number, elapsed: number, previous: number) {
	if (elapsed > 160) return 0;
	const rate = Math.min(1, Math.abs(delta) / (Math.max(5, elapsed) * 0.33));
	return previous + (rate - previous) * 0.42;
}
