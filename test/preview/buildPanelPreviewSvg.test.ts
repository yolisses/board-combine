import type { Panel } from '../../src/pack/panelizer.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPanelPreviewSvg } from '../../src/preview/buildPanelPreviewSvg.js';

test('renders placed boards, rotations, cuts, and panel bounds in SVG coordinates', () => {
	const panel: Panel = {
		width: 100,
		height: 80,
		boards: [
			{
				id: 'board-1',
				w: 20,
				h: 10,
				x: 10,
				y: 15,
				rotated: false,
			},
			{
				id: 'board-2',
				w: 10,
				h: 20,
				x: 40,
				y: 20,
				rotated: true,
			},
		],
		cuts: [{ x1: 0, y1: 30, x2: 100, y2: 30 }],
	};

	const svg = buildPanelPreviewSvg(panel);

	assert.match(svg, /viewBox="-0\.8 -0\.8 101\.6 81\.6"/);
	assert.match(svg, /<rect x="10" y="55" width="20" height="10"/);
	assert.match(svg, /<rect x="40" y="40" width="10" height="20"/);
	assert.match(svg, />2R<\/text>/);
	assert.match(svg, /<line x1="0" y1="50" x2="100" y2="50"/);
});
