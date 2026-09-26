import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Component extends Primitive {
  private readonly relativePosition: Vector2;

  constructor(
    public readonly primitiveId: string,
    initialPosition: Vector2,
    private readonly boardRect: Rect,
  ) {
    super();

    this.relativePosition = {
      x: initialPosition.x - boardRect.position.x,
      y: initialPosition.y - boardRect.position.y,
    };
  }

  async move(_offset: Vector2): Promise<void> {
    await eda.pcb_PrimitiveComponent.modify(this.primitiveId, {
      x: this.boardRect.position.x + this.relativePosition.x,
      y: this.boardRect.position.y + this.relativePosition.y,
    });
  }
}
