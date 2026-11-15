// Names, accessible definitions, and limits; guided visuals are in walkthroughs/.
export const concepts = {
  "faster-route": {
    "name": "Heuristic search",
    "what": "A* searches for a route by combining the cost already traveled with an estimate of the remaining distance.",
    "caveat": "This search learns nothing from previous trips. Its shortest-route guarantee requires an estimate that never overstates remaining cost."
  },
  "deliveries": {
    "name": "Combinatorial optimization",
    "what": "Optimization chooses the best complete arrangement, such as the visiting order that makes an entire delivery trip shortest.",
    "caveat": "This tiny search is exact. Possible orders grow rapidly, so large delivery problems often need shortcuts."
  },
  "laundry": {
    "name": "Constraint satisfaction",
    "what": "Constraint satisfaction finds a combination obeying all supplied rules, even when individually reasonable choices clash together.",
    "caveat": "This solver follows supplied rules, not learned preferences. Fairness and convenience require additional rules or a scoring objective."
  },
  "small-room": {
    "name": "Constraint-based layout search",
    "what": "Layout search tries positions and orientations until every item fits inside a room while respecting reserved clear spaces.",
    "caveat": "This search follows spatial rules, not taste. Comfort and accessibility matter only when explicitly represented as constraints."
  },
  "suitcase": {
    "name": "Packing search",
    "what": "Packing search fits required shapes by choosing positions and orientations; enough total area alone does not guarantee success.",
    "caveat": "A search limit does not prove impossibility. This flat model omits stacking, flexible materials, weight, and fragility."
  },
  "pantry": {
    "name": "Symbolic planning",
    "what": "Symbolic planning describes facts and actions explicitly, then checks which plans are possible in the current situation.",
    "caveat": "This checker selects from five authored plans. It cannot invent recipes or consider requirements missing from its rules."
  },
  "board-game": {
    "name": "Adversarial search",
    "what": "Minimax looks ahead at possible moves and replies, assuming the opponent also chooses actions that help their side.",
    "caveat": "This opponent searches rather than learning from games. Threats beyond its search depth can defeat shallow play."
  },
  "puzzle": {
    "name": "Constraint propagation and backtracking",
    "what": "Constraint solving removes impossible values, then tries alternatives when the remaining rules do not immediately determine an answer.",
    "caveat": "An allowed value is only a possibility. Continuing may require backtracking rather than one simple deduction."
  },
  "vacuum": {
    "name": "Reinforcement learning",
    "what": "Reinforcement learning improves action choices through trial and reward, building a policy for what to do in each situation.",
    "caveat": "This reward teaches reaching one dirty square. Full cleaning would require tracking remaining dirt and rewarding coverage."
  },
  "game-character": {
    "name": "Reinforcement learning",
    "what": "Reinforcement learning adjusts action values from experience, so different rewards can change behavior without changing the surrounding world.",
    "caveat": "The learner optimizes its supplied reward. A small hazard penalty may encourage risks its designer never intended."
  },
  "temperature": {
    "name": "Reinforcement learning for control",
    "what": "A learned controller chooses repeated actions, balancing immediate costs against rewards from what happens later.",
    "caveat": "This training uses a simplified room. Real buildings may need different rewards, state descriptions, and training."
  }
};
