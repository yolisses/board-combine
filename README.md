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
