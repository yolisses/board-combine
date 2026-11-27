import type { Rect } from '../geometry/Rect';
import { Primitive } from './Primitive';

export class Polyline extends Primitive {
	private readonly initialPolygonSource: TPCB_PolygonSourceArray;

	constructor(
		public raw: IPCB_PrimitivePolyline,
		boardRect: Rect,
	) {
		super(boardRect);
		this.initialPolygonSource = [...raw.getState_Polygon().getSource()];
	}

	async move(): Promise<void> {
		await eda.pcb_PrimitivePolyline.modify(this.raw.getState_PrimitiveId(), {
			polygon: this.movePolygonSource(this.initialPolygonSource),
		});
	}
}
