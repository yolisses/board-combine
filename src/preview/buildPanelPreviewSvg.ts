import type { CutLineMode } from '../optionsMenu/packingSettingTypes.js';
import type { CutLine, Panel, PlacedBoard } from '../pack/panelizer.js';
import { getPanelDimensions } from '../pack/panelizer.js';

export const PANEL_PREVIEW_COLORS = {
	panelOutline: '#0f172a',
	panelBackground: '#e2e8f0',
	packingArea: '#f8fafc',
	board: '#bfdbfe',
	boardBorder: '#1d4ed8',
	text: '#172554',
	cutLine: '#dc2626',
} as const;

export function buildPanelPreviewSvg(
	panel: Panel,
	cutLineMode: CutLineMode = 'solder-mask',
): string {
	const strokeWidth = Math.min(panel.width, panel.height) * 0.005;
	const padding = panel.padding ?? 20;
	const visualPadding = strokeWidth * 2;
	const { width: finalWidth, height: finalHeight } = getPanelDimensions(panel);
	const cutLineColor = cutLineMode === 'disabled'
		? undefined
		: PANEL_PREVIEW_COLORS.cutLine;

	const boardRects = panel.boards
		.map((board, index) => buildBoardSvg(board, index, padding, strokeWidth))
		.join('');
	const cutLines = cutLineColor
		? panel.cuts.map(cut => buildCutLineSvg(cut, padding, cutLineColor, strokeWidth)).join('')
		: '';

	return [
		`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720"`,
		` viewBox="-${visualPadding} -${visualPadding} ${finalWidth + visualPadding * 2} ${finalHeight + visualPadding * 2}"`,
		' preserveAspectRatio="xMidYMid meet">',
		buildPanelBoundsSvg(panel, padding, strokeWidth),
		cutLines,
		boardRects,
		'</svg>',
	].join('');
}

function buildPanelBoundsSvg(
	panel: Panel,
	padding: number,
	strokeWidth: number,
): string {
	const { width: finalWidth, height: finalHeight } = getPanelDimensions(panel);

	return [
		`<rect x="0" y="0" width="${finalWidth}" height="${finalHeight}"`,
		` fill="${PANEL_PREVIEW_COLORS.panelBackground}"`,
		` stroke="${PANEL_PREVIEW_COLORS.panelOutline}" stroke-width="${strokeWidth}"/>`,
		`<rect x="${padding}" y="${padding}" width="${panel.width}" height="${panel.height}"`,
		` fill="${PANEL_PREVIEW_COLORS.packingArea}"/>`,
	].join('');
}

function buildBoardSvg(
	board: PlacedBoard,
	index: number,
	padding: number,
	strokeWidth: number,
): string {
	const x = padding + board.x;
	const y = padding + board.y;
	const label = escapeXml(board.label || `${index + 1}`);
	const fontSize = Math.min(
		Math.min(board.w, board.h) * 0.3,
		(board.w * 1.5) / label.length,
	);

	return [
		'<g>',
		`<rect x="${x}" y="${y}" width="${board.w}" height="${board.h}" rx="${strokeWidth}"`,
		` fill="${PANEL_PREVIEW_COLORS.board}"`,
		` stroke="${PANEL_PREVIEW_COLORS.boardBorder}" stroke-width="${strokeWidth * 0.65}"/>`,
		`<text x="${x + board.w / 2}" y="${y + board.h / 2}"`,
		' text-anchor="middle" dominant-baseline="central" font-family="sans-serif"',
		` font-size="${fontSize}" fill="${PANEL_PREVIEW_COLORS.text}">${label}</text>`,
		'</g>',
	].join('');
}

function buildCutLineSvg(
	cut: CutLine,
	padding: number,
	color: string,
	strokeWidth: number,
): string {
	return [
		'<line',
		` x1="${padding + cut.x1}" y1="${padding + cut.y1}"`,
		` x2="${padding + cut.x2}" y2="${padding + cut.y2}"`,
		` stroke="${color}" stroke-width="${strokeWidth * 1}"/>`,
	].join('');
}

function escapeXml(value: string): string {
	return value.replace(/[&<>]/g, character => ({
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
	})[character]!);
}
