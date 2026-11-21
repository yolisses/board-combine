import type { Panel } from '../pack/panelizer';

export function buildPanelPreviewSvg(panel: Panel): string {
	const strokeWidth = Math.min(panel.width, panel.height) * 0.005;
	const padding = strokeWidth * 2;
	const boardRects = panel.boards
		.map((board, index) => {
			const y = panel.height - board.y - board.h;
			const label = `${index + 1}${board.rotated ? 'R' : ''}`;
			const fontSize = Math.min(board.w, board.h) * 0.3;
			return `<g><rect x="${board.x}" y="${y}" width="${board.w}" height="${board.h}" rx="${strokeWidth}" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="${strokeWidth * 0.65}"/><text x="${board.x + board.w / 2}" y="${y + board.h / 2}" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="${fontSize}" fill="#172554">${label}</text></g>`;
		})
		.join('');
	const cutLines = panel.cuts
		.map(cut => `<line x1="${cut.x1}" y1="${panel.height - cut.y1}" x2="${cut.x2}" y2="${panel.height - cut.y2}" stroke="#dc2626" stroke-width="${strokeWidth * 0.5}" stroke-dasharray="${strokeWidth * 2} ${strokeWidth * 1.5}"/>`)
		.join('');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="420" viewBox="-${padding} -${padding} ${panel.width + padding * 2} ${panel.height + padding * 2}" preserveAspectRatio="xMidYMid meet"><rect x="0" y="0" width="${panel.width}" height="${panel.height}" fill="#f8fafc" stroke="#0f172a" stroke-width="${strokeWidth}"/>${cutLines}${boardRects}</svg>`;
}
