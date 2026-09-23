import type { Primitive } from "./Primitive";
import type { Rect } from "./Rect";

export class Board {
  primitives: Primitive[] = [];

  constructor(public rect: Rect) {}
}
