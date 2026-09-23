import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Item } from "./Item";
import { PackedOutput } from "./packedOutput";
import { SortStrategy } from "./sort/SortStrategy";

type Params = {
  items: Item[];
  totalSize: Vector2;
  sortStrategy: SortStrategy;
};

export function pack({
  items,
  totalSize,
  sortStrategy,
}: Params): PackedOutput[] {
  const initialEmptyRect: Rect = new Rect({ x: 0, y: 0 }, totalSize);
  const emptyRects: Rect[] = [initialEmptyRect];

  items = sortStrategy.sort(items);
}
