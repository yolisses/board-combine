import type { Rect } from '../geometry/Rect';
import type { Primitive } from '../primitives/Primitive';
import type { RawPrimitive } from '../primitives/RawPrimitive';
import { createPrimitive } from './createPrimitive';

type Region = [number, number, number, number];

export interface PrimitiveWithBounds {
	rawPrimitive: RawPrimitive;
	bounds: { minX: number; minY: number; maxX: number; maxY: number } | undefined;
}

export async function getBoardPrimitives(): Promise<RawPrimitive[]> {
	return (
		await Promise.all([
			eda.pcb_PrimitiveArc.getAll(),
			// eda.pcb_PrimitiveAttribute.getAll(),
			eda.pcb_PrimitiveComponent.getAll(),
			eda.pcb_PrimitiveDimension.getAll(),
			eda.pcb_PrimitiveFill.getAll(),
			eda.pcb_PrimitiveImage.getAll(),
			eda.pcb_PrimitiveLine.getAll(),
			eda.pcb_PrimitiveObject.getAll(),
			// eda.pcb_PrimitivePad.getAll(),
			eda.pcb_PrimitivePolyline.getAll(),
			eda.pcb_PrimitivePour.getAll(),
			eda.pcb_PrimitiveRegion.getAll(),
			eda.pcb_PrimitiveString.getAll(),
			eda.pcb_PrimitiveVia.getAll(),
		])
	).flat();
}

export async function getBoardPrimitivesWithBounds(): Promise<PrimitiveWithBounds[]> {
	const rawPrimitives = await getBoardPrimitives();
	return Promise.all(
		rawPrimitives.map(async rawPrimitive => ({
			rawPrimitive,
			bounds: await eda.pcb_Primitive.getPrimitivesBBox([rawPrimitive]),
		})),
	);
}

export function createBoardPrimitives(
	rect: Rect,
	primitivesWithBounds: PrimitiveWithBounds[],
	removeBoardAffixes = false,
): Primitive[] {
	const { position, size } = rect;

	const region: Region = [
		Math.min(position.x, position.x + size.x),
		Math.max(position.x, position.x + size.x),
		Math.max(position.y, position.y - size.y),
		Math.min(position.y, position.y - size.y),
	];

	const primitivesInRegion = primitivesWithBounds.filter(({ bounds }) => {
		if (!bounds) {
			return false;
		}

		return (
			bounds.maxX >= region[0]
			&& bounds.minX <= region[1]
			&& bounds.maxY >= region[3]
			&& bounds.minY <= region[2]
		);
	});

	return primitivesInRegion.map(({ rawPrimitive }) =>
		createPrimitive(rawPrimitive, rect, removeBoardAffixes),
	);
}
