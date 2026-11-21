import assert from 'node:assert/strict';
import { test } from 'node:test';
import english from '../../locales/en.json' with { type: 'json' };
import manifestEnglish from '../../locales/extensionJson/en.json' with { type: 'json' };
import manifestChinese from '../../locales/extensionJson/zh-Hans.json' with { type: 'json' };
import simplifiedChinese from '../../locales/zh-Hans.json' with { type: 'json' };

test('runtime translations contain the same non-empty message keys', () => {
	assert.deepEqual(
		Object.keys(simplifiedChinese).sort(),
		Object.keys(english).sort(),
	);
	for (const translations of [english, simplifiedChinese]) {
		for (const value of Object.values(translations)) {
			assert.notEqual(value.trim(), '');
			assert.doesNotMatch(value, /\$\{\d+\}/);
		}
	}
});

test('manifest translations contain the same non-empty message keys', () => {
	assert.deepEqual(
		Object.keys(manifestChinese).sort(),
		Object.keys(manifestEnglish).sort(),
	);
	for (const value of Object.values(manifestChinese)) {
		assert.notEqual(value.trim(), '');
	}
});
