import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	connectCutLineSegments,
	getCutLineSegments,
} from '../src/getCutLineSegments.js';

test('later orthogonal cuts leave a gap at earlier cuts', () => {
	const segments = getCutLineSegments(
		{ x1: 0, y1: 5, x2: 10, y2: 5 },
		[{ x1: 5, y1: 0, x2: 5, y2: 10 }],
		4,
	);

	assert.deepEqual(segments, [
		{ x1: 0, y1: 5, x2: 3, y2: 5 },
		{ x1: 7, y1: 5, x2: 10, y2: 5 },
	]);
});

test('cuts without earlier orthogonal intersections remain continuous', () => {
	const cut = { x1: 0, y1: 5, x2: 10, y2: 5 };
	assert.deepEqual(getCutLineSegments(cut, []), [cut]);
});

test('V-cut segments extend to nearby orthogonal lines', () => {
	const cut = { x1: 0, y1: 5, x2: 5, y2: 5 };
	const connected = connectCutLineSegments(cut, [
		cut,
		{ x1: 7, y1: 0, x2: 7, y2: 10 },
	], 2);

	assert.deepEqual(connected, { x1: 0, y1: 5, x2: 7, y2: 5 });
});
