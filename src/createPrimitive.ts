import { Primitive } from "./Primitive";
import { RawPrimitive } from "./RawPrimitive";
import { UnknownPrimitive } from "./UnknownPrimitive";
import { Via } from "./Via";

export function createPrimitive(rawPrimitive: RawPrimitive): Primitive {
  console.log(rawPrimitive);
  const type = rawPrimitive.getState_PrimitiveType();
  if (type === EPCB_PrimitiveType.VIA) {
    return new Via(rawPrimitive);
  } else {
    return new UnknownPrimitive(rawPrimitive);
  }
}
