import type { Board, Chromosome } from '../../src/pack/panelizer.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPanelDimensions, runGA } from '../../src/pack/panelizer.js';

const smallRun = {
	populationSize: 24,
	generations: 20,
	stagnationLimit: 5,
	kerf: 2,
	padding: 0,
};

test('places each board once without overlap', () => {
	const boards: Board[] = [
		{ id: 'a', w: 40, h: 30 },
		{ id: 'b', w: 20, h: 30 },
		{ id: 'c', w: 30, h: 20 },
	];
	const result = runGA(boards, {
		...smallRun,
		maxWidth: 100,
		maxHeight: 100,
	});

	assert.equal(result.feasible, true);
	assert.deepEqual(
		result.panel.boards.map(board => board.id).sort(),
		boards.map(board => board.id).sort(),
	);

	for (let i = 0; i < result.panel.boards.length; i++) {
		const board = result.panel.boards[i];
		assert.ok(board.x >= 0 && board.y >= 0);
		assert.ok(board.x + board.w <= result.panel.width);
		assert.ok(board.y + board.h <= result.panel.height);

		for (const other of result.panel.boards.slice(i + 1)) {
			const separated
				= board.x + board.w <= other.x
					|| other.x + other.w <= board.x
					|| board.y + board.h <= other.y
					|| other.y + other.h <= board.y;
			assert.ok(separated, `${board.id} overlaps ${other.id}`);
		}
	}
});

test('rotates a board when only the rotated orientation fits', () => {
	const seed: Chromosome = {
		kind: 'leaf',
		id: 'rotatable',
		rotated: true,
	};
	const result = runGA(
		[{ id: 'rotatable', w: 80, h: 40 }],
		{
			...smallRun,
			kerf: 0,
			maxWidth: 50,
			maxHeight: 100,
		},
		seed,
	);

	assert.equal(result.feasible, true);
	assert.equal(result.panel.boards[0].rotated, true);
	assert.deepEqual(
		[result.panel.boards[0].w, result.panel.boards[0].h],
		[40, 80],
	);
});

test('returns an infeasible result with warnings when boards exceed the limit', () => {
	const result = runGA(
		[{ id: 'too-large', w: 101, h: 101 }],
		{
			...smallRun,
			maxWidth: 100,
			maxHeight: 100,
		},
	);

	assert.equal(result.feasible, false);
	assert.ok(result.warnings.length > 0);
});

test('rejects an empty board list', () => {
	assert.throws(
		() => runGA([], { maxWidth: 100, maxHeight: 100 }),
		/runGA needs at least one board/,
	);
});

test('same seed and boards produce the same final layout', () => {
	const boards: Board[] = [
		{ id: 'a', w: 40, h: 30 },
		{ id: 'b', w: 20, h: 30 },
		{ id: 'c', w: 30, h: 20 },
	];
	const options = { ...smallRun, maxWidth: 100, maxHeight: 100, seed: 424242 };
	const first = runGA(boards, options);
	const second = runGA(boards, options);

	assert.deepEqual(second.panel, first.panel);
	assert.deepEqual(second.bestChromosome, first.bestChromosome);
});

test('uses the configured panel padding', () => {
	const result = runGA(
		[{ id: 'a', w: 40, h: 30 }],
		{ ...smallRun, padding: 8, maxWidth: 100, maxHeight: 100 },
	);

	assert.equal(result.panel.padding, 8);
});

test('includes padding in panel-size feasibility', () => {
	const result = runGA(
		[{ id: 'a', w: 85, h: 20 }],
		{ ...smallRun, padding: 8, maxWidth: 100, maxHeight: 100 },
	);

	assert.equal(result.feasible, false);
	const dimensions = getPanelDimensions(result.panel);
	assert.ok(dimensions.width > 100 || dimensions.height > 100);
});
