import type { Rect } from './geometry/Rect';
import type { Vector2 } from './geometry/Vector2';
import type { Primitive } from './primitives/Primitive';

export class Board {
	private readonly initialSize: Vector2;

	constructor(
		public rect: Rect,
		public primitives: Primitive[],
		public id: string = crypto.randomUUID(),
	) {
		this.initialSize = { ...rect.size };
	}

	async move(offset: Vector2, rotated = false): Promise<void> {
		this.rect.position.x += offset.x;
		this.rect.position.y += offset.y;
		this.rect.rotated = rotated;
		this.rect.size.x = rotated ? this.initialSize.y : this.initialSize.x;
		this.rect.size.y = rotated ? this.initialSize.x : this.initialSize.y;

		for (const primitive of this.primitives) {
			await primitive.move();
		}
	}
}
