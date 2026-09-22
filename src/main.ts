import { BOARD_OUTLINE_LAYER } from ".";
import { applyBoardPlacement } from "./applyBoardPlacement";
import { packOutlines } from "./boardPacking";
import { getPolylineBoundingRect } from "./getPolylineBoundingRect";
import { BoardPrimitives } from "./move/moveBoardPrimitives";


export async function main(): Promise<void> {
    const polylines = await eda.pcb_PrimitivePolyline.getAll();
    const outlines = polylines.filter(
        (polyline) => polyline.getState_Layer() === BOARD_OUTLINE_LAYER
    );

    if (outlines.length === 0) {
        eda.sys_Dialog.showInformationMessage(
            "No board outlines found on the board outline layer.",
            "Board Combine"
        );
        return;
    }

    const boundingRects = outlines.map(getPolylineBoundingRect);
    const primitives: BoardPrimitives = {
        components: await eda.pcb_PrimitiveComponent.getAll(),
        vias: await eda.pcb_PrimitiveVia.getAll(),
        lines: await eda.pcb_PrimitiveLine.getAll(),
        polylines: polylines.filter((polyline) => polyline.getState_Layer() !== BOARD_OUTLINE_LAYER),
        strings: await eda.pcb_PrimitiveString.getAll(),
        dimensions: await eda.pcb_PrimitiveDimension.getAll(),
        regions: await eda.pcb_PrimitiveRegion.getAll(),
        pours: await eda.pcb_PrimitivePour.getAll(),
        fills: await eda.pcb_PrimitiveFill.getAll(),
    };
    const { origin, result } = packOutlines(boundingRects);

    await Promise.all(
        result.placed.map(async (placement) => {
            const index = Number(placement.id);
            await applyBoardPlacement(
                outlines[index],
                boundingRects[index],
                primitives,
                placement,
                origin
            );
        })
    );

    console.log(`Placed ${result.placed.length} board outline(s).`);
    // eda.sys_Dialog.showInformationMessage(
    // 	eda.sys_I18n.text(
    // 		'EasyEDA extension SDK v',
    // 		undefined,
    // 		undefined,
    // 		extensionConfig.version,
    // 	),
    // 	eda.sys_I18n.text('Board Combine'),
    // );
}
