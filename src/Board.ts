import { assertTraceIdsUnchanged } from "./assertTraceIdsUnchanged";
import { Rect } from "./geometry/Rect";
import { Vector2 } from "./geometry/Vector2";
import { getTraceIds } from "./getTraceIds";
import { Primitive } from "./primitives/Primitive";
import { Trace } from "./primitives/Trace";

export class Board {
  id = crypto.randomUUID();
  private readonly initialSize: Vector2;

  constructor(
    public rect: Rect,
    public primitives: Primitive[],
    private readonly stagingRect: Rect = rect,
  ) {
    this.initialSize = { ...rect.size };
  }

  get traceCount(): number {
    return this.primitives.filter((primitive) => primitive instanceof Trace)
      .length;
  }

  async move(offset: Vector2, rotated = false): Promise<void> {
    const traceIds = await getTraceIds();
    await this.prepareMove(offset, rotated);
    assertTraceIdsUnchanged(traceIds, await getTraceIds(), "prepareMove");

    await this.movePrimitives();
    assertTraceIdsUnchanged(traceIds, await getTraceIds(), "move");

    await this.completeMove();
    assertTraceIdsUnchanged(traceIds, await getTraceIds(), "completeMove");
  }

  async prepareMove(
    offset: Vector2,
    rotated: boolean,
    firstTraceIndex = 0,
  ): Promise<void> {
    this.rect.position.x += offset.x;
    this.rect.position.y += offset.y;
    this.rect.rotated = rotated;
    this.rect.size.x = rotated ? this.initialSize.y : this.initialSize.x;
    this.rect.size.y = rotated ? this.initialSize.x : this.initialSize.y;

    let traceIndex = firstTraceIndex;
    await Promise.all(
      this.primitives.map((primitive) => {
        if (primitive instanceof Trace) {
          return primitive.prepareMove(traceIndex++, this.stagingRect);
        }
        return primitive.prepareMove();
      }),
    );
  }

  async movePrimitives(): Promise<void> {
    await Promise.all(this.primitives.map((primitive) => primitive.move()));
  }

  async completeMove(): Promise<void> {
    await Promise.all(
      this.primitives.map((primitive) => primitive.completeMove()),
    );
  }
}
