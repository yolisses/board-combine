import type { Rect } from '../geometry/Rect';
import { Primitive } from './Primitive.js';

export class Line extends Primitive {
	private readonly initialCoordinates: [number, number, number, number];

	constructor(
		public raw: IPCB_PrimitiveLine,
		boardRect: Rect,
	) {
		super(boardRect);
		this.initialCoordinates = [
			raw.getState_StartX(),
			raw.getState_StartY(),
			raw.getState_EndX(),
			raw.getState_EndY(),
		];
	}

	async move(): Promise<void> {
		const [start, end] = this.transformBoardEndpoints(this.initialCoordinates);
		await eda.pcb_PrimitiveLine.modify(this.raw.getState_PrimitiveId(), {
			startX: start.x,
			startY: start.y,
			endX: end.x,
			endY: end.y,
		});
	}
}
