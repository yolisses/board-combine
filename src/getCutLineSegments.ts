import type { CutLine } from './pack/panelizer';

const CUT_LINE_GAP = 12;

export function getCutLineSegments(
	cut: CutLine,
	previousCuts: readonly CutLine[],
	gap = CUT_LINE_GAP,
): CutLine[] {
	const vertical = cut.x1 === cut.x2;
	const start = vertical ? Math.min(cut.y1, cut.y2) : Math.min(cut.x1, cut.x2);
	const end = vertical ? Math.max(cut.y1, cut.y2) : Math.max(cut.x1, cut.x2);
	const gaps = previousCuts
		.map((previousCut) => {
			const previousIsVertical = previousCut.x1 === previousCut.x2;
			if (vertical === previousIsVertical) {
				return undefined;
			}
			const coordinate = vertical ? previousCut.y1 : previousCut.x1;
			const crossCoordinate = vertical ? cut.x1 : cut.y1;
			const previousStart = previousIsVertical
				? Math.min(previousCut.y1, previousCut.y2)
				: Math.min(previousCut.x1, previousCut.x2);
			const previousEnd = previousIsVertical
				? Math.max(previousCut.y1, previousCut.y2)
				: Math.max(previousCut.x1, previousCut.x2);
			if (
				coordinate < start
				|| coordinate > end
				|| crossCoordinate < previousStart
				|| crossCoordinate > previousEnd
			) {
				return undefined;
			}
			return [
				Math.max(start, coordinate - gap / 2),
				Math.min(end, coordinate + gap / 2),
			] as const;
		})
		.filter((range): range is readonly [number, number] => range !== undefined)
		.sort((a, b) => a[0] - b[0]);

	const mergedGaps: Array<[number, number]> = [];
	for (const [gapStart, gapEnd] of gaps) {
		const previousGap = mergedGaps.at(-1);
		if (previousGap && gapStart <= previousGap[1]) {
			previousGap[1] = Math.max(previousGap[1], gapEnd);
		}
		else {
			mergedGaps.push([gapStart, gapEnd]);
		}
	}

	const ranges: Array<[number, number]> = [];
	let cursor = start;
	for (const [gapStart, gapEnd] of mergedGaps) {
		if (gapStart > cursor) {
			ranges.push([cursor, gapStart]);
		}
		cursor = Math.max(cursor, gapEnd);
	}
	if (cursor < end) {
		ranges.push([cursor, end]);
	}

	return ranges.map(([segmentStart, segmentEnd]) => {
		if (vertical) {
			return cut.y1 <= cut.y2
				? { x1: cut.x1, y1: segmentStart, x2: cut.x2, y2: segmentEnd }
				: { x1: cut.x1, y1: segmentEnd, x2: cut.x2, y2: segmentStart };
		}
		return cut.x1 <= cut.x2
			? { x1: segmentStart, y1: cut.y1, x2: segmentEnd, y2: cut.y2 }
			: { x1: segmentEnd, y1: cut.y1, x2: segmentStart, y2: cut.y2 };
	});
}

export function connectCutLineSegments(
	cut: CutLine,
	allCuts: readonly CutLine[],
	maxExtension: number,
): CutLine {
	const vertical = cut.x1 === cut.x2;
	let start = vertical ? Math.min(cut.y1, cut.y2) : Math.min(cut.x1, cut.x2);
	let end = vertical ? Math.max(cut.y1, cut.y2) : Math.max(cut.x1, cut.x2);

	for (const otherCut of allCuts) {
		if (otherCut === cut || (otherCut.x1 === otherCut.x2) === vertical) {
			continue;
		}
		const coordinate = vertical ? otherCut.y1 : otherCut.x1;
		const crossCoordinate = vertical ? cut.x1 : cut.y1;
		const otherStart = otherCut.x1 === otherCut.x2
			? Math.min(otherCut.y1, otherCut.y2)
			: Math.min(otherCut.x1, otherCut.x2);
		const otherEnd = otherCut.x1 === otherCut.x2
			? Math.max(otherCut.y1, otherCut.y2)
			: Math.max(otherCut.x1, otherCut.x2);
		if (crossCoordinate < otherStart || crossCoordinate > otherEnd) {
			continue;
		}

		if (coordinate < start && start - coordinate <= maxExtension) {
			start = coordinate;
		}
		else if (coordinate > end && coordinate - end <= maxExtension) {
			end = coordinate;
		}
	}

	if (vertical) {
		return cut.y1 <= cut.y2
			? { x1: cut.x1, y1: start, x2: cut.x2, y2: end }
			: { x1: cut.x1, y1: end, x2: cut.x2, y2: start };
	}
	return cut.x1 <= cut.x2
		? { x1: start, y1: cut.y1, x2: end, y2: cut.y2 }
		: { x1: end, y1: cut.y1, x2: start, y2: cut.y2 };
}
