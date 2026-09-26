import { Rect } from "./geometry/Rect";
import { Vector2 } from "./geometry/Vector2";
import { Primitive } from "./primitives/Primitive";

export class Board {
  id = crypto.randomUUID();
  private readonly initialSize: Vector2;

  constructor(
    public rect: Rect,
    public primitives: Primitive[],
  ) {
    this.initialSize = { ...rect.size };
  }

  async move(offset: Vector2, rotated = false): Promise<void> {
    this.rect.position.x += offset.x;
    this.rect.position.y += offset.y;
    this.rect.rotated = rotated;
    this.rect.size.x = rotated ? this.initialSize.y : this.initialSize.x;
    this.rect.size.y = rotated ? this.initialSize.x : this.initialSize.y;

    await Promise.all(
      this.primitives.map((primitive) => primitive.prepareMove()),
    );
    await Promise.all(this.primitives.map((primitive) => primitive.move()));
    await Promise.all(
      this.primitives.map((primitive) => primitive.completeMove()),
    );
  }
}
