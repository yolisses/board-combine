import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Item } from "./Item";
import { PackedOutput } from "./packedOutput";
import { SelectionStrategy } from "./selection/SelectionStrategy";
import { SortStrategy } from "./sorting/SortStrategy";

type Params = {
  items: Item[];
  totalSize: Vector2;
  sortStrategy: SortStrategy;
  selectionStrategy: SelectionStrategy;
};

export function pack({
  items: itemsInitially,
  selectionStrategy,
  sortStrategy,
  totalSize,
}: Params): PackedOutput[] {
  const initialEmptyRect: Rect = new Rect({ x: 0, y: 0 }, totalSize);
  const emptyRects: Rect[] = [initialEmptyRect];

  // It creates a copy of the array
  let items = sortStrategy.sort(itemsInitially);

  while (items.length > 0) {
    const selection = selectionStrategy.select(items, emptyRects);

    items = items.filter((item) => item !== selection.item);
  }
}
