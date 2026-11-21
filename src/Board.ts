import type { Rect } from './geometry/Rect';
import type { Vector2 } from './geometry/Vector2';
import type { Primitive } from './primitives/Primitive';
import { assertTraceIdsUnchanged } from './assertTraceIdsUnchanged';
import { getTraceIds } from './getTraceIds';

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
		const traceIds = await getTraceIds();
		await this.prepareMove(offset, rotated);
		assertTraceIdsUnchanged(traceIds, await getTraceIds(), 'prepareMove');

		await this.movePrimitives();
		assertTraceIdsUnchanged(traceIds, await getTraceIds(), 'move');

		await this.completeMove();
		assertTraceIdsUnchanged(traceIds, await getTraceIds(), 'completeMove');
	}

	async prepareMove(
		offset: Vector2,
		rotated: boolean,
	): Promise<void> {
		this.rect.position.x += offset.x;
		this.rect.position.y += offset.y;
		this.rect.rotated = rotated;
		this.rect.size.x = rotated ? this.initialSize.y : this.initialSize.x;
		this.rect.size.y = rotated ? this.initialSize.x : this.initialSize.y;

		await Promise.all(
			this.primitives.map(primitive => primitive.prepareMove()),
		);
	}

	async movePrimitives(): Promise<void> {
		await Promise.all(this.primitives.map(primitive => primitive.move()));
	}

	async completeMove(): Promise<void> {
		await Promise.all(
			this.primitives.map(primitive => primitive.completeMove()),
		);
	}
}
