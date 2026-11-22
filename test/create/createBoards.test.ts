import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBoardReuseBlockLabel } from '../../src/create/getBoardReuseBlockLabel.js';
import { Rect } from '../../src/geometry/Rect.js';

test('uses the reuse block label from a component inside the board outline', () => {
	const rect = new Rect({ x: 100, y: 200 }, { x: 80, y: 60 });

	assert.equal(
		getBoardReuseBlockLabel(rect, [
			{ x: 90, y: 170, reuseBlock: 'outside' },
			{ x: 120, y: 180, reuseBlock: 'Connector BR19LC' },
		]),
		'Connector BR19LC',
	);
});

test('returns no reuse block label if the outline contains no named component', () => {
	const rect = new Rect({ x: 100, y: 200 }, { x: 80, y: 60 });

	assert.equal(
		getBoardReuseBlockLabel(rect, [
			{ x: 120, y: 180 },
			{ x: 190, y: 180, reuseBlock: 'outside' },
		]),
		undefined,
	);
});
