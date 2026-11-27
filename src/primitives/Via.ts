import type { Rect } from '../geometry/Rect';
import type { Vector2 } from '../geometry/Vector2';
import { Primitive } from './Primitive.js';

export class Via extends Primitive {
	private readonly initialPosition: Vector2;

	constructor(
		public raw: IPCB_PrimitiveVia,
		boardRect: Rect,
	) {
		super(boardRect);
		this.initialPosition = { x: raw.getState_X(), y: raw.getState_Y() };
	}

	async move(): Promise<void> {
		const offset = this.getBoardOffset();
		const position = this.boardRect.rotated
			? this.transformBoardPoint(this.initialPosition)
			: {
					x: this.initialPosition.x + offset.x,
					y: this.initialPosition.y + offset.y,
				};
		await eda.pcb_PrimitiveVia.modify(this.raw.getState_PrimitiveId(), {
			x: position.x,
			y: position.y,
		});
	}
}
