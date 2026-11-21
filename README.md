# Board Combine

Board Combine is an open-source EasyEDA Pro plugin that arranges multiple PCB
boards into a single panel and draws cut lines and a panel outline.

## Use

1. Open the PCB document you want to panelize.
2. Choose **Board Combine → Run** from the PCB menu.
3. Review the resulting panel, cut lines, and outer board outline.

The plugin processes the board outlines in the active document. It currently
uses fixed packing settings; there is no placement preview or settings menu.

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
- Copper pours are not automatically rebuilt after placement. It is such because during tests it was too slow. You can use the ´Shift+B´ shortcut of the EDA to rebuild all copper pours.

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

## Issues and contributions

Report bugs or request features at [GitHub
Issues](https://github.com/yolisses/board-combine/issues).

Contributions are welcome; please include the EasyEDA Pro version and a
reproducible example when reporting a problem.
