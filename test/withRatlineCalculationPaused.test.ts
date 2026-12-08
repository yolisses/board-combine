import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withRatlineCalculationPaused } from '../src/withRatlineCalculationPaused.js';

function installEdaMock(api: Record<string, unknown>) {
	const previousEda = Object.getOwnPropertyDescriptor(globalThis, 'eda');
	Object.defineProperty(globalThis, 'eda', {
		configurable: true,
		value: { pcb_Document: api },
	});

	return () => {
		if (previousEda) {
			Object.defineProperty(globalThis, 'eda', previousEda);
		}
		else {
			Reflect.deleteProperty(globalThis, 'eda');
		}
	};
}

test('pauses and resumes active ratline calculation around an operation', async () => {
	const calls: string[] = [];
	const restore = installEdaMock({
		getCalculatingRatlineStatus: async () => 'active',
		stopCalculatingRatline: async () => {
			calls.push('stop');
			return true;
		},
		startCalculatingRatline: async () => {
			calls.push('start');
			return true;
		},
	});

	try {
		await withRatlineCalculationPaused(() => {
			calls.push('operation');
		});
		assert.deepEqual(calls, ['stop', 'operation', 'start']);
	}
	finally {
		restore();
	}
});

test('resumes ratline calculation when an operation fails', async () => {
	const calls: string[] = [];
	const restore = installEdaMock({
		getCalculatingRatlineStatus: async () => 'active',
		stopCalculatingRatline: async () => {
			calls.push('stop');
			return true;
		},
		startCalculatingRatline: async () => {
			calls.push('start');
			return true;
		},
	});

	try {
		await assert.rejects(
			withRatlineCalculationPaused(() => {
				calls.push('operation');
				throw new Error('edit failed');
			}),
			/edit failed/,
		);
		assert.deepEqual(calls, ['stop', 'operation', 'start']);
	}
	finally {
		restore();
	}
});
