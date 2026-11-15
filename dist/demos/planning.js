import { demo, range, select, check, btn, result, layout, svg, rect, circle, board, lineChart, esc, note } from '../core.js';
import { astar, travellingSalesman, routeLength, random, scheduleJobs, packRectangles, winner, minimaxMove, sudokuCandidates, sudokuConflicts, sudokuSolve, trainGrid, trainThermostat, sum } from '../models.js';

const buttons = content => `<div class="buttons">${content}</div>`;
const paintBoard = html => html.replace('class="grid-board', 'data-paint="cell" class="grid-board');
const toggleWall = (d, value, patch = {}) => {
  const n = +value;
  const add = d.paintValue === undefined ? !d.state.walls.includes(n) : Boolean(d.paintValue);
  d.update({ walls: add ? [...new Set([...d.state.walls, n])] : d.state.walls.filter(i => i !== n), ...patch });
};
const clock = slot => `${String(8 + slot).padStart(2, '0')}:00`;
const initialWalls = [10, 18, 26, 34, 36, 37];

// A trace of the same A* priority rule used by the model, retained for inspection.
export function routeTrace(width, height, walls, start = 0, goal = width * height - 1) {
  const blocked = new Set(walls), open = [start], distance = new Map([[start, 0]]), visited = [], trace = [];
  const remaining = n => Math.abs(n % width - goal % width) + Math.abs(Math.floor(n / width) - Math.floor(goal / width));
  if (blocked.has(start) || blocked.has(goal)) return [];
  while (open.length) {
    open.sort((a, b) => distance.get(a) + remaining(a) - distance.get(b) - remaining(b) || a - b);
    const current = open.shift();
    visited.push(current);
    if (current !== goal) {
      const x = current % width, y = Math.floor(current / width);
      for (const [nx, ny] of [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]]) {
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        const next = ny * width + nx, candidate = distance.get(current) + 1;
        if (!blocked.has(next) && candidate < (distance.get(next) ?? Infinity)) {
          distance.set(next, candidate);
          if (!open.includes(next)) open.push(next);
        }
      }
    }
    trace.push({ current, travelled: distance.get(current), remaining: remaining(current), visited: [...visited], frontier: [...open] });
    if (current === goal) break;
  }
  return trace;
}

export function route(root, saved) {
  const d = demo(root, { walls: initialWalls, explored: true, step: 0 }, saved, (s, instance) => {
    const key = s.walls.slice().sort((a, b) => a - b).join(',');
    if (instance.key !== key) {
      instance.key = key; instance.answer = astar(8, 6, s.walls); instance.trace = routeTrace(8, 6, s.walls);
    }
    const { answer, trace } = instance, step = Math.min(s.step, trace.length), frame = trace[step - 1], finished = step === trace.length;
    const labels = { 0: 'S', 47: 'F' };
    if (s.explored) frame?.visited.forEach(n => { if (n !== 0 && n !== 47) labels[n] = '·'; });
    if (!finished) frame?.frontier.forEach(n => { if (n !== 0 && n !== 47) labels[n] = '○'; });
    if (frame && !finished && frame.current !== 0) labels[frame.current] = '●';
    const map = paintBoard(board(8, 6, { walls: s.walls, path: finished ? answer.path : [], start: 0, goal: 47, labels, className: 'plan-map' }));
    const status = finished ? answer.path.length ? `${answer.path.length - 1} moves · ${answer.visited.length} squares examined` : 'There is no way through.' : frame ? `${frame.travelled} moves taken + ${frame.remaining} estimated ahead` : '';
    return layout(
      buttons(btn('next', 'Explore next square', finished ? 'disabled' : '') + btn('finish', 'Find the route', finished ? 'disabled' : '')) +
      buttons(btn('clear', 'Clear obstacles')),
      map + result(status)
    );
  }, {
    cell: (d, v) => toggleWall(d, v, { step: 0 }),
    next: d => d.update({ step: Math.min(d.state.step + 1, d.trace.length) }),
    finish: d => d.update({ step: d.trace.length }),
    clear: d => d.update({ walls: [], step: 0 }),
    reset: d => d.update({ walls: [...initialWalls], step: 0 }),
  }, note('A* search', 'Paint a square to block or reopen it. Advance the search to see which squares it examines. It prioritizes moves already taken plus the straight-grid distance still needed, then reconstructs a shortest route.', 'The map is synthetic, moves cost the same, and only four directions are allowed. The remaining-distance estimate ignores walls; that is why it never overstates the true cost. Route search does not predict traffic.'));
  return d;
}

export function deliveryPoints(stops, seed) {
  const rng = random(seed);
  return [[.08, .75], ...Array.from({ length: stops }, () => [.2 + rng() * .72, .15 + rng() * .65])];
}
export function deliveries(root, saved) {
  const d = demo(root, { stops: 5, seed: 3, minutes: 70, order: [], solved: false }, saved, (s, instance) => {
    const points = deliveryPoints(s.stops, s.seed), key = `${s.stops}-${s.seed}`;
    if (instance.key !== key) { instance.key = key; instance.answer = travellingSalesman(points); }
    const chosen = s.order.filter(n => n > 0 && n <= s.stops), complete = chosen.length === s.stops;
    const yours = [0, ...chosen, ...(complete ? [0] : [])], answer = instance.answer;
    const yourTime = Math.round(routeLength(points, yours) * 28), bestTime = Math.round(answer.cost * 28);
    const path = order => order.map((n, i) => `${i ? 'L' : 'M'}${20 + points[n][0] * 460} ${10 + points[n][1] * 210}`).join(' ');
    const picture = svg(`<path d="${path(yours)}" stroke="${s.solved ? '#aab3d4' : '#3549d5'}" stroke-width="2" ${s.solved ? 'stroke-dasharray="4 5"' : ''}/>${s.solved ? `<path d="${path(answer.order)}" stroke-width="2.5"/>` : ''}${points.map((p, i) => circle(20 + p[0] * 460, 10 + p[1] * 210, 9, `fill="${i ? '#fcfcfb' : '#3549d5'}"`) + `<text x="${20 + p[0] * 460}" y="${14 + p[1] * 210}" fill="${i ? '#3549d5' : 'white'}" stroke="none" text-anchor="middle" font-size="11">${i || 'D'}</text>`).join('')}`, 'Your chosen delivery order and the shortest complete tour');
    return layout(
      range('stops', 'Delivery stops', s.stops, 3, 7) +
      `<div class="plan-stop-picker" role="group" aria-label="Choose the next delivery">${points.slice(1).map((_, i) => btn('stop', `Stop ${i + 1}`, `data-value="${i + 1}" ${chosen.includes(i + 1) ? 'disabled' : ''}`)).join('')}</div>` +
      buttons(btn('solve', 'Find shortest tour') + btn('shuffle', 'Move the stops')),
      picture + `<div class="plan-route-order" aria-label="Your delivery order">${['Depot', ...chosen.map(n => `Stop ${n}`), ...(complete ? ['Depot'] : ['…'])].map(n => `<span>${n}</span>`).join('<i aria-hidden="true">→</i>')}</div>` +
      result(s.solved ? complete ? `Your trip: ${yourTime} min · Shortest: ${bestTime} min` : `Shortest round trip: ${bestTime} min` : complete ? `Your round trip: ${yourTime} min` : chosen.length ? `${s.stops - chosen.length} stops remaining` : '')
    );
  }, {
    stop: (d, v) => { if (!d.state.order.includes(+v)) d.update({ order: [...d.state.order, +v], solved: false }); },
    solve: d => d.update({ solved: true }), restart: d => d.update({ order: [], solved: false }),
    shuffle: d => d.update({ seed: d.state.seed + 1, order: [], solved: false }),
  }, note('Exact tour search', 'Build an order of stops, then compare it with a search through the possible complete tours. The solver keeps the shortest trip that returns to the depot and prunes branches already longer than the best trip.', 'This small problem is solved exactly. Minutes are an illustrative conversion of straight-line distance. Real roads, vehicle capacity, and delivery service time are not modeled.'));
  d.param = key => { if (key === 'stops') { d.state.order = []; d.state.solved = false; } };
  return d;
}

export function scheduleProblems(jobs, placements, machines, off) {
  const problems = [];
  for (const p of placements) {
    const job = jobs.find(j => j.name === p.name);
    if (p.start < job.earliest || p.start + job.duration > job.latest) problems.push(`${p.name}'s wash falls outside their available time.`);
    if (p.machine >= machines) problems.push(`Machine ${p.machine + 1} is unavailable.`);
    if (off.some(t => t >= p.start && t < p.start + job.duration)) problems.push(`${p.name}'s wash overlaps maintenance.`);
  }
  for (let i = 0; i < placements.length; i++) for (let j = i + 1; j < placements.length; j++) {
    const a = placements[i], b = placements[j];
    if (a.machine === b.machine && a.start < b.start + b.duration && b.start < a.start + a.duration) problems.push(`${a.name} and ${b.name} need machine ${a.machine + 1} at the same time.`);
  }
  return [...new Set(problems)];
}
export function laundry(root, saved) {
  const d = demo(root, { early: 1, late: 3, machines: '1', maintenance: false, manual: false, person: '0', starts: [1, 3, 0], assigned: [0, 0, 0], start: 1, machine: '0' }, saved, (s, instance) => {
    const jobs = [{ name: 'Alex', duration: 3, earliest: s.early, latest: 10 }, { name: 'Sam', duration: 2, earliest: s.late, latest: 9 }, { name: 'Jo', duration: 3, earliest: 0, latest: 8 }];
    const off = s.maintenance ? [4, 5] : [], answer = scheduleJobs(jobs, +s.machines, 10, off);
    const placements = s.manual ? jobs.map((j, i) => ({ ...j, start: s.starts[i], machine: s.assigned[i] })) : answer.solution;
    const problems = placements ? scheduleProblems(jobs, placements, +s.machines, off) : [];
    instance.inspection = { jobs, placements };
    const impossible = jobs.find(j => j.earliest + j.duration > j.latest);
    const why = placements ? problems[0] || 'Everyone has an uninterrupted turn.' : impossible ? `${impossible.name} needs ${impossible.duration} uninterrupted hours before ${clock(impossible.latest)}.` : 'No schedule fits around the maintenance break.';
    return layout(
      select('machines', 'Machines', ['1', '2'], s.machines) + check('maintenance', 'Maintenance 12:00–14:00', s.maintenance) + buttons(btn('solve', 'Find a schedule')),
      `<div class="plan-schedule" role="group" aria-label="Choose a start hour for each wash"><div class="plan-schedule-row"><span></span>${Array.from({ length: 10 }, (_, i) => `<span>${8 + i}</span>`).join('')}</div>${jobs.map((job, jobIndex) => {
        const p = placements?.find(p => p.name === job.name);
        return `<div class="plan-schedule-row"><span>${job.name}${p && +s.machines > 1 ? `<button class="plan-machine" data-action="assign" data-value="${jobIndex}" data-key="assign-${jobIndex}" aria-label="${job.name}: machine ${p.machine + 1}; switch machine" ${+s.machines === 1 ? 'disabled' : ''}>M${p.machine + 1}</button>` : ''}</span>${Array.from({ length: 10 }, (_, t) => { const booked = p && t >= p.start && t < p.start + p.duration; return `<button class="plan-hour ${booked ? 'booked' : ''} ${off.includes(t) ? 'maintenance' : ''} ${t < job.earliest || t >= job.latest ? 'unavailable' : ''}" data-action="schedule" data-value="${jobIndex}-${t}" data-key="schedule-${jobIndex}-${t}" aria-label="Start ${job.name}'s ${job.duration}-hour wash at ${clock(t)}" title="${job.name}, ${clock(t)}${booked ? ', booked' : ''}${off.includes(t) ? ', maintenance' : ''}">${booked && t === p.start ? `${job.duration}h` : ''}</button>`; }).join('')}</div>`;
      }).join('')}</div>` + result(why)
    );
  }, {
    manual: d => d.update({ manual: true }), solve: d => d.update({ manual: false }),
    schedule: (d, v) => {
      const [person, start] = v.split('-').map(Number), placed = d.inspection.placements;
      const starts = placed ? d.inspection.jobs.map(j => placed.find(p => p.name === j.name).start) : [...d.state.starts];
      const assigned = placed ? d.inspection.jobs.map(j => placed.find(p => p.name === j.name).machine) : [...d.state.assigned];
      starts[person] = start;
      d.update({ manual: true, starts, assigned, person: String(person), start, machine: String(assigned[person]) });
    },
    assign: (d, v) => {
      const person = +v, placed = d.inspection.placements;
      const starts = placed ? d.inspection.jobs.map(j => placed.find(p => p.name === j.name).start) : [...d.state.starts];
      const assigned = placed ? d.inspection.jobs.map(j => placed.find(p => p.name === j.name).machine) : [...d.state.assigned];
      assigned[person] = (assigned[person] + 1) % +d.state.machines;
      d.update({ manual: true, starts, assigned, person: String(person), start: starts[person], machine: String(assigned[person]) });
    },
  }, note('Constraint satisfaction', 'Choose a start hour directly on a person’s row, or switch their machine with M1/M2. The solver checks availability, uninterrupted duration, maintenance, and overlapping machine use, backing up when a choice makes the rest impossible.', 'People and times are fictional. A schedule that fits is not necessarily the fairest one. Each cell is an hour; a wash must run continuously.'));
  d.param = key => {
    if (key === 'person') { d.state.start = d.state.starts[+d.state.person]; d.state.machine = String(d.state.assigned[+d.state.person]); }
    if (key === 'start') d.state.starts = d.state.starts.map((n, i) => i === +d.state.person ? d.state.start : n);
    if (key === 'machines') { d.state.assigned = d.state.assigned.map(n => Math.min(n, +d.state.machines - 1)); d.state.machine = String(d.state.assigned[+d.state.person]); }
    if (key === 'machine') d.state.assigned = d.state.assigned.map((n, i) => i === +d.state.person ? +d.state.machine : n);
  };
  return d;
}

const luggage = [{ name: 'Shirts', w: 3, h: 2 }, { name: 'Shoes', w: 2, h: 2 }, { name: 'Towel', w: 3, h: 1 }, { name: 'Bottle', w: 1, h: 3 }, { name: 'Pouch', w: 2, h: 1 }, { name: 'Book', w: 1, h: 2 }];
function packingPicture(answer, w, h, blocked = [], shown = Infinity) {
  const colors = ['#aab7ef', '#ccd4f4', '#e1e5f5', '#8598df', '#bac8f3', '#d5defc'];
  const scale = Math.min(400 / w, 210 / h), offset = (520 - w * scale) / 2;
  let content = rect(offset, 10, w * scale, h * scale, 'stroke="#8995bc"');
  for (let x = 1; x < w; x++) content += `<path d="M${offset + x * scale} 10v${h * scale}" stroke="#e0e4f0"/>`;
  for (let y = 1; y < h; y++) content += `<path d="M${offset} ${10 + y * scale}h${w * scale}" stroke="#e0e4f0"/>`;
  blocked.forEach(n => content += rect(offset + n % w * scale, 10 + Math.floor(n / w) * scale, scale, scale, 'fill="#e0e3ec" stroke="none"'));
  answer.placements?.slice(0, shown).forEach((p, i) => {
    const x = offset + p.x * scale, y = 10 + p.y * scale;
    content += rect(x + 2, y + 2, p.w * scale - 4, p.h * scale - 4, `fill="${colors[i % colors.length]}"`);
    const narrow = p.w * scale < 58, label = `${p.name} ${p.w}×${p.h}`;
    content += `<text x="${x + p.w * scale / 2}" y="${y + p.h * scale / 2 + 4}" ${narrow ? `transform="rotate(-90 ${x + p.w * scale / 2} ${y + p.h * scale / 2})"` : ''} fill="#253466" stroke="none" text-anchor="middle" font-size="11">${esc(label)}</text>`;
  });
  if (blocked.length) content += `<path d="M${offset + (blocked[0] % w + .5) * scale} ${h * scale}V20" stroke="#8995bc" stroke-dasharray="4 5"/>`;
  return svg(content, 'Computed arrangement, with item dimensions and empty grid squares');
}
function packingReason(answer, w, h, items, blocked = []) {
  const used = sum(items.map(p => p.w * p.h)), available = w * h - blocked.length;
  if (used > available) return `The items need ${used} squares; only ${available} are available. No arrangement can overcome that shortage.`;
  if (!answer.placements) return answer.capped ? 'The search reached its limit. That does not prove the layout is impossible.' : `There are ${available - used} spare squares, but the shapes cannot all fit under these rules. Area alone is not enough.`;
  return `${used} of ${available} usable squares are filled. ${available - used} stay empty. Every item keeps its size and no two items overlap.`;
}
export function suitcase(root, saved) {
  const d = demo(root, { width: 6, rotate: true, items: [0, 1, 2, 3, 4, 5], shown: 6 }, saved, (s, instance) => {
    const items = s.items.map(i => luggage[i]), answer = packRectangles(s.width, 5, items, { rotate: s.rotate });
    const shown = answer.placements?.length ?? 0;
    return layout(
      range('width', 'Case width', s.width, 4, 9, 1, ' units') + check('rotate', 'Allow rotation', s.rotate) +
      `<div class="plan-item-picker">${luggage.map((p, i) => btn('item', p.name, `data-value="${i}" aria-pressed="${s.items.includes(i)}"`)).join('')}</div>`,
      packingPicture(answer, s.width, 5, [], shown) + result(answer.placements ? `${items.length} items fit · ${s.width * 5 - sum(items.map(p => p.w * p.h))} squares free` : packingReason(answer, s.width, 5, items))
    );
  }, {
    item: (d, v) => d.update({ items: d.state.items.includes(+v) ? d.state.items.filter(i => i !== +v) : [...d.state.items, +v], shown: 6 }),
    unpack: d => d.update({ shown: 0 }), place: d => d.update({ shown: d.state.shown + 1 }),
  }, note('Backtracking packing search', 'Change the case, items, or permission to rotate. The solver tries rectangular placements and backs up when one blocks a later item. The diagram shows a complete solution with each item’s dimensions.', 'Items are rigid and flat. A bounded search reports when it reaches its limit instead of claiming no solution exists.'));
  d.param = () => { d.state.shown = 6; };
  return d;
}
export function room(root, saved) {
  const d = demo(root, { sofa: 3, door: 3, rotate: false, shown: 4 }, saved, (s, instance) => {
    const blocked = Array.from({ length: 6 }, (_, y) => y * 8 + s.door), items = [{ name: 'Sofa', w: s.sofa, h: 2 }, { name: 'Desk', w: 2, h: 1 }, { name: 'Table', w: 2, h: 2 }, { name: 'Shelf', w: 1, h: 3 }];
    const answer = packRectangles(8, 6, items, { rotate: s.rotate, blocked });
    return layout(
      range('sofa', 'Sofa width', s.sofa, 2, 7, 1, ' units') + range('door', 'Door position', s.door, 1, 6) + check('rotate', 'Allow furniture rotation', s.rotate),
      packingPicture(answer, 8, 6, blocked) + result(answer.placements ? 'Everything fits; the walkway stays clear.' : answer.capped ? 'The search limit was reached.' : !s.rotate && s.sofa > Math.max(s.door, 7 - s.door) ? `The sofa is ${s.sofa} squares wide; the largest clear strip is ${Math.max(s.door, 7 - s.door)}.` : 'The furniture cannot fit around this walkway.')
    );
  }, { empty: d => d.update({ shown: 0 }), place: d => d.update({ shown: d.state.shown + 1 }) }, note('Layout as a constraint problem', 'A clear strip from the doorway is reserved first. The solver finds non-overlapping rectangular furniture positions around it. Widening the sofa or moving the door changes which spaces can hold it.', 'This model reserves a straight walkway. It does not model real clearance standards, furniture access, or aesthetic preferences.'));
  d.param = () => { d.state.shown = 4; };
  return d;
}

const recipes = [
  { name: 'Tomato pasta', needs: ['Pasta', 'Tomatoes', 'Pan'], steps: ['Boil water', 'Cook pasta', 'Simmer tomatoes', 'Combine'] },
  { name: 'Omelette', needs: ['Eggs', 'Cheese', 'Pan'], steps: ['Beat eggs', 'Heat pan', 'Cook eggs', 'Add cheese and fold'] },
  { name: 'Rice bowl', needs: ['Rice', 'Beans', 'Pan'], steps: ['Cook rice', 'Warm beans', 'Combine'] },
  { name: 'Baked tomatoes', needs: ['Tomatoes', 'Cheese', 'Oven'], steps: ['Heat oven', 'Fill tomatoes with cheese', 'Bake'] },
  { name: 'Bean salad', needs: ['Beans', 'Tomatoes'], steps: ['Drain beans', 'Chop tomatoes', 'Mix'] },
];
const ingredients = ['Pasta', 'Tomatoes', 'Pan', 'Eggs', 'Cheese', 'Rice', 'Beans', 'Oven'];
export function pantry(root, saved) {
  const d = demo(root, { available: ['Pasta', 'Tomatoes', 'Pan'], recipe: 0, done: 0 }, saved, (s, instance) => {
    const selected = recipes[s.recipe], missing = selected.needs.filter(x => !s.available.includes(x)), complete = s.done >= selected.steps.length;
    return layout(
      `<div class="plan-item-picker">${ingredients.map(x => btn('ingredient', x, `data-value="${x}" aria-pressed="${s.available.includes(x)}"`)).join('')}</div>` + select('recipe', 'Meal', recipes.map((r, i) => [i, r.name]), s.recipe) + buttons(btn('step', 'Next step', missing.length || complete ? 'disabled' : '')),
      `<ol class="plan-steps">${selected.steps.map((step, i) => `<li class="${i < s.done ? 'complete' : i === s.done && !missing.length ? 'current' : ''}"><span>${i < s.done ? '✓' : i + 1}</span>${step}</li>`).join('')}</ol>` + result(missing.length ? `Missing: ${missing.join(' and ')}.` : complete ? `${selected.name} is ready.` : '')
    );
  }, {
    ingredient: (d, v) => d.update({ available: d.state.available.includes(v) ? d.state.available.filter(x => x !== v) : [...d.state.available, v], done: 0 }),
    step: d => d.update({ done: Math.min(d.state.done + 1, recipes[d.state.recipe].steps.length) }),
    restart: d => d.update({ done: 0 }),
  }, note('Rules, prerequisites, and plans', 'Select a meal, check its ingredient and equipment prerequisites, and advance through its stored actions. Missing facts block the plan; adding them enables it.', 'This is a five-plan library with simple prerequisite checking and a step counter. It does not invent new recipes, simulate cooking, or account for dietary or food-safety constraints.'));
  d.param = key => { if (key === 'recipe') d.state.done = 0; };
  return d;
}

export function replyOptions(b, depth = 9) {
  let examined = 0;
  function score(position, turn, left) {
    examined++;
    const w = winner(position);
    if (w) return w === 'O' ? 10 + left : w === 'X' ? -10 - left : 0;
    if (left <= 0) return 0;
    const values = position.flatMap((v, i) => v ? [] : [score(position.map((x, k) => k === i ? turn : x), turn === 'O' ? 'X' : 'O', left - 1)]);
    return turn === 'O' ? Math.max(...values) : Math.min(...values);
  }
  const options = [4, 0, 2, 6, 8, 1, 3, 5, 7].filter(i => !b[i]).map(move => ({ move, score: score(b.map((v, i) => i === move ? 'O' : v), 'X', depth - 1) }));
  options.sort((a, b) => b.score - a.score);
  return { options, examined };
}
export function game(root, saved) {
  const d = demo(root, { board: Array(9).fill(''), depth: 9, pending: false, visited: 0, inspected: null }, saved, (s, instance) => {
    const w = winner(s.board), key = `${s.board.join('.')}-${s.depth}-${s.pending}`;
    if (instance.key !== key) { instance.key = key; instance.replies = s.pending && !w ? replyOptions(s.board, s.depth) : { options: [], examined: 0 }; }
    const options = instance.replies.options, best = options[0], inspected = options.find(o => o.move === s.inspected) ?? best, full = s.depth >= s.board.filter(x => !x).length;
    const verdict = score => score > 0 ? 'O can force a win' : score < 0 ? 'X can force a win' : full ? 'O can hold a draw' : 'No win seen yet';
    return layout(
      range('depth', 'Look ahead', s.depth, 1, 9, 1, ' moves') + buttons(btn('reply', 'Let O play', !s.pending || w ? 'disabled' : '')),
      `<div class="plan-game-board" role="group" aria-label="Tic-tac-toe board">${s.board.map((v, i) => `<button class="plan-game-cell ${inspected?.move === i ? 'preferred' : ''}" data-action="${s.pending ? 'inspect' : 'move'}" data-value="${i}" data-key="move-${i}" aria-label="${s.pending ? 'Inspect O in' : 'Play X in'} square ${i + 1}${v ? `, ${v}` : ''}" ${v || w ? 'disabled' : ''}>${v || (inspected?.move === i ? '<span class="ghost">O</span>' : '')}</button>`).join('')}</div>` +
      result(w ? w === 'Draw' ? 'A draw.' : w === 'X' ? 'You win.' : 'O wins.' : s.pending && inspected ? `${verdict(inspected.score)}.` : 'Your turn: X.')
    );
  }, {
    move: (d, v) => { if (d.state.pending || d.state.board[+v] || winner(d.state.board)) return; const b = [...d.state.board]; b[+v] = 'X'; d.key = ''; d.update({ board: b, pending: !winner(b), inspected: null }); },
    reply: d => { if (!d.state.pending || winner(d.state.board)) return; const a = minimaxMove(d.state.board, d.state.depth), b = [...d.state.board]; if (a.move !== null) b[a.move] = 'O'; d.key = ''; d.update({ board: b, pending: false, visited: a.visited, inspected: null }); },
    inspect: (d, v) => d.update({ inspected: +v }),
    reset: d => { d.key = ''; d.update({ board: Array(9).fill(''), pending: false, visited: 0, inspected: null }); },
  }, note('Minimax search', 'Place X, then select any empty square to inspect an O reply. The faint O marks that candidate. Let O play chooses the best move found by search, which can differ from the candidate you inspected. The search assumes each player chooses the best reply.', 'No model is trained. At shallow depth, “No win seen yet” means the search stopped before proving an outcome. At full depth this small game is solved; O cannot be beaten from an empty board.'));
  return d;
}

const puzzleStart = [1, 0, 0, 4, 0, 4, 1, 0, 0, 1, 4, 0, 4, 0, 0, 1];
export function puzzle(root, saved) {
  return demo(root, { board: [...puzzleStart], selected: 1, reason: '' }, saved, s => {
    const conflicts = sudokuConflicts(s.board), solved = s.board.every(Boolean) && !conflicts.some(Boolean), empty = [...s.board]; empty[s.selected] = 0;
    const possible = sudokuCandidates(empty, s.selected), row = Math.floor(s.selected / 4), col = s.selected % 4;
    const peers = i => Math.floor(i / 4) === row || i % 4 === col || Math.floor(i / 8) === Math.floor(row / 2) && Math.floor(i % 4 / 2) === Math.floor(col / 2);
    return layout(
      buttons([1, 2, 3, 4].map(n => btn('number', String(n), `data-value="${n}" ${puzzleStart[s.selected] ? 'disabled' : ''} aria-pressed="${s.board[s.selected] === n}"`)).join('') + btn('number', 'Erase', `data-value="0" ${puzzleStart[s.selected] ? 'disabled' : ''}`)) + buttons(btn('step', 'Solve one cell', conflicts.some(Boolean) || solved ? 'disabled' : '')),
      `<div class="plan-sudoku" role="group" aria-label="Four by four Sudoku">${s.board.map((v, i) => `<button class="plan-sudoku-cell ${puzzleStart[i] ? 'fixed' : ''} ${conflicts[i] ? 'conflict' : ''} ${s.selected === i ? 'selected' : peers(i) ? 'peer' : ''}" data-action="select" data-value="${i}" data-key="select-${i}" aria-label="Row ${Math.floor(i / 4) + 1}, column ${i % 4 + 1}, ${v || 'empty'}">${v || `<span class="plan-candidates">${sudokuCandidates(s.board, i).join(' ')}</span>`}</button>`).join('')}</div>` +
      result(conflicts.some(Boolean) ? 'A number is repeated in a row, column, or block.' : solved ? 'Every rule is satisfied.' : s.reason || (puzzleStart[s.selected] ? 'A given number.' : `Allowed here: ${possible.join(' or ') || 'none'}.`))
    );
  }, {
    select: (d, v) => d.update({ selected: +v, reason: '' }),
    number: (d, v) => { if (puzzleStart[d.state.selected]) return; const b = [...d.state.board]; b[d.state.selected] = +v; const conflict = sudokuConflicts(b).some(Boolean); d.update({ board: b, reason: +v ? conflict ? `${v} breaks a rule.` : `${v} is now ruled out in nearby cells.` : '' }); },
    step: d => {
      const solved = sudokuSolve(d.state.board);
      if (!solved) { d.update({ reason: 'No complete solution follows from these entries. Undo an earlier choice.' }); return; }
      const cells = d.state.board.map((v, i) => v ? -1 : i).filter(i => i >= 0).sort((a, b) => sudokuCandidates(d.state.board, a).length - sudokuCandidates(d.state.board, b).length), i = cells[0];
      if (i === undefined) return;
      const possible = sudokuCandidates(d.state.board, i), b = [...d.state.board]; b[i] = solved[i];
      d.update({ board: b, selected: i, reason: possible.length === 1 ? `Only ${solved[i]} fits this cell.` : `${possible.join(' or ')} fit locally; search found a completion using ${solved[i]}.` });
    },
    reset: d => d.update({ board: [...puzzleStart], selected: 1, reason: '' }),
  }, note('Constraint propagation and backtracking', 'Select a square to highlight its row, column, and block. Each empty cell lists values still allowed. A solving step fills a constrained cell and says whether one value was forced or search was needed.', 'This is a 4×4 teaching puzzle. A locally valid choice can still cause a later dead end. The solver may use backtracking; it does not pretend every step is a single human deduction.'));
}

export function learningGrid(root, saved, kind = 'game') {
  const vacuum = kind === 'vacuum', hazards = vacuum ? [] : [8, 12, 16], directions = ['Right', 'Down', 'Left', 'Up'];
  const d = demo(root, { episodes: 300, goal: '24', penalty: 7, walls: vacuum ? [7, 12, 17] : [], trained: 0, move: 0, policy: false }, saved, (s, instance) => {
    const key = JSON.stringify([s.episodes, s.goal, s.penalty, s.walls, s.trained]);
    if (instance.key !== key) { instance.key = key; instance.answer = trainGrid({ goal: +s.goal, walls: s.walls, hazards, hazardCost: s.penalty, episodes: s.episodes, seed: 3 + s.trained }); }
    const a = instance.answer, move = Math.min(s.move, a.path.length - 1), current = a.path[move], labels = {};
    labels[current] = '●'; labels[+s.goal] = current === +s.goal ? '✓' : vacuum ? '✦' : '★';
    const picture = board(5, 5, { walls: s.walls, hazards, path: a.path.slice(0, move + 1), start: 0, goal: +s.goal, labels, className: 'plan-learning-map' });
    const final = move === a.path.length - 1, reward = move ? current === +s.goal ? 20 : hazards.includes(current) ? -s.penalty : -.3 : 0;
    return layout(
      range('episodes', 'Practice attempts', s.episodes, 0, 1000, 50) + (vacuum ? '' : range('penalty', 'Hazard penalty', s.penalty, 0, 20)) +
      buttons(btn('step', 'Next move', final ? 'disabled' : '') + btn('finish', 'Follow route', final ? 'disabled' : '') + (vacuum ? btn('clear', 'Clear furniture') : '')),
      (vacuum ? paintBoard(picture) : picture) + result(current === +s.goal ? `Goal reached in ${move} moves.` : final ? 'The learned route gets stuck here.' : move ? `${directions[a.Q[a.path[move - 1]].indexOf(Math.max(...a.Q[a.path[move - 1]]))]} one square · Reward ${reward > 0 ? '+' : ''}${reward}` : '')
    );
  }, {
    train: d => d.update({ trained: d.state.trained + 1, move: 0 }),
    cell: (d, v) => { if (vacuum) toggleWall(d, v, { move: 0 }); },
    clear: d => d.update({ walls: [], move: 0 }), step: d => d.update({ move: Math.min(d.state.move + 1, d.answer.path.length - 1) }), finish: d => d.update({ move: d.answer.path.length - 1 }),
  }, note('Tabular Q-learning', 'Practice updates four action values at each square from rewards and penalties. Each move follows the direction with the highest learned value. Changing the room or reward retrains from scratch, so practice can produce a different route.', 'Training runs in a tiny deterministic simulation. The route stops when it reaches the goal or repeats a square. The vacuum learns to reach one dirty square, not to cover an entire room.'));
  d.param = key => { if (key !== 'policy') d.state.move = 0; };
  return d;
}

export function thermostatDecision(model, period, cost, opposite = false) {
  const before = period ? model.temperatures[period - 1] : 17;
  const on = opposite ? 1 - model.actions[period] : model.actions[period];
  const after = Math.max(12, Math.min(28, before + (on ? 2 : -1)));
  const target = model.target[period], error = Math.abs(after - target);
  return { before, on, after, target, error, energy: on * cost, score: -error - on * cost };
}
export function temperature(root, saved) {
  return demo(root, { cost: 2, period: '3', compare: false }, saved, (s, instance) => {
    if (instance.cost !== s.cost) { instance.cost = s.cost; instance.model = trainThermostat(s.cost); }
    const m = instance.model, period = +s.period, decision = thermostatDecision(m, period, s.cost);
    return layout(
      range('cost', 'Energy cost', s.cost, 0, 8, .5) + select('period', 'Time', Array.from({ length: 12 }, (_, i) => [i, `${String(i * 2).padStart(2, '0')}:00–${String(i * 2 + 2).padStart(2, '0')}:00`]), s.period),
      lineChart([{ name: 'Learned temperature', values: m.temperatures }, { name: 'Comfort target', values: m.target, dash: true }], { min: 12, max: 28, labels: ['00:00', '22:00'], label: 'Temperature after each two-hour heating decision, in degrees Celsius', selectedIndex: period }) +
      `<div class="plan-temperature" aria-label="${decision.before} degrees before heating decision; ${decision.on ? 'heat on' : 'heat off'}; ${decision.after} degrees afterward"><b>${decision.before}°</b><span class="${decision.on ? 'heat-on' : ''}">→ ${decision.on ? 'Heat on' : 'Heat off'} →</span><b>${decision.after}°</b></div>` +
      result(`${sum(m.actions)} heating periods across the day`)
    );
  }, { next: d => d.update({ period: String(Math.min(11, +d.state.period + 1)) }), compare: d => d.update({ compare: !d.state.compare }) }, note('Q-learning for a simple control problem', 'Each two-hour decision changes the room’s temperature. The learned policy balances distance from the comfort target against the energy cost. A higher cost can make a colder room worth accepting.', 'The room gains two degrees when heated and loses one otherwise, bounded between 12°C and 28°C. This is not a recommendation for a real heating system.'));
}
