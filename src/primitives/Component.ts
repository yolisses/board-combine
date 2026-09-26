import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Component extends Primitive {
  private readonly relativePosition: Vector2;
  private readonly initialRotation: number;

  constructor(
    public readonly primitiveId: string,
    initialPosition: Vector2,
    initialRotation: number,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialRotation = initialRotation;

    this.relativePosition = {
      x: initialPosition.x - boardRect.position.x,
      y: initialPosition.y - boardRect.position.y,
    };
  }

  async move(): Promise<void> {
    const position = this.transformBoardPoint({
      x: this.initialBoardPosition.x + this.relativePosition.x,
      y: this.initialBoardPosition.y + this.relativePosition.y,
    });
    await eda.pcb_PrimitiveComponent.modify(this.primitiveId, {
      x: position.x,
      y: position.y,
      rotation: this.getBoardRotation(this.initialRotation),
    });
  }
}
