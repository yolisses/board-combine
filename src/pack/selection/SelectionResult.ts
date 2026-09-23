import { Rect } from "../../geometry/Rect";
import { Item } from "../Item";

// It would be called just "Selection", but the name is already in use by the
// JavaScript.
export type SelectionResult = {
  item: Item;
  emptyRect: Rect;
};
