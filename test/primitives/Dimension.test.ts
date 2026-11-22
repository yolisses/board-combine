import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Dimension } from '../../src/primitives/Dimension.js';

test('moves dimension coordinates during the board completion phase', async () => {
	let modifiedCoordinates: TPCB_PrimitiveDimensionCoordinateSet | undefined;
	const previousEda = Object.getOwnPropertyDescriptor(globalThis, 'eda');
	Object.defineProperty(globalThis, 'eda', {
		configurable: true,
		value: {
			pcb_PrimitiveDimension: {
				modify: async (
					_id: string,
					properties: { coordinateSet?: TPCB_PrimitiveDimensionCoordinateSet },
				) => {
					modifiedCoordinates = properties.coordinateSet;
					return {} as IPCB_PrimitiveDimension;
				},
			},
		},
	});

	try {
		const boardRect = {
			position: { x: 10, y: 20 },
			size: { x: 100, y: 80 },
			rotated: false,
		};
		const dimension = new Dimension(
			{
				getState_CoordinateSet: () => [15, 25, 30, 40, 45, 55],
				getState_PrimitiveId: () => 'dimension-1',
			} as IPCB_PrimitiveDimension,
			boardRect,
		);
		boardRect.position = { x: 50, y: 70 };

		await dimension.move();
		assert.equal(modifiedCoordinates, undefined);
		await dimension.completeMove();

		assert.deepEqual(modifiedCoordinates, [55, 75, 70, 90, 85, 105]);
	}
	finally {
		if (previousEda) {
			Object.defineProperty(globalThis, 'eda', previousEda);
		}
		else {
			Reflect.deleteProperty(globalThis, 'eda');
		}
	}
});
