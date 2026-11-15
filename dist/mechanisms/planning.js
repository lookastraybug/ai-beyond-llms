import { traceSvg, label, arrow, bar, number, esc } from './shared.js';
import { routeLength, travellingSalesman, packRectangles, sudokuCandidates, sudokuConflicts, winner, trainGrid, trainThermostat } from '../models.js';
import { routeTrace, deliveryPoints, scheduleProblems, replyOptions, thermostatDecision } from '../demos/planning.js';

const blue = '#3549d5', pale = '#e5eafa', muted = '#9ca7c8', red = '#9a4f61';
const line = (x1, y1, x2, y2, extra = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" ${extra}/>`;
const box = (x, y, w, h, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;
const dot = (x, y, r = 4, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;
const text = (x, y, value, options = {}) => label(x, y, value, { size: 14, ...options });
const picture = (body, description, height = 230) => traceSvg(body, description, `0 0 320 ${height}`);
const join = (a, b, foot = '', controls = '') => `<div class="mechanism-plan">${a}<span class="mechanism-plan-link" aria-hidden="true">→</span>${b}</div>${foot ? `<p class="mechanism-plan-fact">${foot}</p>` : ''}${controls}`;
const choose = (items, selected) => `<div class="mechanism-plan-choices">${items.map(([value, title]) => `<button type="button" data-inspect="${esc(value)}" aria-pressed="${String(value) === String(selected)}">${esc(title)}</button>`).join('')}</div>`;
const index = (selection, prefix, fallback, max) => {
  const n = String(selection ?? '').startsWith(`${prefix}:`) ? Number(String(selection).slice(prefix.length + 1)) : fallback;
  return Number.isInteger(n) && n >= 0 && n <= max ? n : fallback;
};
const rc = (n, width) => `${Math.floor(n / width) + 1},${n % width + 1}`;

function route(d, selection) {
  const trace = d.trace ?? routeTrace(8, 6, d.state.walls), last = trace.length - 1;
  if (!trace.length) return picture(text(160, 115, 'Start or finish is blocked.', { anchor: 'middle' }), 'The route has no searchable start');
  const step = index(selection, 'step', Math.max(0, Math.min(last, d.state.step - 1)), last), frame = trace[step];
  const distances = new Map([[0, 0]]), walls = new Set(d.state.walls);
  for (const f of trace.slice(0, step + 1)) {
    if (f.current === 47) continue;
    const x = f.current % 8, y = Math.floor(f.current / 8);
    for (const [xx, yy] of [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]]) {
      const n = yy * 8 + xx;
      if (xx >= 0 && xx < 8 && yy >= 0 && yy < 6 && !walls.has(n)) distances.set(n, Math.min(distances.get(n) ?? Infinity, f.travelled + 1));
    }
  }
  const candidates = frame.frontier.map(n => ({ n, g: distances.get(n), h: 7 - n % 8 + 5 - Math.floor(n / 8) })).sort((a, b) => a.g + a.h - b.g - b.h || a.n - b.n);
  let map = text(160, 18, `Search step ${step + 1}`, { anchor: 'middle' });
  for (let n = 0; n < 48; n++) {
    const x = 40 + n % 8 * 30, y = 31 + Math.floor(n / 8) * 30;
    map += box(x, y, 28, 28, `fill="${walls.has(n) ? '#586383' : n === frame.current ? blue : frame.visited.includes(n) ? pale : 'none'}" stroke="${muted}"`);
    if (n === 0 || n === 47) map += `<g color="${n === frame.current ? 'white' : blue}">${text(x + 14, y + 19, n === 0 ? 'S' : 'F', { anchor: 'middle', size: 12 })}</g>`;
    else if (candidates.some(c => c.n === n)) {
      const rank = candidates.findIndex(c => c.n === n);
      map += rank < 3 ? text(x + 14, y + 19, ['A', 'B', 'C'][rank], { anchor: 'middle', size: 12 }) : dot(x + 14, y + 14, 5, 'fill="none"');
    }
    else if (n === frame.current) map += dot(x + 14, y + 14, 3, 'fill="white" stroke="none"');
  }
  let costs = text(8, 18, frame.current === 47 ? 'Finish reached' : 'Choose the lowest total');
  costs += text(8, 48, 'Square', { size: 12, muted: true }) + text(108, 48, 'Taken', { size: 12, anchor: 'middle', muted: true }) + text(185, 48, 'Ahead', { size: 12, anchor: 'middle', muted: true }) + text(278, 48, 'Total', { size: 12, anchor: 'middle', muted: true });
  const rows = frame.current === 47 ? [] : candidates.slice(0, 3);
  rows.forEach((c, i) => {
    const y = 83 + i * 49;
    costs += text(8, y, `${['A', 'B', 'C'][i]} · ${rc(c.n, 8)}`, { size: 12 }) + text(108, y, c.g, { anchor: 'middle' }) + text(146, y, '+', { anchor: 'middle', muted: true }) + text(185, y, c.h, { anchor: 'middle' }) + text(228, y, '=', { anchor: 'middle', muted: true }) + text(278, y, c.g + c.h, { anchor: 'middle', size: 21 });
    if (!i && frame.current !== 47) costs += line(8, y + 11, 300, y + 11, 'stroke-width="2"');
  });
  if (!rows.length) costs += text(8, 105, frame.current === 47 ? `${frame.travelled} moves from start` : 'No squares left to examine');
  const controls = choose([[`step:${Math.max(0, step - 1)}`, 'Previous'], [`step:${Math.min(last, step + 1)}`, 'Next square']], `step:${step}`);
  return join(picture(map, 'The same map, with the examined square filled and frontier squares circled'), picture(costs, 'Actual route priorities: moves taken plus estimated remaining distance'), 'The estimate counts horizontal and vertical moves; walls can make the real trip longer.', controls);
}

function deliveries(d, selection) {
  const s = d.state, points = deliveryPoints(s.stops, s.seed), best = d.answer ?? travellingSalesman(points);
  const complete = s.order.length === s.stops, base = [...s.order, ...Array.from({ length: s.stops }, (_, i) => i + 1).filter(n => !s.order.includes(n))], swapped = [...base];
  [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
  const tours = [[0, ...base, 0], [0, ...swapped, 0], best.order], names = [complete ? 'Your order' : s.order.length ? 'Your order + rest' : 'Stop order', 'Swap first two', 'Shortest'];
  const selected = index(selection, 'tour', s.solved ? 2 : 0, 2), times = tours.map(t => routeLength(points, t) * 28), scale = Math.max(...times);
  const xy = n => [14 + points[n][0] * 290, 25 + points[n][1] * 175];
  let map = '';
  tours[selected].slice(1).forEach((n, i) => { const a = xy(tours[selected][i]), b = xy(n); map += line(...a, ...b, 'stroke-width="2"'); });
  points.forEach((p, i) => { const [x, y] = xy(i); map += dot(x, y, 11, `fill="${i ? 'var(--paper)' : pale}"`) + text(x, y + 4, i || 'D', { anchor: 'middle', size: 12 }); });
  map += text(160, 221, tours[selected].map(n => n || 'D').join(' → '), { anchor: 'middle', size: 12 });
  let comparison = text(8, 19, 'Add every leg, including home');
  tours.forEach((tour, i) => { const y = 57 + i * 66; comparison += text(8, y, names[i], { muted: i !== selected }) + text(309, y, `${Math.round(times[i])} min`, { anchor: 'end' }) + `<g opacity="${i === selected ? 1 : .35}">${bar(9, y + 17, 300, times[i], scale)}</g>`; });
  return join(picture(map, `${names[selected]} through the current delivery stops`), picture(comparison, 'Travel time of two candidate tours compared with the exact shortest tour'), `${best.count.toLocaleString()} complete tours checked; longer partial tours were skipped.`, choose(names.map((n, i) => [`tour:${i}`, n]), `tour:${selected}`));
}

function laundry(d) {
  const s = d.state, { jobs, placements } = d.inspection, off = s.maintenance ? [4, 5] : [];
  const problems = placements ? scheduleProblems(jobs, placements, +s.machines, off) : [];
  let inputs = text(0, 17, 'Available hours → chosen wash');
  for (let t = 0; t <= 10; t += 2) inputs += text(71 + t * 23, 40, t + 8, { anchor: 'middle', size: 11, muted: true });
  jobs.forEach((job, i) => {
    const y = 57 + i * 52, p = placements?.find(p => p.name === job.name);
    inputs += text(0, y + 18, job.name, { size: 13 }) + line(71, y + 13, 301, y + 13, `stroke="${muted}"`);
    inputs += box(71 + job.earliest * 23, y, (job.latest - job.earliest) * 23, 26, `fill="${pale}" stroke="none"`);
    if (p) {
      const shown = Math.max(0, Math.min(p.duration, 10 - p.start));
      inputs += box(71 + p.start * 23, y + 3, shown * 23, 20, `fill="${p.start + p.duration > job.latest || p.start < job.earliest ? red : blue}" stroke="none"`) + `<text x="${71 + (p.start + shown / 2) * 23}" y="${y + 17}" text-anchor="middle" fill="white" stroke="none" font-size="12">${p.duration}h</text>`;
      if (p.start + p.duration > 10) inputs += arrow(300, y + 13, 317, y + 13);
    }
  });
  let machines = text(0, 17, 'One wash per machine');
  for (let t = 0; t <= 10; t += 2) machines += text(70 + t * 23, 40, t + 8, { anchor: 'middle', size: 11, muted: true });
  for (let m = 0; m < +s.machines; m++) {
    const y = 61 + m * 65;
    machines += text(0, y + 16, `M${m + 1}`);
    for (let t = 0; t < 10; t++) {
      const booked = placements?.filter(p => p.machine === m && t >= p.start && t < p.start + p.duration) ?? [], bad = booked.length > 1 || off.includes(t) && booked.length;
      machines += box(70 + t * 23, y, 21, 30, `fill="${bad ? '#ecd5dc' : booked.length ? pale : 'none'}" stroke="${bad ? red : muted}"`);
      if (off.includes(t)) machines += line(72 + t * 23, y + 28, 89 + t * 23, y + 2, `stroke="${red}"`);
      if (booked.length) machines += text(80 + t * 23, y + 20, booked.length > 1 ? '×' : booked[0].name[0], { anchor: 'middle', size: 12 });
    }
  }
  machines += text(0, 215, placements ? problems.length ? `${problems.length} rule${problems.length === 1 ? '' : 's'} broken` : 'No overlaps. Every wash fits.' : 'No complete schedule fits.', { size: 13 });
  return join(picture(inputs, 'Current availability windows and selected uninterrupted washes'), picture(machines, 'The same washes placed on each machine, with collisions and maintenance marked'), problems.length ? esc(problems[0]) : 'The search backs up when a wash leaves no valid place for the next person.');
}

const luggage = [{ name: 'Shirts', w: 3, h: 2 }, { name: 'Shoes', w: 2, h: 2 }, { name: 'Towel', w: 3, h: 1 }, { name: 'Bottle', w: 1, h: 3 }, { name: 'Pouch', w: 2, h: 1 }, { name: 'Book', w: 1, h: 2 }];
function packing(d, selection, room = false) {
  const s = d.state, w = room ? 8 : s.width, h = room ? 6 : 5;
  const blocked = room ? Array.from({ length: 6 }, (_, y) => y * 8 + s.door) : [];
  const items = room ? [{ name: 'Sofa', w: s.sofa, h: 2 }, { name: 'Desk', w: 2, h: 1 }, { name: 'Table', w: 2, h: 2 }, { name: 'Shelf', w: 1, h: 3 }] : s.items.map(i => luggage[i]);
  const key = JSON.stringify([w, h, items, s.rotate, blocked]);
  if (d._packingKey !== key) { d._packingKey = key; d._packingAnswer = packRectangles(w, h, items, { rotate: s.rotate, blocked }); }
  const answer = d._packingAnswer, selected = index(selection, 'item', 0, Math.max(0, items.length - 1)), size = Math.min(280 / w, 180 / h), ox = (320 - w * size) / 2;
  let shapes = text(0, 18, 'Keep each piece’s dimensions');
  items.forEach((p, i) => {
    const x = (i % 2) * 165, y = 39 + Math.floor(i / 2) * 64, q = Math.min(13, 96 / p.w, 32 / p.h);
    shapes += text(x, y + 13, `${i + 1}`, { size: 12, muted: i !== selected }) + box(x + 23, y, p.w * q, p.h * q, `fill="${i === selected ? pale : 'none'}" stroke="${i === selected ? blue : muted}"`) + text(x + 23, y + 49, `${p.name} ${p.w}×${p.h}`, { size: 11 });
  });
  if (!items.length) shapes += text(0, 100, 'No items selected.');
  let layout = text(160, 18, room ? 'Reserve the walkway first' : `${w} × ${h} squares`, { anchor: 'middle' });
  for (let n = 0; n < w * h; n++) layout += box(ox + n % w * size, 31 + Math.floor(n / w) * size, size, size, `fill="${blocked.includes(n) ? '#d9ddea' : 'none'}" stroke="${muted}" stroke-opacity=".45"`);
  answer.placements?.forEach(p => {
    const x = ox + p.x * size, y = 31 + p.y * size;
    layout += box(x + 2, y + 2, p.w * size - 4, p.h * size - 4, `fill="${p.index === selected ? pale : 'var(--paper)'}" stroke="${p.index === selected ? blue : muted}" stroke-width="${p.index === selected ? 2 : 1}"`) + text(x + p.w * size / 2, y + p.h * size / 2 + 5, p.index + 1, { anchor: 'middle' });
  });
  if (!answer.placements) layout += text(160, 122, answer.capped ? 'Search limit reached' : 'No arrangement fits', { anchor: 'middle' });
  const chosen = answer.placements?.find(p => p.index === selected), rotated = chosen && (chosen.w !== items[selected]?.w || chosen.h !== items[selected]?.h);
  const area = items.reduce((n, p) => n + p.w * p.h, 0), available = w * h - blocked.length;
  const foot = answer.placements ? `${answer.attempts.toLocaleString()} positions tried · ${area}/${available} squares used${chosen ? ` · ${esc(chosen.name)} ${rotated ? 'rotated 90°' : 'keeps its orientation'}` : ''}` : area > available ? `${area} squares of items cannot fit into ${available} usable squares.` : answer.capped ? 'A bounded search stopped; it has not proved this impossible.' : 'Enough area does not guarantee that the shapes fit.';
  return join(picture(shapes, 'The actual pieces, numbered to match their placements'), picture(layout, 'The computed arrangement checks boundaries, reserved space, and overlaps'), foot, choose(items.map((p, i) => [`item:${i}`, p.name]), `item:${selected}`));
}

const recipes = [
  { name: 'Tomato pasta', needs: ['Pasta', 'Tomatoes', 'Pan'], steps: ['Boil water', 'Cook pasta', 'Simmer tomatoes', 'Combine'] },
  { name: 'Omelette', needs: ['Eggs', 'Cheese', 'Pan'], steps: ['Beat eggs', 'Heat pan', 'Cook eggs', 'Add cheese and fold'] },
  { name: 'Rice bowl', needs: ['Rice', 'Beans', 'Pan'], steps: ['Cook rice', 'Warm beans', 'Combine'] },
  { name: 'Baked tomatoes', needs: ['Tomatoes', 'Cheese', 'Oven'], steps: ['Heat oven', 'Fill tomatoes with cheese', 'Bake'] },
  { name: 'Bean salad', needs: ['Beans', 'Tomatoes'], steps: ['Drain beans', 'Chop tomatoes', 'Mix'] },
];
function pantry(d) {
  const s = d.state, recipe = recipes[s.recipe], missing = recipe.needs.filter(n => !s.available.includes(n));
  let facts = text(0, 18, `${recipe.name} needs all of these`);
  recipe.needs.forEach((n, i) => {
    const y = 59 + i * 55, yes = s.available.includes(n);
    facts += dot(19, y, 13, `fill="${yes ? pale : 'none'}" stroke="${yes ? blue : red}"`) + text(19, y + 5, yes ? '✓' : '×', { anchor: 'middle' }) + text(44, y + 5, n) + line(165, y, 225, y) + line(225, y, 225, 112);
  });
  facts += arrow(225, 112, 281, 112) + text(225, 213, missing.length ? 'A missing fact blocks the plan' : 'All prerequisites are present', { anchor: 'middle', size: 12 });
  let steps = text(0, 18, 'Follow the stored sequence');
  recipe.steps.forEach((step, i) => {
    const y = 51 + i * 47, done = i < s.done, current = !missing.length && i === s.done;
    if (i) steps += line(17, y - 32, 17, y - 14, `stroke="${muted}"`);
    steps += dot(17, y, 13, `fill="${done ? blue : current ? pale : 'none'}" stroke="${done || current ? blue : muted}"`) + `<text x="17" y="${y + 5}" text-anchor="middle" fill="${done ? 'white' : blue}" stroke="none" font-size="12">${done ? '✓' : i + 1}</text>` + text(43, y + 5, step, { size: 13, muted: missing.length > 0 || i > s.done });
  });
  return join(picture(facts, 'Each required ingredient and tool is checked against the current pantry'), picture(steps, 'The current position in the selected stored recipe'), 'These are written rules and stored actions. Nothing is trained or invented.');
}

function gameBoard(board, x, y, size, ghost = null) {
  let out = '';
  for (let k = 1; k < 3; k++) out += line(x + k * size, y, x + k * size, y + 3 * size, `stroke="${muted}"`) + line(x, y + k * size, x + 3 * size, y + k * size, `stroke="${muted}"`);
  board.forEach((v, i) => { if (v || ghost?.move === i) out += `<g opacity="${!v ? .45 : 1}">${text(x + (i % 3 + .5) * size, y + (Math.floor(i / 3) + .5) * size + size * .21, v || ghost.turn, { anchor: 'middle', size: size * .65 })}</g>`; });
  return out;
}
function minimaxValue(board, turn, left, cache) {
  const key = `${board.join('.')}:${turn}:${left}`;
  if (cache.has(key)) return cache.get(key);
  const end = winner(board);
  if (end) return end === 'O' ? 10 + left : end === 'X' ? -10 - left : 0;
  if (left <= 0) return 0;
  const values = board.flatMap((v, i) => v ? [] : [minimaxValue(board.map((x, k) => k === i ? turn : x), turn === 'O' ? 'X' : 'O', left - 1, cache)]);
  const value = turn === 'O' ? Math.max(...values) : Math.min(...values);
  cache.set(key, value);
  return value;
}
function game(d, selection) {
  const s = d.state, terminal = winner(s.board), empty = [4, 0, 2, 6, 8, 1, 3, 5, 7].filter(i => !s.board[i]);
  if (terminal) return join(picture(gameBoard(s.board, 67, 25, 62), 'The current finished game'), picture(text(160, 110, terminal === 'Draw' ? 'No empty squares. A draw.' : `${terminal} has three in a line.`, { anchor: 'middle' }), 'The terminal outcome stops the search'));
  const imagined = !s.pending, x = empty[0], position = imagined ? s.board.map((v, i) => i === x ? 'X' : v) : s.board;
  const key = `${position.join('.')}:${s.depth}`;
  if (d._replyKey !== key) { d._replyKey = key; d._replyTree = winner(position) ? { options: [], examined: 1 } : !imagined && d.replies ? d.replies : replyOptions(position, s.depth); }
  const replies = d._replyTree, options = replies.options, selected = index(selection, 'move', s.inspected ?? options[0]?.move ?? 0, 8);
  const candidate = options.find(o => o.move === selected) ?? options[0], shown = candidate ? [candidate, ...options.filter(o => o !== candidate)].slice(0, 3) : [];
  let board = text(160, 18, imagined ? `If X plays square ${x + 1}` : 'O considers each empty square', { anchor: 'middle', size: 13 }) + gameBoard(s.board, 67, 39, 58, imagined ? { move: x, turn: 'X' } : null);
  let tree = text(0, 18, 'O’s choice → X’s strongest reply', { size: 13 });
  const full = s.depth >= position.filter(v => !v).length;
  const scoreCache = new Map();
  shown.forEach((o, i) => {
    const y = 36 + i * 64, result = o.score > 0 ? 'O can win' : o.score < 0 ? 'X can win' : full ? 'Draw' : 'Unproven';
    const after = position.map((v, j) => j === o.move ? 'O' : v), replies = winner(after) || s.depth < 2 ? [] : after.flatMap((v, j) => v ? [] : [{ move: j, score: minimaxValue(after.map((v, k) => k === j ? 'X' : v), 'O', s.depth - 2, scoreCache) }]).sort((a, b) => a.score - b.score);
    tree += gameBoard(position, 0, y, 17, { move: o.move, turn: 'O' }) + arrow(59, y + 26, 80, y + 26);
    tree += replies.length ? gameBoard(after, 88, y, 17, { move: replies[0].move, turn: 'X' }) : text(112, y + 30, winner(after) ? 'End' : 'Stop', { anchor: 'middle', size: 12 });
    tree += arrow(149, y + 26, 170, y + 26) + text(184, y + 19, `Score ${o.score}`, { size: 14 }) + text(184, y + 39, result, { size: 12, muted: true });
  });
  if (!shown.length) tree += text(0, 110, winner(position) === 'X' ? 'X’s next move ends the game.' : 'No replies remain.');
  return join(picture(board, imagined ? 'A labeled possible X move from the current board' : 'The current board before the computer reply'), picture(tree, 'Candidate O moves and exact minimax scores at the selected look-ahead depth'), `O keeps the highest score after X chooses the lowest. ${replies.examined.toLocaleString()} positions examined.`, choose(shown.map(o => [`move:${o.move}`, `O in ${o.move + 1}`]), `move:${candidate?.move}`));
}

function puzzle(d) {
  const s = d.state, selected = s.selected, board = [...s.board], row = Math.floor(selected / 4), col = selected % 4, conflicts = sudokuConflicts(board);
  board[selected] = 0;
  const groups = [Array.from({ length: 4 }, (_, i) => row * 4 + i), Array.from({ length: 4 }, (_, i) => i * 4 + col), Array.from({ length: 4 }, (_, i) => Math.floor(row / 2) * 8 + Math.floor(col / 2) * 2 + Math.floor(i / 2) * 4 + i % 2)];
  let map = text(160, 18, `Selected cell: row ${row + 1}, column ${col + 1}`, { anchor: 'middle', size: 13 });
  s.board.forEach((v, i) => { const x = 66 + i % 4 * 47, y = 33 + Math.floor(i / 4) * 47, peer = groups.some(g => g.includes(i)); map += box(x, y, 45, 45, `fill="${i === selected ? pale : conflicts[i] ? '#ecd5dc' : 'none'}" stroke="${peer ? blue : muted}" stroke-width="${i === selected ? 2.5 : 1}"`) + text(x + 22, y + 29, v || (i === selected ? '?' : ''), { anchor: 'middle', size: 21 }); });
  let candidates = [1, 2, 3, 4], filter = text(0, 18, 'Rule out numbers already used');
  const stages = [['Start', []], ['Same row', groups[0]], ['Same column', groups[1]], ['Same block', groups[2]]];
  stages.forEach(([name, cells], k) => { const y = 52 + k * 49, before = [...candidates]; candidates = candidates.filter(n => !cells.some(i => board[i] === n)); filter += text(0, y + 4, name, { size: 12, muted: true }); for (let n = 1; n <= 4; n++) { const x = 137 + (n - 1) * 48, allowed = candidates.includes(n); filter += dot(x, y, 17, `stroke="${allowed ? blue : muted}" fill="${allowed && k === 3 ? pale : 'none'}" opacity="${allowed ? 1 : .35}"`) + text(x, y + 5, n, { anchor: 'middle', muted: !allowed }); if (!allowed && before.includes(n)) filter += line(x - 13, y + 13, x + 13, y - 13, `stroke="${red}"`); } });
  const possible = sudokuCandidates(board, selected);
  return join(picture(map, 'The same Sudoku with the selected cell and its row, column, and block highlighted'), picture(filter, 'Successive elimination of candidate numbers by the three Sudoku constraints'), possible.length === 1 ? `Only ${possible[0]} remains: a forced choice.` : possible.length ? `${possible.join(' or ')} still fit locally. Search may be needed to check the rest.` : 'Nothing fits here. An earlier entry must change.');
}

function learning(d, selection, vacuum = false) {
  const s = d.state, hazards = vacuum ? [] : [8, 12, 16], a = d.answer ?? trainGrid({ goal: +s.goal, walls: s.walls, hazards, hazardCost: s.penalty, episodes: s.episodes, seed: 3 + s.trained });
  const current = a.path[Math.min(s.move, a.path.length - 1)], inspected = index(selection, 'cell', current, 24), selected = s.walls.includes(inspected) ? current : inspected, values = a.Q[selected], best = values.indexOf(Math.max(...values));
  const directions = ['→', '↓', '←', '↑'], names = ['Right', 'Down', 'Left', 'Up'];
  const map = `<div class="mechanism-policy-grid" role="group" aria-label="Inspect the learned action values at a square">${a.Q.map((q, i) => `<button type="button" data-inspect="cell:${i}" aria-pressed="${i === selected}" aria-label="Inspect row ${Math.floor(i / 5) + 1}, column ${i % 5 + 1}" class="${s.walls.includes(i) ? 'wall' : hazards.includes(i) ? 'hazard' : ''}" ${s.walls.includes(i) ? 'disabled' : ''}>${s.walls.includes(i) ? '■' : i === +s.goal ? '★' : directions[q.indexOf(Math.max(...q))]}${i === current ? '<i aria-hidden="true"></i>' : ''}</button>`).join('')}</div>`;
  const max = Math.max(1, ...values.map(Math.abs)), zero = 192;
  let scores = text(0, 18, `Learned values at ${rc(selected, 5)}`);
  values.forEach((v, i) => { const y = 56 + i * 42, width = Math.abs(v) / max * 74; scores += text(0, y + 5, `${directions[i]} ${names[i]}`, { size: 13 }) + line(zero, y - 13, zero, y + 13, `stroke="${muted}"`) + line(zero, y, zero + (v >= 0 ? width : -width), y, `stroke-width="10" opacity="${i === best ? 1 : .25}"`) + text(313, y + 5, number(v, 2), { anchor: 'end', size: 13 }); });
  scores += text(0, 225, selected === +s.goal ? 'Goal: no next action is needed.' : `${names[best]} has the highest learned value.`, { size: 12 });
  const next = (() => { const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][best], x = selected % 5 + dx, y = Math.floor(selected / 5) + dy, n = y * 5 + x; return x < 0 || x >= 5 || y < 0 || y >= 5 || s.walls.includes(n) ? selected : n; })();
  const reward = next === +s.goal ? 20 : hazards.includes(next) ? -s.penalty : -.3;
  const foot = selected === +s.goal ? `${s.episodes} practice attempts. The star ends the route.` : `${s.episodes} practice attempts · Next reward: ${number(reward)} · Values estimate rewards over the whole route.`;
  return join(map, picture(scores, 'The four actual Q values for the selected square; the largest determines the next action'), foot);
}

function temperature(d) {
  const s = d.state, model = d.model ?? trainThermostat(s.cost), period = +s.period, chosen = thermostatDecision(model, period, s.cost), other = thermostatDecision(model, period, s.cost, true);
  const choices = [chosen.on ? other : chosen, chosen.on ? chosen : other], q = model.Q?.[period * 17 + chosen.before - 12];
  let branch = text(160, 18, `${String(period * 2).padStart(2, '0')}:00 · starts at ${chosen.before}°`, { anchor: 'middle' }) + text(35, 118, `${chosen.before}°`, { size: 29 });
  choices.forEach((c, i) => { const y = 70 + i * 93; branch += arrow(97, 109, 164, y) + text(185, y - 16, c.on ? 'Heat on' : 'Heat off', { size: 13 }) + text(185, y + 15, `${c.after}°`, { size: 29 }) + text(185, y + 37, `${c.error}° from target`, { size: 11, muted: true }); });
  branch += text(160, 225, `Comfort target: ${chosen.target}°`, { anchor: 'middle', size: 13 });
  let decision = text(0, 18, 'Learned value includes later periods');
  choices.forEach((c, i) => { const y = 61 + i * 90; decision += text(0, y, c.on ? 'Heat on' : 'Heat off') + text(310, y, q ? number(q[i], 2) : '—', { anchor: 'end', size: 23 }) + text(0, y + 27, `Now: −${c.error} comfort − ${number(c.energy)} energy = ${number(c.score)}`, { size: 12, muted: true }); if (c.on === chosen.on) decision += line(0, y + 38, 310, y + 38, 'stroke-width="2"'); });
  decision += text(0, 225, `Choose heat ${chosen.on ? 'on' : 'off'}: highest learned value.`, { size: 12 });
  return join(picture(branch, 'Both heating actions start from the same current temperature'), picture(decision, 'Actual learned action values and the separate immediate comfort and energy penalties'), 'Practice updates these two values from the reward now and the value of the following state.');
}

export const mechanisms = {
  'faster-route': route, deliveries, laundry,
  suitcase: (d, selection) => packing(d, selection),
  'small-room': (d, selection) => packing(d, selection, true),
  pantry, 'board-game': game, puzzle,
  vacuum: (d, selection) => learning(d, selection, true),
  'game-character': (d, selection) => learning(d, selection), temperature,
};
