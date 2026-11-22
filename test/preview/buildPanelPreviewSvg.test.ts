import type { Panel } from '../../src/pack/panelizer.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPanelBoardOutlineSource, getPanelDimensions } from '../../src/pack/panelizer.js';
import { buildPanelPreviewSvg } from '../../src/preview/buildPanelPreviewSvg.js';

test('renders placed boards, rotations, cuts, and panel bounds in SVG coordinates', () => {
	const panel: Panel = {
		width: 100,
		height: 80,
		padding: 20,
		boards: [
			{
				id: 'board-1',
				w: 20,
				h: 10,
				x: 10,
				y: 15,
				rotated: false,
				label: 'Connector BR19LC_1 & <rev>',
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

	const svg = buildPanelPreviewSvg(panel, 'solder-mask');

	assert.deepEqual(getPanelDimensions(panel), { width: 140, height: 120 });
	assert.match(svg, /viewBox="-0\.8 -0\.8 141\.6 121\.6"/);
	assert.match(svg, /<rect x="0" y="0" width="140" height="120"/);
	assert.match(svg, /<rect x="30" y="35" width="20" height="10"/);
	assert.match(svg, /<rect x="60" y="40" width="10" height="20"/);
	assert.match(svg, />Connector BR19LC_1 &amp; &lt;rev&gt;<\/text>/);
	assert.match(svg, />2<\/text>/);
	assert.match(svg, /<line x1="20" y1="50" x2="120" y2="50"/);
	assert.match(svg, /fill="#e2e8f0"/);
	assert.match(svg, /fill="#f8fafc"/);
	assert.match(svg, /fill="#bfdbfe"/);
	assert.match(svg, /stroke="#1d4ed8"/);
	assert.match(svg, /font-size=".*" fill="#172554"/);
	assert.match(svg, /stroke="#0f172a"/);
	assert.match(svg, /stroke="#dc2626"/);
});

test('uses the selected cut line mode for preview cut colors', () => {
	const panel: Panel = {
		width: 100,
		height: 80,
		padding: 20,
		boards: [],
		cuts: [{ x1: 0, y1: 30, x2: 100, y2: 30 }],
	};

	assert.match(buildPanelPreviewSvg(panel, 'v-cut'), /stroke="#dc2626"/);
	assert.match(buildPanelPreviewSvg(panel, 'silkscreen'), /stroke="#dc2626"/);
	assert.match(buildPanelPreviewSvg(panel, 'solder-mask'), /stroke="#dc2626"/);
	assert.doesNotMatch(buildPanelPreviewSvg(panel, 'disabled'), /<line /);
});

test('creates the outline in the positive PCB quadrant using the R polygon origin', () => {
	const panel: Panel = {
		width: 800,
		height: 800,
		padding: 20,
		boards: [],
		cuts: [],
	};

	assert.deepEqual(getPanelBoardOutlineSource(panel), [
		'R',
		0,
		840,
		840,
		840,
		0,
		0,
	]);
});
