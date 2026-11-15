import { svg, label, arrow } from './shared.js';
import { astar, travellingSalesman, routeLength, scheduleJobs, packRectangles, winner, sudokuCandidates, sudokuConflicts, trainGrid, trainThermostat, random } from '../models.js';
import { routeTrace, deliveryPoints, scheduleProblems, replyOptions, thermostatDecision } from '../demos/planning.js';

const ink = '#3549d5', pale = '#e3e9fa', grey = '#a4adc7', red = '#a35a68', rose = '#efdee1';
const text = (x, y, value, opts = {}) => label(x, y, value, { size: 22, ...opts });
const rect = (x, y, w, h, attrs = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
const line = (x, y, xx, yy, attrs = '') => `<path d="M${x} ${y}L${xx} ${yy}" ${attrs}/>`;
const circle = (x, y, r, attrs = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
const scene = (body, description, viewBox = '0 0 520 260') => `<div class="walk-plan">${svg(body, description, viewBox)}</div>`;
const step = (title, description, body, alt, viewBox) => ({ title, text: description, visual: scene(body, alt ?? description, viewBox) });
const cross = (x, y, r = 8) => `<g stroke="${red}" stroke-width="3">${line(x - r, y - r, x + r, y + r)}${line(x - r, y + r, x + r, y - r)}</g>`;
const star = (x, y) => text(x, y + 9, '★', { anchor: 'middle', size: 30 });

function gridMap({ width = 8, height = 6, walls = [], hazards = [], goal = width * height - 1, visited = [], path = [], current = null, policy = null, highlight = null, plain = false }) {
  const size = Math.min(width === 5 ? 44 : 36, 220 / height), ox = (520 - width * size) / 2, oy = (260 - height * size) / 2, xy = n => [ox + (n % width + .5) * size, oy + (Math.floor(n / width) + .5) * size];
  let body = '';
  for (let n = 0; n < width * height; n++) {
    const [x, y] = xy(n), blocked = walls.includes(n), hazard = hazards.includes(n);
    body += rect(x - size / 2 + 1, y - size / 2 + 1, size - 2, size - 2, `fill="${blocked ? '#56617f' : hazard ? rose : visited.includes(n) ? pale : 'none'}" stroke="${grey}" stroke-opacity=".6"`);
    if (hazard) body += cross(x, y, 5);
    if (policy && !blocked && n !== goal) body += `<g opacity=".55">${text(x, y + 8, ['→', '↓', '←', '↑'][policy[n]], { anchor: 'middle', size: 22 })}</g>`;
  }
  if (path.length > 1) body += `<path d="${path.map((n, i) => `${i ? 'L' : 'M'}${xy(n).join(' ')}`).join(' ')}" stroke="${ink}" stroke-width="4" stroke-opacity="${plain ? .35 : .8}"/>`;
  const [sx, sy] = xy(0), [gx, gy] = xy(goal);
  body += circle(sx, sy, 6, `fill="${ink}" stroke="var(--card-paper)" stroke-width="2"`) + star(gx, gy);
  if (current != null) { const [x, y] = xy(current); body += circle(x, y, size * .35, `fill="none" stroke-width="3"`); }
  if (highlight != null) { const [x, y] = xy(highlight); body += rect(x - size / 2 + 1, y - size / 2 + 1, size - 2, size - 2, 'stroke-width="3"'); }
  return { body, xy, ox, oy, size };
}

function route(d) {
  const s = d.state, a = d.answer ?? astar(8, 6, s.walls), trace = d.trace ?? routeTrace(8, 6, s.walls), position = Math.min(Math.max(0, s.step - 1), trace.length - 1), frame = trace[position];
  const first = gridMap({ walls: s.walls }), [sx, sy] = first.xy(0), [gx, gy] = first.xy(47);
  const input = first.body + text(25, 52, 'Start', { size: 20 }) + arrow(90, 49, sx - 20, sy) + text(410, 226, 'Finish', { size: 20 }) + arrow(405, 217, gx + 19, gy);
  const next = trace[Math.min(position + 1, trace.length - 1)]?.current ?? 0;
  const choice = gridMap({ walls: s.walls, visited: frame?.visited ?? [], current: frame?.current ?? 0, highlight: next });
  const middle = trace[Math.min(trace.length - 1, Math.max(position, Math.floor(trace.length * .65)))];
  const explore = gridMap({ walls: s.walls, visited: middle?.visited ?? [], current: middle?.current ?? 0 });
  const result = gridMap({ walls: s.walls, path: a.path, visited: a.path.length ? [] : a.visited });
  return { steps: [
    step('Mark start and finish', 'Reach the star without crossing any of the blocked squares.', input),
    step('Choose somewhere to look', 'The search favours nearby choices that seem closer to the finish, while remembering how far it has already travelled.', choice.body),
    step('Try the other openings', 'When a wall gets in the way, the search checks other openings; the shaded squares show places it has examined.', explore.body),
    step(a.path.length ? 'Keep the shortest route' : 'Recognise a blocked route', a.path.length ? `The connected route reaches the star in ${a.path.length - 1} moves; unnecessary detours are left out.` : 'Every reachable opening has been checked, but none reaches the star.', result.body),
  ], caveat: 'This is a search through a supplied map. It does not learn traffic patterns.' };
}

function tourPicture(points, order = [], { faint = [], faded = false } = {}) {
  const xy = n => [30 + points[n][0] * 455, 16 + points[n][1] * 210];
  const path = list => list.map((n, i) => `${i ? 'L' : 'M'}${xy(n).join(' ')}`).join(' ');
  let body = faint.length ? `<path d="${path(faint)}" stroke="${grey}" stroke-width="2" stroke-dasharray="5 5"/>` : '';
  if (order.length) body += `<path d="${path(order)}" stroke-width="3" opacity="${faded ? .4 : 1}"/>`;
  points.forEach((p, n) => { const [x, y] = xy(n); body += circle(x, y, 16, `fill="var(--card-paper,#fffdf6)"`) + text(x, y + 7, n || 'D', { anchor: 'middle', size: 20 }); });
  return body;
}
function deliveries(d) {
  const s = d.state, points = deliveryPoints(s.stops, s.seed), best = d.answer ?? travellingSalesman(points);
  const trial = [0, ...s.order, ...Array.from({ length: s.stops }, (_, i) => i + 1).filter(n => !s.order.includes(n)), 0];
  const minutes = Math.round(routeLength(points, trial) * 28), shortest = Math.round(best.cost * 28);
  return { steps: [
    step('Visit every delivery stop', 'The trip starts at the depot, visits every numbered stop, and must come back home.', tourPicture(points) + text(260, 254, 'D = depot', { anchor: 'middle', size: 20 })),
    step('Try an order of stops', 'The search joins the stops in an order and adds up the whole trip, including the journey home.', tourPicture(points, trial) + text(260, 254, `${minutes} minutes for this order`, { anchor: 'middle', size: 20 })),
    step('Keep the shortest trip', 'Trying other orders can shorten the trip even though every stop stays in exactly the same place.', tourPicture(points, best.order, { faint: trial }) + text(260, 254, `${shortest} minutes for the shortest order`, { anchor: 'middle', size: 20 })),
  ], caveat: 'This small search checks possible trips. Its minutes use straight-line distance, not real roads or traffic.' };
}

function washPicture(jobs, placements, off, { available = false, conflicts = false } = {}) {
  const x = 145, unit = 34, times = [0, 2, 4, 6, 8, 10];
  let body = times.map(t => text(x + t * unit, 24, t + 8, { anchor: 'middle', size: 20, muted: true })).join('');
  jobs.forEach((job, i) => {
    const y = 44 + i * 69, p = placements?.find(p => p.name === job.name);
    body += text(16, y + 29, job.name, { size: 22 }) + line(x, y + 20, x + 340, y + 20, `stroke="${grey}"`);
    if (available) body += rect(x + job.earliest * unit, y, (job.latest - job.earliest) * unit, 40, `fill="${pale}" stroke="none"`);
    for (const t of off) body += rect(x + t * unit, y, unit, 40, `fill="${rose}" stroke="none"`);
    if (p) {
      const length = Math.max(0, Math.min(p.duration, 10 - p.start));
      body += rect(x + p.start * unit, y + 3, length * unit, 34, `fill="${pale}" stroke-width="2"`) + text(x + (p.start + length / 2) * unit, y + 28, `${p.duration}h`, { anchor: 'middle', size: 20 });
      if (conflicts) for (let t = p.start; t < Math.min(10, p.start + p.duration); t++) {
        const clash = t < job.earliest || t >= job.latest || off.includes(t) || placements.some(q => q !== p && q.machine === p.machine && t >= q.start && t < q.start + q.duration);
        if (clash) body += rect(x + t * unit + 1, y + 2, unit - 2, 36, `fill="${rose}" fill-opacity=".75" stroke="${red}"`) + cross(x + (t + .5) * unit, y + 20, 6);
      }
      if (conflicts && p.start + p.duration > 10) body += `<g color="${red}">${arrow(x + 340, y + 20, 507, y + 20)}</g>`;
      if (!available && placements.some(q => q.machine !== 0)) body += text(95, y + 28, `M${p.machine + 1}`, { size: 20, muted: true });
    }
  });
  return body;
}
function laundry(d) {
  const s = d.state, jobs = d.inspection.jobs, off = s.maintenance ? [4, 5] : [], answer = scheduleJobs(jobs, +s.machines, 10, off);
  const manual = s.manual && d.inspection.placements;
  const trial = manual || jobs.map(j => ({ ...j, start: j.earliest, machine: 0 })), clashes = scheduleProblems(jobs, trial, +s.machines, off), keep = manual && !clashes.length;
  const final = keep ? trial : answer.solution;
  return { steps: [
    step('Find enough free time', 'Each person needs one uninterrupted turn; the pale stretches show when that person is available.', washPicture(jobs, null, off, { available: true })),
    step(manual ? 'Check your chosen start times' : clashes.length ? 'Spot the competing washes' : 'Check the trial starts', clashes.length ? manual ? 'One or more chosen washes breaks the availability, machine, or maintenance rules; those placements need to change.' : 'These trial starts compete for the same machine or overlap maintenance, so they cannot all stay here.' : manual ? 'Your chosen starts already fit the rules, so none needs to move.' : 'These trial starts already fit the rules, so none needs to move.', washPicture(jobs, trial, off, { available: true, conflicts: true })),
    step(keep ? 'Keep a schedule that fits' : final ? 'Move washes until they fit' : 'Say when nothing fits', keep ? 'These chosen start times give every wash its own uninterrupted turn.' : final ? 'The search tries different start times and available machines until every wash has its own uninterrupted turn.' : 'No complete schedule fits these available times, machine limits, and maintenance breaks.', washPicture(jobs, final, off, { available: !final }) + (!final ? text(260, 253, 'No complete schedule', { anchor: 'middle', size: 20 }) : '')),
  ], caveat: 'This checks written scheduling rules; it does not learn people’s habits or decide what is fairest.' };
}

const luggage = [{ name: 'Shirts', w: 3, h: 2 }, { name: 'Shoes', w: 2, h: 2 }, { name: 'Towel', w: 3, h: 1 }, { name: 'Bottle', w: 1, h: 3 }, { name: 'Pouch', w: 2, h: 1 }, { name: 'Book', w: 1, h: 2 }];
function packedGrid(width, height, blocked, placements = [], { ox = null, size = null, rejected = null } = {}) {
  size ??= Math.min(36, 205 / height, 250 / Math.max(width / 2, (rejected?.x + rejected?.w || width) - width / 2)); ox ??= (520 - width * size) / 2;
  const oy = (260 - height * size) / 2;
  let body = '';
  for (let n = 0; n < width * height; n++) body += rect(ox + n % width * size, oy + Math.floor(n / width) * size, size, size, `fill="${blocked.includes(n) ? '#deded5' : 'none'}" stroke="${grey}" stroke-opacity=".55"`);
  placements.forEach(p => {
    const x = ox + p.x * size, y = oy + p.y * size, cx = x + p.w * size / 2, cy = y + p.h * size / 2;
    body += rect(x + 2, y + 2, p.w * size - 4, p.h * size - 4, `fill="${pale}" stroke-width="2"`);
    const narrow = p.w * size < 76;
    body += `<g ${narrow ? `transform="rotate(-90 ${cx} ${cy})"` : ''}>${text(cx, cy + 7, p.name, { anchor: 'middle', size: 20 })}</g>`;
  });
  if (rejected) {
    const x = ox + rejected.x * size, y = oy + rejected.y * size;
    body += rect(x + 2, y + 2, rejected.w * size - 4, rejected.h * size - 4, `fill="${rose}" fill-opacity=".7" stroke="${red}" stroke-width="2" stroke-dasharray="5 4"`) + cross(x + rejected.w * size / 2, y + rejected.h * size / 2, 13);
  }
  return body;
}
function packing(d, room = false) {
  const s = d.state, w = room ? 8 : s.width, h = room ? 6 : 5, blocked = room ? Array.from({ length: 6 }, (_, y) => y * 8 + s.door) : [];
  const items = room ? [{ name: 'Sofa', w: s.sofa, h: 2 }, { name: 'Desk', w: 2, h: 1 }, { name: 'Table', w: 2, h: 2 }, { name: 'Shelf', w: 1, h: 3 }] : s.items.map(i => luggage[i]);
  const key = JSON.stringify([w, h, items, s.rotate, blocked]);
  if (d._walkPackingKey !== key) { d._walkPackingKey = key; d._walkPacking = packRectangles(w, h, items, { rotate: s.rotate, blocked }); }
  const answer = d._walkPacking;
  let inventory = '';
  items.forEach((p, i) => {
    const x = 17 + i % 2 * 110, y = 17 + Math.floor(i / 2) * 78, unit = Math.min(14, 90 / p.w), cx = x + p.w * unit / 2, cy = y + p.h * unit / 2;
    inventory += rect(x, y, p.w * unit, p.h * unit, `fill="${pale}"`) + `<g ${p.w * unit < 38 ? `transform="rotate(-90 ${cx} ${cy})"` : ''}>${text(cx, cy + 6, `${p.w}×${p.h}`, { anchor: 'middle', size: 20 })}</g>` + text(x, y + 63, p.name, { size: 20 });
  });
  inventory += packedGrid(w, h, blocked, [], { ox: 260, size: Math.min(230 / w, 180 / h) });
  if (!items.length) inventory += text(28, 115, 'No items', { size: 22 });
  const first = answer.placements?.[0] ?? (items[0] ? { ...items[0], x: 0, y: 0 } : null), second = items.find(p => p.name !== first?.name);
  const rejected = room && first ? { ...items[0], x: s.door, y: 0 } : second && first ? { ...second, x: first.x, y: first.y } : first ? { ...first, x: w - 1, y: 0 } : null;
  const failed = packedGrid(w, h, blocked, !room && first ? [first] : [], { rejected });
  const result = packedGrid(w, h, blocked, answer.placements ?? []);
  return { steps: [
    step(room ? 'Measure pieces and walking space' : 'Keep the real item sizes', room ? 'Furniture keeps its size, and the shaded strip must stay clear for walking.' : 'Each item keeps its width and height; the case sets how much space is available.', inventory),
    step(room ? 'Reject a blocked walkway' : items.length > 1 ? 'Reject two overlapping items' : 'Stay inside the case', !items.length ? 'There is nothing to place yet.' : room ? 'This trial position covers the walkway, so the sofa cannot stay here.' : items.length > 1 ? 'Two items cannot use the same squares, so this trial position is rejected.' : 'An item cannot stick out of the case, even when some space inside is empty.', failed),
    step(answer.placements ? 'Try places until everything fits' : 'Explain why the search stopped', answer.placements ? s.rotate ? 'The search tries other positions and rotations until every item fits without breaking a rule.' : 'The search tries other positions until every item fits, without turning any of them.' : answer.capped ? 'The search reached its limit; that does not prove a fitting arrangement is impossible.' : 'No complete arrangement fits these shapes and rules; having enough total area is not always enough.', result + (!answer.placements ? text(260, 250, answer.capped ? 'Search stopped' : 'No fitting arrangement', { anchor: 'middle', size: 20 }) : '')),
  ], caveat: 'This tries possibilities using rigid, flat rectangles. It does not learn how real objects bend or judge how a room looks.' };
}

const recipes = [
  { needs: ['Pasta', 'Tomatoes', 'Pan'], steps: ['Boil water', 'Cook pasta', 'Simmer tomatoes', 'Combine'] },
  { needs: ['Eggs', 'Cheese', 'Pan'], steps: ['Beat eggs', 'Heat pan', 'Cook eggs', 'Add cheese and fold'] },
  { needs: ['Rice', 'Beans', 'Pan'], steps: ['Cook rice', 'Warm beans', 'Combine'] },
  { needs: ['Tomatoes', 'Cheese', 'Oven'], steps: ['Heat oven', 'Fill tomatoes with cheese', 'Bake'] },
  { needs: ['Beans', 'Tomatoes'], steps: ['Drain beans', 'Chop tomatoes', 'Mix'] },
];
function ingredient(name, x, y) {
  if (name === 'Tomatoes') return circle(x, y, 25) + `<path d="M${x - 13} ${y - 23}l13 6 14-8m-14 8 2-15"/>`;
  if (name === 'Pan') return `<ellipse cx="${x - 7}" cy="${y}" rx="28" ry="18"/>${line(x + 20, y, x + 50, y - 12, 'stroke-width="5"')}`;
  if (name === 'Eggs') return `<path d="M${x} ${y - 30}C${x - 18} ${y - 30} ${x - 34} ${y + 28} ${x} ${y + 29}C${x + 34} ${y + 28} ${x + 18} ${y - 30} ${x} ${y - 30}Z"/>`;
  if (name === 'Cheese') return `<path d="M${x - 30} ${y + 20}v-21l51-24 8 45Z M${x - 30} ${y - 1}h59"/>${circle(x - 4, y + 10, 4)}${circle(x + 16, y + 9, 3)}`;
  if (name === 'Oven') return rect(x - 30, y - 32, 60, 64) + rect(x - 22, y - 11, 44, 32) + circle(x - 15, y - 23, 3) + circle(x + 15, y - 23, 3);
  let bowl = `<path d="M${x - 32} ${y - 8}Q${x - 25} ${y + 29} ${x} ${y + 29}Q${x + 25} ${y + 29} ${x + 32} ${y - 8}Z"/>`;
  if (name === 'Pasta') return bowl + Array.from({ length: 4 }, (_, i) => `<path d="M${x - 20 + i * 13} ${y - 7}q-9-12 0-19"/>`).join('');
  return bowl + Array.from({ length: 7 }, (_, i) => `<ellipse cx="${x - 22 + i % 4 * 14}" cy="${y - 17 - Math.floor(i / 4) * 13}" rx="${name === 'Rice' ? 5 : 7}" ry="${name === 'Rice' ? 2 : 4}" transform="rotate(-25 ${x - 22 + i % 4 * 14} ${y - 17 - Math.floor(i / 4) * 13})"/>`).join('');
}
function pantry(d) {
  const s = d.state, recipe = recipes[s.recipe], missing = recipe.needs.filter(n => !s.available.includes(n));
  let inputs = '', check = '';
  recipe.needs.forEach((name, i) => {
    const x = 90 + i * (340 / Math.max(1, recipe.needs.length - 1)), yes = s.available.includes(name);
    inputs += ingredient(name, x, 95) + text(x, 158, name, { anchor: 'middle' });
    check += `<g opacity="${yes ? 1 : .35}">${ingredient(name, x, 70)}</g>` + text(x, 130, name, { anchor: 'middle', size: 20 }) + (yes ? text(x + 35, 42, '✓', { size: 25 }) : cross(x + 35, 42, 10)) + arrow(x, 148, 260, 205);
  });
  check += text(260, 242, missing.length ? 'Something is missing' : 'Everything needed is present', { anchor: 'middle', size: 22 });
  let plan = '';
  recipe.steps.forEach((name, i) => {
    const x = 55 + i * 410 / Math.max(1, recipe.steps.length - 1), done = i < s.done, words = name.split(' '), lines = [];
    for (const word of words) { if (!lines.length || `${lines.at(-1)} ${word}`.length > 13) lines.push(word); else lines[lines.length - 1] += ` ${word}`; }
    if (i) plan += arrow(x - 410 / Math.max(1, recipe.steps.length - 1) + 25, 96, x - 29, 96);
    plan += circle(x, 96, 22, `fill="${done ? pale : 'none'}" stroke-width="${i === s.done && !missing.length ? 3 : 1.5}" opacity="${missing.length ? .4 : 1}"`) + text(x, 104, done ? '✓' : i + 1, { anchor: 'middle', size: 22 });
    lines.forEach((part, j) => { plan += text(x, 150 + j * 26, part, { anchor: 'middle', size: 20, muted: missing.length > 0 }); });
  });
  return { steps: [
    step('Check the recipe’s needs', 'This recipe has a written list of required ingredients and equipment.', inputs),
    step('Check every required item', missing.length ? `The plan cannot begin yet: ${missing.join(' and ')} ${missing.length > 1 ? 'are' : 'is'} missing.` : 'All the required items are present, so the prepared plan can begin.', check),
    step('Follow the prepared steps', missing.length ? 'The sequence stays blocked until the missing ingredients or equipment are added.' : 'The plan follows these stored actions in order; it does not invent a new recipe.', plan),
  ], caveat: 'This is a small rule-based plan library, not a trained cook or a language model.' };
}

function gameBoard(board, { ghost = null, focus = null, win = false } = {}) {
  const x = 155, y = 25, size = 70;
  let body = '';
  for (let k = 1; k < 3; k++) body += line(x + k * size, y, x + k * size, y + 3 * size, `stroke="${grey}"`) + line(x, y + k * size, x + 3 * size, y + k * size, `stroke="${grey}"`);
  board.forEach((v, i) => { const cx = x + (i % 3 + .5) * size, cy = y + (Math.floor(i / 3) + .5) * size; if (v || ghost?.move === i) body += `<g opacity="${v ? 1 : .45}">${text(cx, cy + 15, v || ghost.turn, { anchor: 'middle', size: 45 })}</g>`; if (focus === i) body += circle(cx, cy, 29, 'stroke-width="3"'); });
  if (win) {
    const run = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]].find(a => board[a[0]] && a.every(i => board[i] === board[a[0]]));
    if (run) body += line(x + (run[0] % 3 + .5) * size, y + (Math.floor(run[0] / 3) + .5) * size, x + (run[2] % 3 + .5) * size, y + (Math.floor(run[2] / 3) + .5) * size, 'stroke-width="5" stroke-opacity=".5"');
  }
  return body;
}
function gameValue(board, turn, depth, cache) {
  const end = winner(board); if (end) return end === 'O' ? 10 + depth : end === 'X' ? -10 - depth : 0; if (!depth) return 0;
  const key = `${board.join('.')}:${turn}:${depth}`; if (cache.has(key)) return cache.get(key);
  const values = board.flatMap((v, i) => v ? [] : [gameValue(board.map((x, j) => i === j ? turn : x), turn === 'O' ? 'X' : 'O', depth - 1, cache)]), value = turn === 'O' ? Math.max(...values) : Math.min(...values);
  cache.set(key, value); return value;
}
function game(d) {
  const show = (title, description, body) => step(title, description, body, undefined, '120 0 280 260');
  const s = d.state, terminal = winner(s.board), empty = [4, 0, 2, 6, 8, 1, 3, 5, 7].filter(i => !s.board[i]);
  if (terminal) return { steps: [
    show('Read the finished board', 'The current marks show where both players have already moved.', gameBoard(s.board)),
    show('Check how play ends', terminal === 'Draw' ? 'Every square is filled, and neither player has a line of three.' : `${terminal} has three marks in a line, so this position ends the game.`, gameBoard(s.board, { win: true })),
    show('Stop choosing new moves', terminal === 'Draw' ? 'The result is a draw; there is no next move to search for.' : `The result is a win for ${terminal}; there is no next move to search for.`, gameBoard(s.board, { win: true })),
  ], caveat: 'The computer searches future moves; it does not learn from past games.' };
  const imagined = !s.pending, x = empty[0], base = imagined ? s.board.map((v, i) => i === x ? 'X' : v) : s.board, key = `${base.join('.')}:${s.depth}`;
  if (d._walkGameKey !== key) { d._walkGameKey = key; d._walkGame = winner(base) ? { options: [] } : replyOptions(base, s.depth); }
  const options = d._walkGame.options, best = options[0], trial = options.find(o => o.move === s.inspected) ?? options.at(-1) ?? best;
  if (!best) return { steps: [
    show('Read the current board', 'The empty squares are the places where X could move next.', gameBoard(s.board)),
    show('Imagine the next move', 'This possible X move completes a line of three.', gameBoard(base, { focus: x, win: true })),
    show('Notice the immediate win', 'There is no O reply after a winning move has ended the game.', gameBoard(base, { win: true })),
  ], caveat: 'The pale example move is a preview; it does not change your game.' };
  const after = base.map((v, i) => i === trial.move ? 'O' : v), cache = new Map(), responses = winner(after) || s.depth < 2 ? [] : after.flatMap((v, i) => v ? [] : [{ move: i, value: gameValue(after.map((x, j) => i === j ? 'X' : x), 'O', s.depth - 2, cache) }]).sort((a, b) => a.value - b.value);
  const response = responses[0], safe = base.map((v, i) => i === best.move ? 'O' : v);
  return { steps: [
    show('Read the current board', 'You play X and the computer plays O; empty squares are the available moves.', gameBoard(s.board)),
    show('Imagine one possible reply', imagined ? `Imagine X in square ${x + 1}; the pale O then shows one possible computer reply.` : 'The pale O is a trial move, not a move the computer has committed to yet.', gameBoard(base, { ghost: { move: trial.move, turn: 'O' }, focus: trial.move })),
    show('Look at the strongest response', response ? 'The search also imagines X’s strongest reply, checking whether the trial move leaves an easy opportunity for the opponent.' : winner(after) ? 'This trial move ends the game immediately, so there is no further reply.' : 'The chosen look-ahead stops here; it has not checked what X might do next.', gameBoard(after, { ghost: response ? { move: response.move, turn: 'X' } : null, focus: response?.move, win: true })),
    show('Choose the strongest available move', s.depth >= base.filter(v => !v).length ? 'The computer keeps the move that holds up best when both players choose their strongest replies.' : 'The computer chooses from the outcomes it checked; a short look ahead can miss a danger farther on.', gameBoard(safe, { focus: best.move, win: true })),
  ], caveat: 'This searches possible moves instead of training a model. Preview moves do not change your board.' };
}

function puzzlePicture(board, selected, { peers = [], candidates = null, possible = [], conflicts = [] } = {}) {
  const size = 47, x = 95, y = 35;
  let body = '';
  board.forEach((v, i) => { const xx = x + i % 4 * size, yy = y + Math.floor(i / 4) * size; body += rect(xx, yy, size, size, `fill="${conflicts[i] ? rose : peers.includes(i) ? pale : 'none'}" stroke="${grey}"`) + (v ? text(xx + size / 2, yy + 33, v, { anchor: 'middle', size: 29 }) : ''); });
  body += line(x + 2 * size, y, x + 2 * size, y + 4 * size, 'stroke-width="3"') + line(x, y + 2 * size, x + 4 * size, y + 2 * size, 'stroke-width="3"') + rect(x + selected % 4 * size + 2, y + Math.floor(selected / 4) * size + 2, size - 4, size - 4, 'stroke-width="3"');
  if (candidates) candidates.forEach((n, i) => { const xx = 395, yy = 45 + i * 56, yes = possible.includes(n); body += circle(xx, yy, 22, `fill="${yes ? pale : 'none'}" stroke="${yes ? ink : grey}"`) + text(xx, yy + 8, n, { anchor: 'middle', size: 26, muted: !yes }); if (!yes) body += cross(xx, yy, 17); });
  else if (possible.length) {
    const yy = 130, gap = 65, start = 397 - (possible.length - 1) * gap / 2;
    possible.forEach((n, i) => { body += circle(start + i * gap, yy, 23, `fill="${pale}"`) + text(start + i * gap, yy + 9, n, { anchor: 'middle', size: 28 }); });
    body += arrow(345, yy, 300, yy);
  }
  return body;
}
function puzzle(d) {
  const s = d.state, selected = s.selected, row = Math.floor(selected / 4), col = selected % 4, empty = [...s.board]; empty[selected] = 0;
  const peers = s.board.map((_, i) => i).filter(i => i !== selected && (Math.floor(i / 4) === row || i % 4 === col || Math.floor(i / 8) === Math.floor(row / 2) && Math.floor(i % 4 / 2) === Math.floor(col / 2))), possible = sudokuCandidates(empty, selected), conflicts = sudokuConflicts(s.board);
  const output = possible.length === 1 && !conflicts.some(Boolean) ? empty.map((v, i) => i === selected ? possible[0] : v) : empty;
  return { steps: [
    step('Focus on one square', 'This square must follow the same row, column, and small-block rules as every other square.', puzzlePicture(s.board, selected)),
    step('Remove numbers already nearby', 'A number already in this row, column, or small block cannot be used again in the chosen square.', puzzlePicture(empty, selected, { peers, candidates: [1, 2, 3, 4], possible })),
    step(conflicts.some(Boolean) ? 'Correct the conflicting entry' : possible.length === 1 ? 'Use the only remaining number' : 'Check the remaining choices', conflicts.some(Boolean) ? 'Another entry breaks a rule; correct the highlighted conflict before continuing.' : possible.length === 1 ? `Only ${possible[0]} remains, so this choice is forced by the rules.` : possible.length ? `${possible.join(' or ')} still fit locally; the search must try a choice and check whether the rest can be completed.` : 'No number fits here; an earlier entry must change.', puzzlePicture(output, selected, { possible: possible.length > 1 ? possible : [], conflicts })),
  ], caveat: 'This uses written puzzle rules and tries possibilities. A choice that fits nearby can still fail elsewhere.' };
}

// Replay only the first real training attempt, using the model's exact seed and update rule.
export function firstGridAttempt(state, hazards) {
  if (!state.episodes) return [];
  const rng = random(3 + state.trained), q = Array.from({ length: 25 }, () => [0, 0, 0, 0]), path = [0];
  let current = 0;
  for (let t = 0; t < 90 && current !== +state.goal; t++) {
    const action = rng() < .53 ? Math.floor(rng() * 4) : q[current].indexOf(Math.max(...q[current]));
    const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][action], x = current % 5 + dx, y = Math.floor(current / 5) + dy, cell = y * 5 + x;
    const next = x < 0 || x >= 5 || y < 0 || y >= 5 || state.walls.includes(cell) ? current : cell, reward = next === +state.goal ? 20 : hazards.includes(next) ? -state.penalty : -.3;
    q[current][action] += .25 * (reward + (next === +state.goal ? 0 : .94 * Math.max(...q[next])) - q[current][action]);
    current = next; path.push(current);
  }
  return path;
}
function learning(d, vacuum = false) {
  const s = d.state, hazards = vacuum ? [] : [8, 12, 16], a = d.answer ?? trainGrid({ goal: +s.goal, walls: s.walls, hazards, hazardCost: s.penalty, episodes: s.episodes, seed: 3 + s.trained }), first = firstGridAttempt(s, hazards), policy = a.Q.map(q => q.indexOf(Math.max(...q)));
  const active = a.path[Math.min(s.move, Math.max(0, a.path.length - 2))], action = policy[active], names = ['right', 'down', 'left', 'up'];
  const base = { width: 5, height: 5, walls: s.walls, hazards, goal: +s.goal }, input = gridMap(base), practice = gridMap({ ...base, path: first, plain: true, current: first.at(-1) }), choice = gridMap({ ...base, policy, current: active }), final = gridMap({ ...base, path: a.path, current: a.reached ? null : a.path.at(-1) });
  const [cx, cy] = choice.xy(active), [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][action];
  choice.body += `<g stroke-width="3">${arrow(cx, cy, cx + dx * 24, cy + dy * 24)}</g>`;
  const show = (title, description, body) => step(title, description, body, undefined, '100 0 320 260');
  return { steps: [
    show('Reach the marked goal', vacuum ? 'Reach the dirty square marked with a star without passing through furniture.' : 'Reach the star while avoiding the crossed hazard squares.', input.body),
    show(s.episodes ? 'Learn through trial and error' : 'Start without any practice', s.episodes ? 'This was the first practice attempt; reaching the goal earns a reward, while hazards and unnecessary moves bring penalties.' : 'Without practice, every direction begins equally preferred; the tie is broken by trying right.', practice.body),
    show('Prefer a promising next move', s.episodes ? `Practice has changed the preferred directions; from the circled square, the learned next choice is ${names[action]}.` : 'No experience has changed the choices yet, so those arrows still follow the initial tie-breaking rule.', choice.body),
    show(a.reached ? 'Follow the learned route' : 'Notice a route getting stuck', a.reached ? 'Following the preferred directions now reaches the goal.' : 'These choices get stuck; changing the rewards or adding practice can change the learned route.', final.body),
  ], caveat: vacuum ? 'The vacuum learns to reach one dirty square, not to clean the whole room.' : 'Practice happens in this tiny supplied world. It does not teach general game-playing skills.' };
}

function thermometer(x, y, temperature, target, { selected = false, faded = false, caption = '' } = {}) {
  const height = 122, level = (temperature - 12) / 16 * height, targetY = y + height - (target - 12) / 16 * height;
  let body = `<g opacity="${faded ? .35 : 1}">${rect(x - 9, y, 18, height, 'rx="9"')}${rect(x - 5, y + height - level, 10, level, `fill="${ink}" stroke="none"`)}${circle(x, y + height, 15, `fill="${ink}"`)}${line(x - 30, targetY, x + 35, targetY, `stroke="${grey}" stroke-dasharray="4 4"`)}${text(x + 31, y + 75, `${temperature}°`, { size: 36 })}${caption ? text(x, y + height + 42, caption, { anchor: 'middle', size: 22 }) : ''}</g>`;
  if (selected) body += circle(x + 110, y + 69, 15, `fill="${pale}"`) + text(x + 110, y + 77, '✓', { anchor: 'middle', size: 22 });
  return body;
}
function temperature(d) {
  const s = d.state, m = d.model ?? trainThermostat(s.cost), period = +s.period, chosen = thermostatDecision(m, period, s.cost), other = thermostatDecision(m, period, s.cost, true), off = chosen.on ? other : chosen, on = chosen.on ? chosen : other;
  const targetY = 157 - (chosen.target - 12) / 16 * 122;
  const start = thermometer(215, 35, chosen.before, chosen.target) + text(395, targetY + 7, `Target ${chosen.target}°`, { anchor: 'middle', size: 22 }) + line(251, targetY, 318, targetY, `stroke="${grey}" stroke-dasharray="4 4"`) + text(260, 240, `${String(period * 2).padStart(2, '0')}:00`, { anchor: 'middle', size: 22 });
  const options = thermometer(110, 36, off.after, chosen.target, { caption: 'Heat off' }) + thermometer(350, 36, on.after, chosen.target, { caption: 'Heat on' });
  const result = thermometer(110, 36, off.after, chosen.target, { caption: 'Heat off', selected: !chosen.on, faded: Boolean(chosen.on) }) + thermometer(350, 36, on.after, chosen.target, { caption: 'Heat on', selected: Boolean(chosen.on), faded: !chosen.on });
  return { steps: [
    step('Read the room’s temperature', `The room is ${chosen.before}° at this time, and the comfort target is ${chosen.target}°.`, start),
    step('Compare heating with waiting', `Here, heating leads to ${on.after}°; leaving it off leads to ${off.after}° and avoids using heating energy.`, options),
    step('Choose from past practice', `The learned choice is to turn heating ${chosen.on ? 'on' : 'off'}, balancing comfort, energy use, and the temperatures that follow.`, result),
  ], caveat: 'Practice marks choices down for discomfort and energy use. This simplified room is not a guide for a real heating system.' };
}

export const walkthroughs = {
  'faster-route': route, deliveries, laundry,
  suitcase: d => packing(d), 'small-room': d => packing(d, true), pantry,
  'board-game': game, puzzle, vacuum: d => learning(d, true), 'game-character': d => learning(d), temperature,
};
