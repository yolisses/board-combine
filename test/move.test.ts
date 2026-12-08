import type { Rect } from '../src/geometry/Rect.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Board } from '../src/Board.js';
import { removeBoardFromDesignators } from '../src/designators/removeBoardFromDesignators.js';
import { Component } from '../src/primitives/Component.js';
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

test('removes a moved component affix in the same modify call', async () => {
	let modifiedProperties:
		| { x?: number; y?: number; rotation?: number; designator?: string }
		| undefined;
	const previousEda = Object.getOwnPropertyDescriptor(globalThis, 'eda');
	Object.defineProperty(globalThis, 'eda', {
		configurable: true,
		value: {
			pcb_PrimitiveComponent: {
				modify: async (
					_id: string,
					properties: {
						x?: number;
						y?: number;
						rotation?: number;
						designator?: string;
					},
				) => {
					modifiedProperties = properties;
					return {} as IPCB_PrimitiveComponent;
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
		const component = new Component(
			{
				getState_X: () => 15,
				getState_Y: () => 25,
				getState_Rotation: () => 0,
				getState_Designator: () => 'C1$CBB?',
				getState_PrimitiveId: () => 'component-1',
			} as IPCB_PrimitiveComponent,
			boardRect,
			true,
		);
		boardRect.position = { x: 50, y: 70 };

		await component.move();

		assert.deepEqual(modifiedProperties, {
			x: 55,
			y: 75,
			rotation: 0,
			designator: 'C1',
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

test('does not modify moved components again when removing remaining affixes', async () => {
	const modifiedIds: string[] = [];
	const previousEda = Object.getOwnPropertyDescriptor(globalThis, 'eda');
	Object.defineProperty(globalThis, 'eda', {
		configurable: true,
		value: {
			pcb_PrimitiveComponent: {
				getAll: async () => [
					{
						getState_PrimitiveType: () => 'Component',
						getState_PrimitiveId: () => 'moved-component',
						getState_Designator: () => 'C1$CBB?',
					},
					{
						getState_PrimitiveType: () => 'Component',
						getState_PrimitiveId: () => 'other-component',
						getState_Designator: () => 'R1$CBB?',
					},
				],
				modify: async (id: string) => {
					modifiedIds.push(id);
					return {} as IPCB_PrimitiveComponent;
				},
			},
		},
	});

	try {
		await removeBoardFromDesignators(new Set(['moved-component']));
		assert.deepEqual(modifiedIds, ['other-component']);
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
