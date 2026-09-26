import { Rect } from "../geometry/Rect";
import { Primitive } from "./Primitive";

export class ObjectPrimitive extends Primitive {
  private readonly initialRotation: number;
  private readonly initialPosition: {
    x: number | undefined;
    y: number | undefined;
  };

  constructor(
    public raw: IPCB_PrimitiveObject,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialRotation = raw.getState_Rotation();
    this.initialPosition = {
      x: raw.getState_TopLeftX(),
      y: raw.getState_TopLeftY(),
    };
  }

  async move(): Promise<void> {
    const position = this.transformBoardPoint({
      x: this.initialPosition.x ?? this.initialBoardPosition.x,
      y: this.initialPosition.y ?? this.initialBoardPosition.y,
    });
    await eda.pcb_PrimitiveObject.modify(this.raw.getState_PrimitiveId(), {
      topLeftX: this.initialPosition.x === undefined ? undefined : position.x,
      topLeftY: this.initialPosition.y === undefined ? undefined : position.y,
      rotation: this.getBoardRotation(this.initialRotation),
    });
  }
}
