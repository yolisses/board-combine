import assert from 'node:assert/strict';
import { test } from 'node:test';
import { removeInnerBoardOutlines } from '../src/removeInnerBoardOutlines.js';

function installEdaMock(
	outlines: IPCB_PrimitivePolyline[],
	deleteResult: boolean,
) {
	const previousEda = Object.getOwnPropertyDescriptor(globalThis, 'eda');
	const previousLayerId = Object.getOwnPropertyDescriptor(globalThis, 'EPCB_LayerId');
	let deletedOutlineIds: string[] | undefined;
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
				delete: async (ids: string[]) => {
					deleteCalls++;
					deletedOutlineIds = ids;
					return deleteResult;
				},
			},
		},
	});

	return {
		get deletedOutlineIds() {
			return deletedOutlineIds;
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
		{
			getState_Layer: () => 1,
			getState_PrimitiveId: () => 'outline-1',
		} as IPCB_PrimitivePolyline,
		{
			getState_Layer: () => 1,
			getState_PrimitiveId: () => 'outline-2',
		} as IPCB_PrimitivePolyline,
	];
	const mock = installEdaMock(outlines, true);

	try {
		await removeInnerBoardOutlines();
		assert.deepEqual(mock.deletedOutlineIds, ['outline-1', 'outline-2']);
		assert.equal(mock.deleteCalls, 1);
	}
	finally {
		mock.restore();
	}
});

test('throws when batch deletion of board outlines fails', async () => {
	const outlines = [
		{
			getState_Layer: () => 1,
			getState_PrimitiveId: () => 'outline-1',
		} as IPCB_PrimitivePolyline,
	];
	const mock = installEdaMock(outlines, false);

	try {
		await assert.rejects(removeInnerBoardOutlines(), /Failed to delete 1 board outlines/);
	}
	finally {
		mock.restore();
	}
});
