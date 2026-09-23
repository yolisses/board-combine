import type { Primitive } from "./Primitive";
import type { Rect } from "./Rect";

export class Board {
  constructor(
    public rect: Rect,
    public primitives: Primitive[],
  ) {}
}
