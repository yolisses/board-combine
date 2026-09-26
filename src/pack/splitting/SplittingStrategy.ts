import { Rect } from "../../geometry/Rect";
import { Item } from "../Item";

export abstract class SplittingStrategy {
  abstract split(item: Item, rect: Rect);
}
