import type { Rect } from '../geometry/Rect';
import type { Vector2 } from '../geometry/Vector2';
import { Primitive } from './Primitive.js';

export class Component extends Primitive {
	private readonly relativePosition: Vector2;
	private readonly initialRotation: number;

	constructor(
		public raw: IPCB_PrimitiveComponent,
		boardRect: Rect,
		private readonly removeBoardAffix = false,
	) {
		super(boardRect);
		this.initialRotation = raw.getState_Rotation();

		this.relativePosition = {
			x: raw.getState_X() - boardRect.position.x,
			y: raw.getState_Y() - boardRect.position.y,
		};
	}

	async move(): Promise<void> {
		const position = this.transformBoardPoint({
			x: this.initialBoardPosition.x + this.relativePosition.x,
			y: this.initialBoardPosition.y + this.relativePosition.y,
		});
		const designator = this.getCleanedDesignator();
		await eda.pcb_PrimitiveComponent.modify(this.raw.getState_PrimitiveId(), {
			x: position.x,
			y: position.y,
			rotation: this.getBoardRotation(this.initialRotation),
			...(designator !== undefined ? { designator } : {}),
		});
	}

	getCleanedDesignator(): string | undefined {
		const original = this.removeBoardAffix
			? this.raw.getState_Designator()
			: undefined;
		const cleaned = original?.split('$')[0];
		return cleaned !== original ? cleaned : undefined;
	}
}
