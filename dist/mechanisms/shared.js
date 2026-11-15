import { esc } from '../core.js';
export { esc };
export const number = (value, digits = 1) => Number.isFinite(Number(value)) ? String(Number(Number(value).toFixed(digits))) : '—';
export const traceSvg = (body, description, viewBox = '0 0 760 300') => `<svg class="mech-diagram" viewBox="${esc(viewBox)}" role="img" aria-label="${esc(description)}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export const label = (x, y, text, { size = 12, anchor = 'start', muted = false } = {}) => `<text x="${x}" y="${y}" text-anchor="${esc(anchor)}" font-size="${size}" fill="${muted ? 'var(--muted)' : 'currentColor'}" stroke="none">${esc(text)}</text>`;
export function arrow(x1, y1, x2, y2) {
  const a = Math.atan2(y2-y1,x2-x1), length = 6;
  const x3 = x2-length*Math.cos(a-.55), y3 = y2-length*Math.sin(a-.55);
  const x4 = x2-length*Math.cos(a+.55), y4 = y2-length*Math.sin(a+.55);
  return `<path d="M${x1} ${y1}L${x2} ${y2}M${x3} ${y3}L${x2} ${y2}L${x4} ${y4}" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
}
export function inkPixels(values, width, height, x, y, size = 6) {
  return `<g>${values.slice(0,width*height).map((value,i)=>`<rect x="${x+i%width*size}" y="${y+Math.floor(i/width)*size}" width="${size-.5}" height="${size-.5}" fill="currentColor" fill-opacity="${.06+.94*Math.max(0,Math.min(1,value))}" stroke="none"/>`).join('')}</g>`;
}
export function bar(x, y, width, value, max = 1) {
  const fraction = Math.max(0,Math.min(1, value/(max || 1)));
  return `<path d="M${x} ${y+3}h${width}" stroke="currentColor" opacity=".12" stroke-width="6"/><path d="M${x} ${y+3}h${width*fraction}" stroke="currentColor" stroke-width="6"/>`;
}
