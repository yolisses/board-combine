# BoardCombine

![BoardCombine options menu and it moving the boards into a single panel](images/demo.gif)

BoardCombine is a free EasyEDA plugin for joining multiple boards into a single PCB. It was created to make modular projects cheaper and easier to maintain.

## Features

- Fits the boards together automatically using [genetic algorithms](https://en.wikipedia.org/wiki/Genetic_algorithm).
- Moves the boards automatically.
- Adjustable distance between boards (kerf).
- Adjustable distance to the final board outline (padding).
- Optional removal of the designator text from board instances.
- Optional cutting lines drawn on the solder mask, silkscreen, or as a V-cut.
- Maximum board width and height, enabling special offers such as those for [boards within 102x102mm](https://jlcpcb.com/help/article/in-what-cases-will-there-be-charged-extra#:~:text=%240.05/pcs.-,7.%20Board%20Fee,-Basically%2C%20the%20basic).
- Deterministic final positions, so you can add elements to the final board. You can use EasyEDA's "lock object" feature to prevent them from being deleted.
- Quick preview of the final placement in the options menu.
- Clean workflow without confirmation dialogs.

## Usage

In the PCB editor:
- Start with separate boards, each with its own board outline.
- Click **Advanced** in the top header (or just press the **A** key), then **BoardCombine**, then **Run**.

To change the options of the final board, click the **Options** button.

You may need to fill the copper areas with **Shift+B**.

You can add elements to the final board, such as text or a logo, then lock them with the **Right click** menu, then **Lock**.

Once combined, you can update by deleting everything (**Ctrl+A**, then the **Delete** key), importing the changes from the schematic with **Alt+I**, and running the plugin again.

## Compatibility

This plugin is compatible with EasyEDA V4.

## Limitations

Large projects can take longer because the EasyEDA plugin API has no general `movePrimitives` method. For components that move, BoardCombine combines affix removal with the move to avoid a second edit. It pauses ratline calculation during panel edits and restarts it once afterward. EasyEDA V4.2 and later also supports pausing canvas update calculations during the edits; older versions may be slower.

If you need to update the boards after combining them, you must manually delete the final board, import the changes from the schematic, and run the plugin again. I tried integrating this into the plugin, but it was slow and unintuitive. Future solutions may include an opt-in option for doing it.

Shapes with Bezier curves have not been extensively tested.

The copper areas don't stay filled. This is another speed limitation of the API, which has no `fillAllCopperAreas` method. It's quicker to just press **Shift+B**.

## Contributing

Bug reports, feature suggestions, and pull requests are welcome. You don't need to ask permission or follow a process to submit them.

Keep in mind this plugin is not maintained by a large group. It's a personal project.

And if you want to make my day, support me on Patreon:

[https://www.patreon.com/yolisses](https://www.patreon.com/yolisses)
