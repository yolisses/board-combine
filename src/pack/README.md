# pack

This module is responsible for packing the initial boards into a single final board.

It uses a genetic algorithm (GA), which means that the internal details of how it works aren't that specific and can be easily coded by AI.

To help the AI, the GA is contained in a single file, removing the need to search across all the project. It also helps keeping it decoupled from the EasyEDA details.

There's no effort on using the same representation for both the GA and the moving primitives feature.

Like any decision, this one can change in future versions.
