# BoardCombine

![BoardCombine moving several boards into a single panel](images/demo.gif)

BoardCombine is a free EasyEDA plugin for joining multiple boards into a single PCB. It was created to make modular projects cheaper and easier to maintain.

## Features

- Automatically finds a compact arrangement for the boards using [genetic algorithms](https://en.wikipedia.org/wiki/Genetic_algorithm) and moves them into place.
- Adjustable distance between boards (kerf).
- Adjustable distance to the final board outline (padding).
- Optional removal of the designator text from board instances (for example, replacing `R1$CBB2` with `R1`).
- Optional cutting lines drawn on the solder mask, silkscreen, or as a V-cut.
- Maximum board width and height, enabling special offers such as those for [boards within 102x102mm](https://jlcpcb.com/help/article/in-what-cases-will-there-be-charged-extra).
- Deterministic final positions, so you can add elements to the final board. You can use EasyEDA's "lock object" feature to prevent them from being deleted.
- Quick preview of the final placement in the options menu.
- No confirmation dialogs interrupting the workflow.

## Usage

In the PCB editor:

1. Start with separate boards, each with its own board outline.
2. Click **Advanced** in the top header (or press the **A** key), then **BoardCombine**, then **Run**.
3. Fill the copper areas with **Shift+B**.

The defaults work for most projects. If you don't like them, click **Options** before running to change the settings of the final board.

You can add elements to the final board, such as text or a logo, then lock them: **Right click**, then **Lock**.

## Updating after combining

If you change the boards after combining them:

1. Delete everything (**Ctrl+A**, then the **Delete** key).
2. Import the changes from the schematic with **Alt+I**.
3. Run the plugin again.

## Compatibility

This plugin was developed and tested on EasyEDA V4.1.126. It is expected to work on any EasyEDA V4 release, following [semantic versioning](https://semver.org/). It doesn't work on V3 or earlier.

## Limitations

Running the plugin takes a non-negligible amount of time. Some examples:

| Boards | Components | Total time |
| -----: | ---------: | ---------: |
|      5 |         62 |       ~5 s |
|     10 |        126 |      ~10 s |
|     23 |        346 |      ~29 s |

The EasyEDA plugin API doesn't have a general `movePrimitives` method, nor does it allow batching changes without triggering recalculations between them. Performance may improve with `stopCanvasUpdateCalculation` in EasyEDA V4.2.

Updating after combining must be done manually (see above). An integrated update was tried, but it was slow and unintuitive. A future opt-in option may be added.

Shapes with Bezier curves have not been extensively tested.

The copper areas don't stay filled. This is another speed limitation of the API, which has no `fillAllCopperAreas` method. It's quicker to just press **Shift+B**.

## Contributing

Bug reports, feature suggestions, and pull requests are welcome. You don't need to ask permission or follow a process to submit them.

Keep in mind this plugin is not maintained by a large group. It's a personal project.

And if you want to make my day, support me on Patreon:

[https://www.patreon.com/yolisses](https://www.patreon.com/yolisses)
