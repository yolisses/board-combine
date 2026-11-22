import type { Rect } from '../geometry/Rect';

interface BoardComponentLabel {
	x: number;
	y: number;
	reuseBlock?: string;
}

export function getBoardReuseBlockLabel(
	rect: Rect,
	components: BoardComponentLabel[],
): string | undefined {
	const { x: left, y: top } = rect.position;
	const right = left + rect.size.x;
	const bottom = top - rect.size.y;
	const component = components.find(({ x, y, reuseBlock }) =>
		Boolean(reuseBlock?.trim())
		&& x >= left
		&& x <= right
		&& y >= bottom
		&& y <= top,
	);
	return component?.reuseBlock?.trim() ? component.reuseBlock : undefined;
}
