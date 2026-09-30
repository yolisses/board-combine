import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Component extends Primitive {
  private readonly relativePosition: Vector2;
  private readonly initialRotation: number;

  constructor(
    public raw: IPCB_PrimitiveComponent,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialRotation = raw.getState_Rotation();

    this.relativePosition = {
      x: raw.getState_X() - boardRect.position.x,
      y: raw.getState_Y() - boardRect.position.y,
    };
  }

  async move(): Promise<void> {
    const position = this.transformBoardPoint({
      x: this.initialBoardPosition.x + this.relativePosition.x,
      y: this.initialBoardPosition.y + this.relativePosition.y,
    });
    await eda.pcb_PrimitiveComponent.modify(this.raw.getState_PrimitiveId(), {
      x: position.x,
      y: position.y,
      rotation: this.getBoardRotation(this.initialRotation),
    });
  }
}
