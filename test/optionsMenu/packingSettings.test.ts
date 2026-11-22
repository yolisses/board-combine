import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	DEFAULT_PACKING_SETTINGS,
	formatPackingSettings,
	parsePackingSettings,
} from '../../src/optionsMenu/packingSettings.js';

test('kerf and padding display in mil and round-trip back to mm', () => {
	const values = formatPackingSettings(DEFAULT_PACKING_SETTINGS, 'mil');
	assert.equal(values.kerfMm, '40');
	assert.equal(values.paddingMm, '20');
	assert.equal(values.maxWidthMm, '100');

	assert.deepEqual(
		parsePackingSettings(values, 'mil'),
		DEFAULT_PACKING_SETTINGS,
	);
});

test('kerf and padding display in inches and round-trip back to mm', () => {
	const values = formatPackingSettings(DEFAULT_PACKING_SETTINGS, 'inch');
	assert.equal(values.kerfMm, String(1.016 / 25.4));
	assert.equal(values.paddingMm, String(0.508 / 25.4));
	assert.deepEqual(
		parsePackingSettings(values, 'inch'),
		DEFAULT_PACKING_SETTINGS,
	);
});
