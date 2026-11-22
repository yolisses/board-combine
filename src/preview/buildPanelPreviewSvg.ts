import type { Panel } from '../pack/panelizer.js';
import { getPanelDimensions } from '../pack/panelizer.js';

export function buildPanelPreviewSvg(panel: Panel): string {
	const strokeWidth = Math.min(panel.width, panel.height) * 0.005;
	const padding = panel.padding ?? 20;
	const visualPadding = strokeWidth * 2;
	const boardRects = panel.boards
		.map((board, index) => {
			const y = padding + board.y;
			const label = (board.label || `${index + 1}`)
				.replace(/[&<>]/g, character => ({
					'&': '&amp;',
					'<': '&lt;',
					'>': '&gt;',
				})[character]!);
			const fontSize = Math.min(
				Math.min(board.w, board.h) * 0.3,
				(board.w * 1.5) / label.length,
			);
			return `<g><rect x="${padding + board.x}" y="${y}" width="${board.w}" height="${board.h}" rx="${strokeWidth}" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="${strokeWidth * 0.65}"/><text x="${padding + board.x + board.w / 2}" y="${y + board.h / 2}" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="${fontSize}" fill="#172554">${label}</text></g>`;
		})
		.join('');
	const cutLines = panel.cuts
		.map(cut => `<line x1="${padding + cut.x1}" y1="${padding + cut.y1}" x2="${padding + cut.x2}" y2="${padding + cut.y2}" stroke="#dc2626" stroke-width="${strokeWidth * 0.5}" stroke-dasharray="${strokeWidth * 2} ${strokeWidth * 1.5}"/>`)
		.join('');
	const { width: finalWidth, height: finalHeight } = getPanelDimensions(panel);

	return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="420" viewBox="-${visualPadding} -${visualPadding} ${finalWidth + visualPadding * 2} ${finalHeight + visualPadding * 2}" preserveAspectRatio="xMidYMid meet"><rect x="0" y="0" width="${finalWidth}" height="${finalHeight}" fill="#e2e8f0" stroke="#0f172a" stroke-width="${strokeWidth}"/><rect x="${padding}" y="${padding}" width="${panel.width}" height="${panel.height}" fill="#f8fafc"/>${cutLines}${boardRects}</svg>`;
}
