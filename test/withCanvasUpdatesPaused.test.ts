import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withCanvasUpdatesPaused } from '../src/withCanvasUpdatesPaused.js';

function installEdaMock(
	api: Record<string, unknown>,
) {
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

test('pauses updates and refreshes once around an operation', async () => {
	const calls: string[] = [];
	const restore = installEdaMock({
		getCanvasUpdateCalculationStatus: async () => 'active',
		stopCanvasUpdateCalculation: async () => {
			calls.push('stop');
			return true;
		},
		startCanvasUpdateCalculation: async () => {
			calls.push('start');
			return true;
		},
		triggerCanvasUpdateCalculation: async () => {
			calls.push('trigger');
			return true;
		},
	});

	try {
		const result = await withCanvasUpdatesPaused(async () => {
			calls.push('operation');
			return 42;
		});

		assert.equal(result, 42);
		assert.deepEqual(calls, ['stop', 'operation', 'start', 'trigger']);
	}
	finally {
		restore();
	}
});

test('does not pause when the editor lacks the update API', async () => {
	const restore = installEdaMock({});
	let called = false;

	try {
		const result = await withCanvasUpdatesPaused(() => {
			called = true;
			return 'done';
		});

		assert.equal(result, 'done');
		assert.equal(called, true);
	}
	finally {
		restore();
	}
});

test('preserves an already-disabled canvas update state', async () => {
	const calls: string[] = [];
	const restore = installEdaMock({
		getCanvasUpdateCalculationStatus: async () => 'inactive',
		stopCanvasUpdateCalculation: async () => {
			calls.push('stop');
			return true;
		},
		startCanvasUpdateCalculation: async () => {
			calls.push('start');
			return true;
		},
		triggerCanvasUpdateCalculation: async () => {
			calls.push('trigger');
			return true;
		},
	});

	try {
		await withCanvasUpdatesPaused(() => {
			calls.push('operation');
		});
		assert.deepEqual(calls, ['operation']);
	}
	finally {
		restore();
	}
});

test('resumes updates after an operation fails', async () => {
	const calls: string[] = [];
	const restore = installEdaMock({
		getCanvasUpdateCalculationStatus: async () => 'active',
		stopCanvasUpdateCalculation: async () => {
			calls.push('stop');
			return true;
		},
		startCanvasUpdateCalculation: async () => {
			calls.push('start');
			return true;
		},
		triggerCanvasUpdateCalculation: async () => {
			calls.push('trigger');
			return true;
		},
	});

	try {
		await assert.rejects(
			withCanvasUpdatesPaused(() => {
				calls.push('operation');
				throw new Error('edit failed');
			}),
			/edit failed/,
		);
		assert.deepEqual(calls, ['stop', 'operation', 'start', 'trigger']);
	}
	finally {
		restore();
	}
});
