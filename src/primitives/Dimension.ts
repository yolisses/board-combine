import type { Rect } from '../geometry/Rect';
import { Primitive } from './Primitive.js';

export class Dimension extends Primitive {
	private readonly initialCoordinateSet: TPCB_PrimitiveDimensionCoordinateSet;

	constructor(
		public raw: IPCB_PrimitiveDimension,
		boardRect: Rect,
	) {
		super(boardRect);
		this.initialCoordinateSet = [
			...raw.getState_CoordinateSet(),
		] as TPCB_PrimitiveDimensionCoordinateSet;
	}

	async move(): Promise<void> {
		// Commit dimensions after the rest of the board primitives have moved.
	}

	async completeMove(): Promise<void> {
		const coordinates = [...this.initialCoordinateSet];
		for (let index = 0; index < coordinates.length; index += 2) {
			const point = this.transformBoardPoint({
				x: coordinates[index],
				y: coordinates[index + 1],
			});
			coordinates[index] = point.x;
			coordinates[index + 1] = point.y;
		}
		const moved = await eda.pcb_PrimitiveDimension.modify(this.raw.getState_PrimitiveId(), {
			coordinateSet: coordinates as TPCB_PrimitiveDimensionCoordinateSet,
		});
		if (!moved) {
			throw new Error(`Failed to move dimension ${this.raw.getState_PrimitiveId()}.`);
		}
	}
}
