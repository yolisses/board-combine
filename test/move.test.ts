import type { Rect } from '../src/geometry/Rect.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Board } from '../src/Board.js';
import { Line } from '../src/primitives/Line.js';
import { Primitive } from '../src/primitives/Primitive.js';

test('moves board primitives concurrently', async () => {
	const calls: string[] = [];
	class TestPrimitive extends Primitive {
		constructor(rect: Rect, private readonly name: string) {
			super(rect);
		}

		async move(): Promise<void> {
			calls.push(`start ${this.name}`);
			await Promise.resolve();
			calls.push(`end ${this.name}`);
		}
	}

	const rect: Rect = {
		position: { x: 0, y: 0 },
		size: { x: 100, y: 80 },
		rotated: false,
	};
	const board = new Board(
		rect,
		[
			new TestPrimitive(rect, 'first'),
			new TestPrimitive(rect, 'second'),
		],
	);

	await board.move({ x: 10, y: 20 });

	assert.deepEqual(calls, [
		'start first',
		'start second',
		'end first',
		'end second',
	]);
});

test('moves traces during the regular primitive move', async () => {
	let modifiedCoordinates:
		| { startX?: number; startY?: number; endX?: number; endY?: number }
		| undefined;
	const previousEda = Object.getOwnPropertyDescriptor(globalThis, 'eda');
	Object.defineProperty(globalThis, 'eda', {
		configurable: true,
		value: {
			pcb_PrimitiveLine: {
				modify: async (
					_id: string,
					properties: {
						startX?: number;
						startY?: number;
						endX?: number;
						endY?: number;
					},
				) => {
					modifiedCoordinates = properties;
					return {} as IPCB_PrimitiveLine;
				},
			},
		},
	});

	try {
		const boardRect: Rect = {
			position: { x: 10, y: 20 },
			size: { x: 100, y: 80 },
			rotated: false,
		};
		const line = new Line(
			{
				getState_StartX: () => 15,
				getState_StartY: () => 25,
				getState_EndX: () => 30,
				getState_EndY: () => 40,
				getState_PrimitiveId: () => 'line-1',
			} as IPCB_PrimitiveLine,
			boardRect,
		);
		boardRect.position = { x: 50, y: 70 };

		await line.move();

		assert.deepEqual(modifiedCoordinates, {
			startX: 55,
			startY: 75,
			endX: 70,
			endY: 90,
		});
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
