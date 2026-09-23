import { packer } from "guillotine-packer";

const result = packer({
  binHeight: 30,
  binWidth: 20,
  items: [
    { name: "A", width: 20, height: 20 },
    { name: "B", width: 10, height: 10 },
    { name: "C", width: 10, height: 20 },
  ],
});

console.dir(result, { depth: null });
console.log(JSON.stringify(result, null, 2));

// node --loader ts-node/esm src/pack/example.ts

/* OUTPUT:

  Array [
  Array [
    Object {
      "bin": 1,
      "height": 20,
      "item": Object {
        "name": "test2",
      },
      "width": 20,
      "x": 0,
      "y": 0,
    },
    Object {
      "bin": 1,
      "height": 20,
      "item": Object {
        "name": "test",
      },
      "width": 20,
      "x": 20,
      "y": 0,
    },
  ],
]

  */
