import type { Primitive } from "./Primitive";
import type { Rect } from "./Rect";
import { Vector2 } from "./Vector2";

export class Board {
  constructor(
    public rect: Rect,
    public primitives: Primitive[],
  ) {}

  async move(offset: Vector2): Promise<void> {
    this.rect.position.x += offset.x;
    this.rect.position.y += offset.y;

    await Promise.all(
      this.primitives.map((primitive) => {
        return primitive.move(offset);
      }),
    );
  }
}
