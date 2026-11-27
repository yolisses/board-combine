import assert from 'node:assert/strict';
import { test } from 'node:test';
import { removeInnerBoardOutlines } from '../src/removeInnerBoardOutlines.js';

function installEdaMock(
	outlines: IPCB_PrimitivePolyline[],
	deleteResult: boolean,
) {
	const previousEda = Object.getOwnPropertyDescriptor(globalThis, 'eda');
	const previousLayerId = Object.getOwnPropertyDescriptor(globalThis, 'EPCB_LayerId');
	let deletedOutlines: IPCB_PrimitivePolyline[] | undefined;
	let deleteCalls = 0;

	Object.defineProperty(globalThis, 'EPCB_LayerId', {
		configurable: true,
		value: { BOARD_OUTLINE: 1 },
	});
	Object.defineProperty(globalThis, 'eda', {
		configurable: true,
		value: {
			pcb_PrimitivePolyline: {
				getAll: async () => outlines,
				delete: async (items: IPCB_PrimitivePolyline[]) => {
					deleteCalls++;
					deletedOutlines = items;
					return deleteResult;
				},
			},
		},
	});

	return {
		get deletedOutlines() {
			return deletedOutlines;
		},
		get deleteCalls() {
			return deleteCalls;
		},
		restore() {
			if (previousEda) {
				Object.defineProperty(globalThis, 'eda', previousEda);
			}
			else {
				Reflect.deleteProperty(globalThis, 'eda');
			}
			if (previousLayerId) {
				Object.defineProperty(globalThis, 'EPCB_LayerId', previousLayerId);
			}
			else {
				Reflect.deleteProperty(globalThis, 'EPCB_LayerId');
			}
		},
	};
}

test('deletes all board outlines in one batch', async () => {
	const outlines = [
		{ getState_Layer: () => 1 } as IPCB_PrimitivePolyline,
		{ getState_Layer: () => 1 } as IPCB_PrimitivePolyline,
	];
	const mock = installEdaMock(outlines, true);

	try {
		await removeInnerBoardOutlines();
		assert.deepEqual(mock.deletedOutlines, outlines);
		assert.equal(mock.deleteCalls, 1);
	}
	finally {
		mock.restore();
	}
});

test('throws when batch deletion of board outlines fails', async () => {
	const outlines = [{ getState_Layer: () => 1 } as IPCB_PrimitivePolyline];
	const mock = installEdaMock(outlines, false);

	try {
		await assert.rejects(removeInnerBoardOutlines(), /Failed to delete 1 board outlines/);
	}
	finally {
		mock.restore();
	}
});
