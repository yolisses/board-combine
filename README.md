# Board Combine

Board Combine is an open-source EasyEDA Pro plugin that arranges multiple PCB
boards into a single panel and draws cut lines and a panel outline.

## Use

1. Open the PCB document you want to panelize.
2. Choose **Board Combine → Run** from the PCB menu.
3. Review the resulting panel, cut lines, and outer board outline.

The plugin processes the board outlines in the active document. **Run** combines
the boards directly. **Options** lets you configure the kerf and padding in the
EDA's current display unit, panel limits in mm, and genetic algorithm
parameters. These settings persist between runs. You can also choose whether
the size limit is strict, preview the layout before applying it, select cut-line
output (disabled, solder mask, silkscreen, or connected V-cut), and enable or
disable removal of board affixes from designators. Strict limit enforcement,
solder-mask cut lines, and affix removal are the defaults; preview is off by
default. The preview shows the final board outline and padding before any PCB
edits. Boards are represented by rectangular bounds; irregular outline shapes
are not shown. Over-limit best-fit layouts still require confirmation.
The plugin UI is available in English and Simplified Chinese and follows
EasyEDA Pro's display language.

## Important limitations

- The packing model uses rectangular bounds for each board. Irregular outlines
  may therefore leave unused space or produce an unsuitable layout.
- The plugin changes the active PCB document, removes the original inner board
  outlines, and creates replacement cut lines and a panel outline. You may want to save a copy
  of your design before running it.
- The plugin validates the board set and computes a layout before modifying the
  document. If an EasyEDA API operation fails after editing starts, it reports
  the error, but does not automatically roll back. The document may be partially
  modified; reopen a saved copy before continuing.
- If no layout fits within the 100 x 100 mm limit, the plugin stops before
  modifying the document when strict enforcement is enabled. If over-limit
  best-fit is enabled, it shows the proposed dimensions and asks for
  confirmation before modifying the document.
- Copper pours are not automatically rebuilt after placement. It is such because during tests it was too slow. You can use the ´Shift+B´ shortcut of the EDA to rebuild all copper pours.

### Design portal rendering

EasyEDA Pro intermittently failed to render controls when many design-portal
components were created in a rapid sequence. Manual comparisons found that
named and generated component handles both worked, so handle format did not
explain the failures. Creating nine fields
without pauses often omitted controls. Creating the same components with a
50 ms interval was reliable; delaying only the initial child creation was not.
The Options dialog now inserts a 10 ms interval between component creations.
It may therefore appear progressively instead of all at once. This workaround
has been manually observed in EasyEDA Pro and is not yet verified across all
supported versions.

## Install or build

When available in the EasyEDA Pro extension store, install Board Combine from
there. To build the extension package locally, use Node.js 20.17 or later:

```sh
npm install
npm run build
```

The generated `.eext` package is placed in `dist/`. Its filename uses the
extension version from `extension.json`. `package.json` describes the local
build tooling and is not the source of the published extension version. Before
publishing, inspect the archive contents and install it in a test EasyEDA Pro
environment to verify activation and a complete run on a copy of a PCB document.

## Automated tests

Run `npm test` to compile and run the regression tests with Node's built-in
test runner. They cover panel coverage, non-overlap, rotation, infeasible and
empty input, display-unit conversions, recursive cut gaps, translation-file
consistency, and preview SVG coordinates. They do not replace the EasyEDA Pro
integration checks below.

## Pre-release test matrix

Run each case on a copy of the PCB document and inspect the resulting layout:

| Case | Verify |
| --- | --- |
| One rectangular board outline | The run completes and replaces the outline with a panel outline. |
| Several rectangular boards, including a layout that rotates a board | Every board is present once, boards do not overlap, and rotated primitives remain aligned. |
| No board outlines | An error is reported and the document is unchanged. |
| Options preferences | Packing settings, size-limit behavior, preview choice, cut-line output, and designator-affix choice persist after closing and reopening the plugin. |
| Preview disabled (default) | Run proceeds directly without opening a preview dialog. |
| A board or board set that cannot fit within the configured panel-size limit, with strict enforcement | The plugin reports that no feasible layout was found and does not modify the document. |
| Layout preview enabled in Options | Board positions, padding, final outline, and panel dimensions are legible; cancelling leaves the document unchanged, and applying matches the preview. |
| A board or board set that cannot fit within the configured panel-size limit, with over-limit best-fit enabled | The preview marks the limit violation; cancelling leaves the document unchanged, while applying displays a warning before placement. |
| Irregular board outlines | The rectangular-bound packing limitation is understood and the resulting panel is suitable before use. |
| High primitive-count boards | Placement completes without dropped or duplicated primitives; record runtime. |
| API failure during placement, if reproducible | The error and partial-edit warning appear; confirm recovery by reopening the saved copy. |

## Issues and contributions

Report bugs or request features at [GitHub
Issues](https://github.com/yolisses/board-combine/issues).

Contributions are welcome; please include the EasyEDA Pro version and a
reproducible example when reporting a problem.
