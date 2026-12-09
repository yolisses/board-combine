# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-08

Initial release.

### Added

- **Run** command that joins every board in the project into a single final PCB, built from reuse blocks so the original boards are left untouched.
- Automatic compact arrangement of the boards using a genetic algorithm.
- Adjustable distance between boards (kerf) and to the final board outline (padding).
- Optional removal of the reuse block text from designators (for example, `R1$CBB2` becomes `R1`).
- Optional cutting lines on the solder mask, on the silkscreen, or as a V-cut.
- Maximum board width and height, with an option to allow the best-fit layout when no layout fits within the limit.
- Deterministic placement with a configurable random seed.
- **Options** menu with a preview of the final placement and adjustable genetic algorithm parameters (population size, generations, tournament size, mutation rate, elite count, and stagnation limit).
- English and Simplified Chinese translations.
