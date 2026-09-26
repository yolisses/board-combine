import { movePolygon } from "../primitives/movePolygon";

export async function test() {
  const components = await eda.pcb_PrimitiveComponent.getAll();
  components.forEach(async (component) => {
    const positionedComponent = component.toAsync();
    positionedComponent.setState_X(5000).setState_Y(5000);
    await positionedComponent.done();
  });

  const wires = await eda.sch_PrimitiveWire.getAll();
  wires.forEach((wire) => {});

  const lines = await eda.pcb_PrimitivePolyline.getAll();
  console.log(lines);
  lines.forEach(async (line) => {
    const a = line.toAsync();
    const polygon = line.getState_Polygon();
    console.log(polygon);
    const movedPolygon = movePolygon(polygon, { x: 20, y: 10 });
    console.log(movedPolygon);
    a.setState_Polygon(movedPolygon);
    await a.done();
  });
}
