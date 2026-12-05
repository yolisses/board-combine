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

## Compatibility

This plugin is compatible with the EasyEDA V4.

## Limitations

This plugin is fast for small projects, but not so fast for big projects. It's because the EasyEDA plugin API doesn't have a general `movePrimitives` method nor allows batching changes without triggering recalculations between them. It may change by using the `stopCanvasUpdateCalculation` when the EasyEDA V4.2 was released.

If you need to update the boards after combining them, you need to manually delete the final board, import the changes from the schematic, and run it again. I tried integrating it on the plugin, but it was slow and unintuitive. Future solutions maybe include an opt-in for doing it.

Shapes with Bezier curves were not extensively tested.
