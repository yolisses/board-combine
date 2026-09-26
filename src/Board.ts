import { Rect } from "./geometry/Rect";
import { Vector2 } from "./geometry/Vector2";
import { Primitive } from "./primitives/Primitive";

export class Board {
  id = crypto.randomUUID();

  constructor(
    public rect: Rect,
    public primitives: Primitive[],
  ) {}

  async move(offset: Vector2): Promise<void> {
    this.rect.position.x += offset.x;
    this.rect.position.y += offset.y;

    await Promise.all(
      this.primitives.map((primitive) => primitive.prepareMove(this.rect)),
    );
    await Promise.all(
      this.primitives.map((primitive) => primitive.move(offset)),
    );
    await Promise.all(
      this.primitives.map((primitive) => primitive.completeMove(offset)),
    );
  }
}
