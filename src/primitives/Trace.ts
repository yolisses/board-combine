import type { Rect } from '../geometry/Rect';
import type { Vector2 } from '../geometry/Vector2';
import { Primitive } from './Primitive.js';

export abstract class Trace extends Primitive {
	constructor(boardRect: Rect) {
		super(boardRect);
	}

	protected abstract moveDirect(
		offset: Vector2,
		toBoardPosition?: boolean,
	): Promise<void>;

	async move(): Promise<void> {
		await this.moveDirect(this.getBoardOffset(), this.boardRect.rotated);
	}
}
