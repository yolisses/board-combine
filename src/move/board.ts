import { Rect } from "../Rect";
import { isInside } from "./isInside";
import { isInsideCoordinates } from "./isInsideCoordinates";
import { isInsidePolygon } from "./isInsidePolygon";
import { translatePolygon } from "./translatePolygon";

export interface BoardPrimitives {
    components: IPCB_PrimitiveComponent[];
    dimensions: IPCB_PrimitiveDimension[];
    fills: IPCB_PrimitiveFill[];
    lines: IPCB_PrimitiveLine[];
    polylines: IPCB_PrimitivePolyline[];
    pours: IPCB_PrimitivePour[];
    regions: IPCB_PrimitiveRegion[];
    strings: IPCB_PrimitiveString[];
    vias: IPCB_PrimitiveVia[];
}

interface MoveContext {
    source: Rect;
    targetX: number;
    targetY: number;
    rotated: boolean;
}

interface BoardPartVisitor {
    visitComponent(part: ComponentPart): Promise<void>;
    visitDimension(part: DimensionPart): Promise<void>;
    visitFill(part: FillPart): Promise<void>;
    visitLine(part: LinePart): Promise<void>;
    visitPolyline(part: PolylinePart): Promise<void>;
    visitPour(part: PourPart): Promise<void>;
    visitRegion(part: RegionPart): Promise<void>;
    visitString(part: StringPart): Promise<void>;
    visitVia(part: ViaPart): Promise<void>;
}

abstract class BoardPart {
    abstract isInside(source: Rect): boolean;
    abstract accept(visitor: BoardPartVisitor): Promise<void>;
}

abstract class PointPart extends BoardPart {
    constructor(
        protected readonly x: number,
        protected readonly y: number,
    ) {
        super();
    }

    isInside(source: Rect): boolean {
        return isInside(source, this.x, this.y);
    }

    protected movePoint(
        context: MoveContext,
        primitive: IPCB_PrimitiveComponent | IPCB_PrimitiveVia,
        rotation: number,
    ): void {
        const relativeX = this.x - context.source.position.x;
        const relativeY = this.y - context.source.position.y;
        if (context.rotated && "setState_Rotation" in primitive) {
            primitive.setState_X(context.targetX + context.source.size.y - relativeY);
            primitive.setState_Y(context.targetY + relativeX);
            primitive.setState_Rotation(rotation + 90);
            return;
        }
        primitive.setState_X(context.targetX + relativeX);
        primitive.setState_Y(context.targetY + relativeY);
    }

}

export class ComponentPart extends PointPart {
    private readonly rotation: number;

    constructor(private readonly primitive: IPCB_PrimitiveComponent) {
        super(primitive.getState_X(), primitive.getState_Y());
        this.rotation = primitive.getState_Rotation();
    }

    accept(visitor: BoardPartVisitor): Promise<void> {
        return visitor.visitComponent(this);
    }

    async move(context: MoveContext): Promise<void> {
        const primitive = this.primitive.toAsync();
        this.movePoint(context, primitive, this.rotation);
        await primitive.done();
    }
}

export class ViaPart extends PointPart {
    constructor(private readonly primitive: IPCB_PrimitiveVia) {
        super(primitive.getState_X(), primitive.getState_Y());
    }

    accept(visitor: BoardPartVisitor): Promise<void> {
        return visitor.visitVia(this);
    }

    async move(context: MoveContext): Promise<void> {
        const primitive = this.primitive.toAsync();
        this.movePoint(context, primitive, 0);
        await primitive.done();
    }
}

export class LinePart extends BoardPart {
    private readonly startX: number;
    private readonly startY: number;
    private readonly endX: number;
    private readonly endY: number;

    constructor(private readonly primitive: IPCB_PrimitiveLine) {
        super();
        this.startX = primitive.getState_StartX();
        this.startY = primitive.getState_StartY();
        this.endX = primitive.getState_EndX();
        this.endY = primitive.getState_EndY();
    }

    isInside(source: Rect): boolean {
        return isInside(source, this.startX, this.startY);
    }

    accept(visitor: BoardPartVisitor): Promise<void> {
        return visitor.visitLine(this);
    }

    async move(context: MoveContext): Promise<void> {
        const primitive = this.primitive.toAsync();
        primitive.setState_StartX(this.startX + context.targetX - context.source.position.x);
        primitive.setState_StartY(this.startY + context.targetY - context.source.position.y);
        primitive.setState_EndX(this.endX + context.targetX - context.source.position.x);
        primitive.setState_EndY(this.endY + context.targetY - context.source.position.y);
        await primitive.done();
    }
}

abstract class PolygonPart<T> extends BoardPart {
    protected readonly source: TPCB_PolygonSourceArray;

    constructor(protected readonly primitive: T, polygon: IPCB_Polygon) {
        super();
        this.source = [...polygon.getSource()];
    }

    isInside(source: Rect): boolean {
        return isInsidePolygon(source, this.source);
    }

    protected translatedPolygon(context: MoveContext): IPCB_Polygon {
        return translatePolygon(
            this.source,
            context.targetX - context.source.position.x,
            context.targetY - context.source.position.y,
        );
    }
}

export class PolylinePart extends PolygonPart<IPCB_PrimitivePolyline> {
    constructor(primitive: IPCB_PrimitivePolyline) {
        super(primitive, primitive.getState_Polygon());
    }

    accept(visitor: BoardPartVisitor): Promise<void> {
        return visitor.visitPolyline(this);
    }

    async move(context: MoveContext): Promise<void> {
        const primitive = this.primitive.toAsync();
        primitive.setState_Polygon(this.translatedPolygon(context));
        await primitive.done();
    }
}

export class RegionPart extends PolygonPart<IPCB_PrimitiveRegion> {
    constructor(primitive: IPCB_PrimitiveRegion) {
        super(primitive, primitive.getState_ComplexPolygon());
    }

    accept(visitor: BoardPartVisitor): Promise<void> {
        return visitor.visitRegion(this);
    }

    async move(context: MoveContext): Promise<void> {
        const primitive = this.primitive.toAsync();
        primitive.setState_ComplexPolygon(this.translatedPolygon(context));
        await primitive.done();
    }
}

abstract class FilledPolygonPart extends PolygonPart<IPCB_PrimitivePour | IPCB_PrimitiveFill> {
    async move(context: MoveContext): Promise<void> {
        const primitive = this.primitive.toAsync();
        primitive.setState_ComplexPolygon(this.translatedPolygon(context));
        await primitive.done();
    }
}

export class PourPart extends FilledPolygonPart {
    constructor(primitive: IPCB_PrimitivePour) {
        super(primitive, primitive.getState_ComplexPolygon());
    }

    accept(visitor: BoardPartVisitor): Promise<void> {
        return visitor.visitPour(this);
    }
}

export class FillPart extends FilledPolygonPart {
    constructor(primitive: IPCB_PrimitiveFill) {
        super(primitive, primitive.getState_ComplexPolygon());
    }

    accept(visitor: BoardPartVisitor): Promise<void> {
        return visitor.visitFill(this);
    }
}

export class StringPart extends PointPart {
    constructor(private readonly primitive: IPCB_PrimitiveString) {
        super(primitive.getState_X(), primitive.getState_Y());
    }

    accept(visitor: BoardPartVisitor): Promise<void> {
        return visitor.visitString(this);
    }

    async move(context: MoveContext): Promise<void> {
        const primitive = this.primitive.toAsync();
        primitive.setState_X(this.x + context.targetX - context.source.position.x);
        primitive.setState_Y(this.y + context.targetY - context.source.position.y);
        await primitive.done();
    }
}

export class DimensionPart extends BoardPart {
    private readonly coordinates: TPCB_PrimitiveDimensionCoordinateSet;

    constructor(private readonly primitive: IPCB_PrimitiveDimension) {
        super();
        this.coordinates = [...primitive.getState_CoordinateSet()] as TPCB_PrimitiveDimensionCoordinateSet;
    }

    isInside(source: Rect): boolean {
        return isInsideCoordinates(source, this.coordinates);
    }

    accept(visitor: BoardPartVisitor): Promise<void> {
        return visitor.visitDimension(this);
    }

    async move(context: MoveContext): Promise<void> {
        const offsetX = context.targetX - context.source.position.x;
        const offsetY = context.targetY - context.source.position.y;
        const primitive = this.primitive.toAsync();
        const coordinates = this.coordinates.map(
            (coordinate, index) => coordinate + (index % 2 === 0 ? offsetX : offsetY),
        ) as TPCB_PrimitiveDimensionCoordinateSet;
        primitive.setState_CoordinateSet(coordinates);
        await primitive.done();
    }
}

class MoveVisitor implements BoardPartVisitor {
    constructor(private readonly context: MoveContext) { }

    visitComponent(part: ComponentPart): Promise<void> { return part.move(this.context); }
    visitDimension(part: DimensionPart): Promise<void> { return part.move(this.context); }
    visitFill(part: FillPart): Promise<void> { return part.move(this.context); }
    visitLine(part: LinePart): Promise<void> { return part.move(this.context); }
    visitPolyline(part: PolylinePart): Promise<void> { return part.move(this.context); }
    visitPour(part: PourPart): Promise<void> { return part.move(this.context); }
    visitRegion(part: RegionPart): Promise<void> { return part.move(this.context); }
    visitString(part: StringPart): Promise<void> { return part.move(this.context); }
    visitVia(part: ViaPart): Promise<void> { return part.move(this.context); }
}

export class Board {
    private constructor(
        private readonly source: Rect,
        private readonly outline: IPCB_PrimitivePolyline,
        private readonly parts: BoardPart[],
    ) { }

    static fromPrimitives(
        source: Rect,
        outline: IPCB_PrimitivePolyline,
        primitives: BoardPrimitives,
    ): Board {
        const parts: BoardPart[] = [
            ...primitives.components.map((primitive) => new ComponentPart(primitive)),
            ...primitives.vias.map((primitive) => new ViaPart(primitive)),
            ...primitives.lines.map((primitive) => new LinePart(primitive)),
            ...primitives.polylines.map((primitive) => new PolylinePart(primitive)),
            ...primitives.strings.map((primitive) => new StringPart(primitive)),
            ...primitives.dimensions.map((primitive) => new DimensionPart(primitive)),
            ...primitives.regions.map((primitive) => new RegionPart(primitive)),
            ...primitives.pours.map((primitive) => new PourPart(primitive)),
            ...primitives.fills.map((primitive) => new FillPart(primitive)),
        ];
        return new Board(source, outline, parts.filter((part) => part.isInside(source)));
    }

    async move(targetX: number, targetY: number, rotated: boolean): Promise<void> {
        const width = rotated ? this.source.size.y : this.source.size.x;
        const height = rotated ? this.source.size.x : this.source.size.y;
        const polygon = eda.pcb_MathPolygon.createPolygon([
            "R",
            targetX,
            targetY,
            width,
            height,
            0,
            0,
        ]);
        if (!polygon) {
            throw new Error("Unable to create board outline polygon.");
        }
        await eda.pcb_PrimitivePolyline.modify(this.outline, { polygon });

        const visitor = new MoveVisitor({
            source: this.source,
            targetX,
            targetY,
            rotated,
        });
        await Promise.all(this.parts.map((part) => part.accept(visitor)));
    }
}