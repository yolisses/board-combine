export async function deleteAllPcbPrimitives(): Promise<boolean> {
  const [
    arcs,
    attributes,
    components,
    dimensions,
    fills,
    images,
    lines,
    objects,
    pads,
    polylines,
    pours,
    poured,
    regions,
    strings,
    vias,
  ] = await Promise.all([
    eda.pcb_PrimitiveArc.getAll(),
    eda.pcb_PrimitiveAttribute.getAll(),
    eda.pcb_PrimitiveComponent.getAll(),
    eda.pcb_PrimitiveDimension.getAll(),
    eda.pcb_PrimitiveFill.getAll(),
    eda.pcb_PrimitiveImage.getAll(),
    eda.pcb_PrimitiveLine.getAll(),
    eda.pcb_PrimitiveObject.getAll(),
    eda.pcb_PrimitivePad.getAll(),
    eda.pcb_PrimitivePolyline.getAll(),
    eda.pcb_PrimitivePour.getAll(),
    eda.pcb_PrimitivePoured.getAll(),
    eda.pcb_PrimitiveRegion.getAll(),
    eda.pcb_PrimitiveString.getAll(),
    eda.pcb_PrimitiveVia.getAll(),
  ]);

  const deletionResults = await Promise.all([
    arcs.length === 0 ? true : eda.pcb_PrimitiveArc.delete(arcs),
    attributes.length === 0
      ? true
      : eda.pcb_PrimitiveAttribute.delete(attributes),
    components.length === 0
      ? true
      : eda.pcb_PrimitiveComponent.delete(components),
    dimensions.length === 0
      ? true
      : eda.pcb_PrimitiveDimension.delete(dimensions),
    fills.length === 0 ? true : eda.pcb_PrimitiveFill.delete(fills),
    images.length === 0 ? true : eda.pcb_PrimitiveImage.delete(images),
    lines.length === 0 ? true : eda.pcb_PrimitiveLine.delete(lines),
    objects.length === 0 ? true : eda.pcb_PrimitiveObject.delete(objects),
    pads.length === 0 ? true : eda.pcb_PrimitivePad.delete(pads),
    polylines.length === 0 ? true : eda.pcb_PrimitivePolyline.delete(polylines),
    pours.length === 0 ? true : eda.pcb_PrimitivePour.delete(pours),
    poured.length === 0 ? true : eda.pcb_PrimitivePoured.delete(poured),
    regions.length === 0 ? true : eda.pcb_PrimitiveRegion.delete(regions),
    strings.length === 0 ? true : eda.pcb_PrimitiveString.delete(strings),
    vias.length === 0 ? true : eda.pcb_PrimitiveVia.delete(vias),
  ]);

  return deletionResults.every(Boolean);
}
