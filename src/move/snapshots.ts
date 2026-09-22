export interface XYPrimitiveSnapshot {
    primitive: IPCB_PrimitiveComponent | IPCB_PrimitiveVia;
    x: number;
    y: number;
    rotation?: number;
}

export interface LineSnapshot {
    primitive: IPCB_PrimitiveLine;
    startX: number;
    startY: number;
    endX: number;
    endY: number;
}

export interface PolygonSnapshot<T> {
    primitive: T;
    source: TPCB_PolygonSourceArray;
}

export interface StringSnapshot {
    primitive: IPCB_PrimitiveString;
    x: number;
    y: number;
}

export interface DimensionSnapshot {
    primitive: IPCB_PrimitiveDimension;
    coordinates: TPCB_PrimitiveDimensionCoordinateSet;
}