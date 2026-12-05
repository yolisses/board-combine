# BoardCombine

![BoardCombine options menu and it moving the boards into a single panel](images/demo.gif)

BoardCombine is a free EasyEDA plugin for joining multiple boards into a single PCB. It was created to make modular projects cheaper and easier to maintain.

## Features

- Fits the boards together automatically using [genetic algorithms](https://en.wikipedia.org/wiki/Genetic_algorithm).
- Moves the boards automatically.
- Adjustable distance between boards (kerf).
- Adjustable distance to the final board outline (padding).
- Removes board instance text of designators (optional)
- Draws cutting lines on solder mask, silkscreen or V-cut (optional).
- Maximum board width and height, allowing special offers, like the one for boards smaller than 100x100mm
- Deterministic final positions, so you can add elements to the final board. You can use the "lock object" feature from EasyEDA to prevent deleting them.
- Preview the final placement on the options menu fast.
- Clean workflow without confirmation dialogs.

## Usage

On the PCB editor:
- Start with separate boards, with their own board outlines.
- Click **Advanced** on the top header (or just press **A** key), then **BoardCombine**, then **Run**.

If you want to, you can change the options of the final board in the **Options** button.

You may need to fill the copper areas with **Shift+B**.

You can add elements to the final board, like text or a logo, then lock it with **Right click** menu then **Lock**.

Once combined, you can update by deleting everything (**Ctrl+A** then **Delete** key), import the changes from the schematics with **Alt+I**, and run the plugin again.

## Compatibility

This plugin is compatible with the EasyEDA V4.

## Limitations

This plugin is fast for small projects, but not so fast for big projects. It's because the EasyEDA plugin API doesn't have a general `movePrimitives` method nor allows batching changes without triggering recalculations between them. It may change by using the `stopCanvasUpdateCalculation` when the EasyEDA V4.2 was released.

If you need to update the boards after combining them, you need to manually delete the final board, import the changes from the schematic, and run it again. I tried integrating it on the plugin, but it was slow and unintuitive. Future solutions maybe include an opt-in for doing it.

Shapes with Bezier curves were not extensively tested.

The copper areas don't stay filled. Other speed limitation on the API for not having a `fillAllCopperAreas` method. It's quicker to just press **Shift+B**.

## Contributing

Bug reports, feature suggestions and pull request are welcomed. You don't need to ask permission or follow a process to submit them.

Keep in mind this plugin is not maintained by a large group. It's a personal project.

And if you want to make my day, help me on Patreon:

[https://www.patreon.com/yolisses](https://www.patreon.com/yolisses)
