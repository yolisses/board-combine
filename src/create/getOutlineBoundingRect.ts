import type { Rect } from '../geometry/Rect';
import { getPolygonBoundingRect } from './getPolygonBoundingRect';

export function getOutlineBoundingRect(outline: IPCB_PrimitivePolyline): Rect {
	const polygon = outline.getState_Polygon();
	const source = polygon.getSource();
	return getPolygonBoundingRect(source);
}
