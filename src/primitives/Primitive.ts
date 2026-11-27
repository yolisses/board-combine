import type { Rect } from '../geometry/Rect';
import type { Vector2 } from '../geometry/Vector2';
import { movePolygonSource } from './movePolygon.js';

/**
 Unfortunately, the extension API doesn't expose a simple `move` method for
moving a board, so for each possible primitive there should be a concrete class
with it's own moving.
 */
export abstract class Primitive {
	protected readonly initialBoardPosition: Vector2;

	constructor(protected readonly boardRect: Rect) {
		this.initialBoardPosition = { ...boardRect.position };
	}

	abstract move(): Promise<void>;

	protected getBoardOffset(): Vector2 {
		return {
			x: this.boardRect.position.x - this.initialBoardPosition.x,
			y: this.boardRect.position.y - this.initialBoardPosition.y,
		};
	}

	protected transformBoardPoint(point: Vector2): Vector2 {
		const relativeX = point.x - this.initialBoardPosition.x;
		const relativeY = point.y - this.initialBoardPosition.y;

		if (this.boardRect.rotated) {
			return {
				x: this.boardRect.position.x + this.boardRect.size.x + relativeY,
				y: this.boardRect.position.y - relativeX,
			};
		}

		return {
			x: this.boardRect.position.x + relativeX,
			y: this.boardRect.position.y + relativeY,
		};
	}

	protected transformBoardEndpoints(
		coordinates: readonly [number, number, number, number],
	): [Vector2, Vector2] {
		const offset = this.getBoardOffset();
		const transformPoint = (x: number, y: number): Vector2 => {
			return this.boardRect.rotated
				? this.transformBoardPoint({ x, y })
				: { x: x + offset.x, y: y + offset.y };
		};

		return [
			transformPoint(coordinates[0], coordinates[1]),
			transformPoint(coordinates[2], coordinates[3]),
		];
	}

	protected movePolygonSource(
		initialSource: TPCB_PolygonSourceArray,
	): IPCB_Polygon {
		return movePolygonSource(
			initialSource,
			this.boardRect.rotated ? { x: 0, y: 0 } : this.getBoardOffset(),
			this.boardRect.rotated
				? point => this.transformBoardPoint(point)
				: undefined,
		);
	}

	protected getBoardRotation(initialRotation = 0): number {
		return (initialRotation + (this.boardRect.rotated ? 270 : 0)) % 360;
	}
}
