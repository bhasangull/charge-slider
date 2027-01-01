import assert from 'node:assert/strict';
import test from 'node:test';
import {
	chargeShape,
	dragSpeed,
	magneticLevel,
	wheel,
} from '../src/components/lab/charge-motion.ts';

test('Pointer attraction is symmetric and local to three stops', () => {
	for (const stop of [0, 50, 100]) {
		for (let i = Math.max(0, stop - 2); i <= Math.min(100, stop + 2); i++)
			assert.equal(magneticLevel(i), stop);
	}
	for (let i = 0; i <= 100; i++) {
		assert.equal(magneticLevel(i), 100 - magneticLevel(100 - i));
		if (i > 0) assert.ok(magneticLevel(i) >= magneticLevel(i - 1));
		if (Math.abs(i - 50) >= 9 && i >= 9 && i <= 91) assert.equal(magneticLevel(i), i);
	}
});
test('The trail stays attached and the thumb returns to rest', () => {
	for (const position of [0, 1, 25, 50, 75, 99, 100]) {
		assert.deepEqual(chargeShape(position, position), { fill: position, stretch: 0, lean: 0 });
		for (const follower of [-10, 0, 45, 100, 110]) {
			const shape = chargeShape(position, follower);
			assert.ok(shape.fill >= 0 && shape.fill <= 100);
			assert.ok(Math.abs(shape.fill - position) <= 3.21);
			assert.ok(shape.stretch <= 1);
		}
	}
});
test('Digits roll across 9, 10 and 100 without leading zeroes', () => {
	for (let n = 0; n <= 100; n++) {
		assert.equal([100, 10, 1].map((p) => wheel(n, p).from).join(''), String(n));
	}
	assert.equal(wheel(9.5, 10).width, 0.5);
	assert.equal(wheel(99.5, 100).turn, 0.5);
	assert.equal(wheel(59.5, 1).to, '0');
	assert.equal(wheel(54.5, 10).turn, 0);
});

test('Speed is direction independent, capped and cleared after a pause', () => {
	assert.equal(dragSpeed(-5, 22, 0), dragSpeed(5, 22, 0));
	assert.ok(dragSpeed(5, 20, 0) > dragSpeed(5, 90, 0));
	assert.equal(dragSpeed(5, 220, 1), 0);
	assert.equal(dragSpeed(100, 0, 1), 1);
});
