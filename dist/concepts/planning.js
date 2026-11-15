// Concise explanations for the back of each demonstration card.
export const concepts = {
  "faster-route": {
    "name": "Heuristic search",
    "what": "A* searches for a route by combining the cost already traveled with an estimate of the remaining distance.",
    "how": [
      {
        "title": "Describe the map",
        "text": "Mark the start, destination, connections, and blocked paths. These determine which moves are possible."
      },
      {
        "title": "Explore promising routes",
        "text": "Add traveled cost to estimated remaining cost. Explore the candidate with the smallest total next."
      },
      {
        "title": "Recover the route",
        "text": "At the destination, follow recorded connections backward to recover the route from the start."
      }
    ],
    "caveat": "This search learns nothing from previous trips. Its shortest-route guarantee requires an estimate that never overstates remaining cost."
  },
  "deliveries": {
    "name": "Combinatorial optimization",
    "what": "Optimization chooses the best complete arrangement, such as the visiting order that makes an entire delivery trip shortest.",
    "how": [
      {
        "title": "Define the trip",
        "text": "List stops, the depot, and distances. Require every stop before returning to the depot."
      },
      {
        "title": "Compare possible orders",
        "text": "Try stop sequences. Abandon a partial route when its cost already exceeds the best complete tour."
      },
      {
        "title": "Keep the best tour",
        "text": "Return the shortest tour. Choosing the nearest next stop can make the complete journey worse."
      }
    ],
    "caveat": "This tiny search is exact. Possible orders grow rapidly, so large delivery problems often need shortcuts."
  },
  "laundry": {
    "name": "Constraint satisfaction",
    "what": "Constraint satisfaction finds a combination obeying all supplied rules, even when individually reasonable choices clash together.",
    "how": [
      {
        "title": "State the requirements",
        "text": "Describe wash lengths, availability, machines, and maintenance. Each requirement rules out some possible assignments."
      },
      {
        "title": "Try complete assignments",
        "text": "Assign each wash a time and machine. If it blocks another, backtrack and try again."
      },
      {
        "title": "Check the schedule",
        "text": "Accept a schedule only when every wash fits. Sometimes no combination meets all requirements."
      }
    ],
    "caveat": "This solver follows supplied rules, not learned preferences. Fairness and convenience require additional rules or a scoring objective."
  },
  "small-room": {
    "name": "Constraint-based layout search",
    "what": "Layout search tries positions and orientations until every item fits inside a room while respecting reserved clear spaces.",
    "how": [
      {
        "title": "Describe the space",
        "text": "Supply room boundaries, furniture sizes, and reserved areas. Specify whether furniture may turn during placement."
      },
      {
        "title": "Try and revise",
        "text": "Place items without overlap. If a later item cannot fit, revisit earlier positions or orientations."
      },
      {
        "title": "Return an arrangement",
        "text": "Show a valid arrangement. Changing a doorway or furniture size can alter the whole layout."
      }
    ],
    "caveat": "This search follows spatial rules, not taste. Comfort and accessibility matter only when explicitly represented as constraints."
  },
  "suitcase": {
    "name": "Packing search",
    "what": "Packing search fits required shapes by choosing positions and orientations; enough total area alone does not guarantee success.",
    "how": [
      {
        "title": "Represent the pieces",
        "text": "Give objects and the case fixed dimensions. Specify whether pieces may rotate during packing."
      },
      {
        "title": "Explore the placements",
        "text": "Place a piece in empty space. If another cannot fit, revisit earlier positions or orientations."
      },
      {
        "title": "Check every piece",
        "text": "Accept complete arrangements without overlap. Otherwise, search until possibilities or the search budget run out."
      }
    ],
    "caveat": "A search limit does not prove impossibility. This flat model omits stacking, flexible materials, weight, and fragility."
  },
  "pantry": {
    "name": "Symbolic planning",
    "what": "Symbolic planning describes facts and actions explicitly, then checks which plans are possible in the current situation.",
    "how": [
      {
        "title": "Describe available resources",
        "text": "List ingredients and equipment as facts. Each stored recipe specifies what its steps require."
      },
      {
        "title": "Check the prerequisites",
        "text": "Check each recipe’s requirements. Missing equipment can rule out a recipe despite having every ingredient."
      },
      {
        "title": "Return ordered actions",
        "text": "Select a feasible recipe and show its steps. Broader planners can search for new sequences."
      }
    ],
    "caveat": "This checker selects from five authored plans. It cannot invent recipes or consider requirements missing from its rules."
  },
  "board-game": {
    "name": "Adversarial search",
    "what": "Minimax looks ahead at possible moves and replies, assuming the opponent also chooses actions that help their side.",
    "how": [
      {
        "title": "Describe the position",
        "text": "Represent the board, legal moves, and winning conditions. Each move creates another position to evaluate."
      },
      {
        "title": "Explore the replies",
        "text": "Explore moves and replies, alternating between each player’s strongest choices and working backward from outcomes."
      },
      {
        "title": "Choose a move",
        "text": "Choose the best outcome against strong replies. Limited search can miss consequences occurring later."
      }
    ],
    "caveat": "This opponent searches rather than learning from games. Threats beyond its search depth can defeat shallow play."
  },
  "puzzle": {
    "name": "Constraint propagation and backtracking",
    "what": "Constraint solving removes impossible values, then tries alternatives when the remaining rules do not immediately determine an answer.",
    "how": [
      {
        "title": "List allowed values",
        "text": "For each empty square, exclude numbers already in its row, column, or small block."
      },
      {
        "title": "Follow the consequences",
        "text": "Fill a forced value or try a candidate. On contradiction, undo it and try another."
      },
      {
        "title": "Verify the board",
        "text": "Accept only a filled board where all constraints hold. Locally allowed choices can still fail."
      }
    ],
    "caveat": "An allowed value is only a possibility. Continuing may require backtracking rather than one simple deduction."
  },
  "vacuum": {
    "name": "Reinforcement learning",
    "what": "Reinforcement learning improves action choices through trial and reward, building a policy for what to do in each situation.",
    "how": [
      {
        "title": "Try different moves",
        "text": "Represent the robot’s location and moves. During practice, explore alternatives to the currently preferred action."
      },
      {
        "title": "Learn from outcomes",
        "text": "Update action values from immediate rewards and the rewards expected from the next location."
      },
      {
        "title": "Follow the policy",
        "text": "Choose high-value actions from the learned table. Practice, obstacles, and rewards shape the resulting route."
      }
    ],
    "caveat": "This reward teaches reaching one dirty square. Full cleaning would require tracking remaining dirt and rewarding coverage."
  },
  "game-character": {
    "name": "Reinforcement learning",
    "what": "Reinforcement learning adjusts action values from experience, so different rewards can change behavior without changing the surrounding world.",
    "how": [
      {
        "title": "Define the reward",
        "text": "Reward reaching the goal. Assign penalties for ordinary moves and hazards along the way."
      },
      {
        "title": "Practice and learn",
        "text": "Try actions, then update their values from immediate rewards and the next situation’s expected value."
      },
      {
        "title": "Follow valuable actions",
        "text": "Follow high-value moves. A longer route can win when the shortcut crosses a costly hazard."
      }
    ],
    "caveat": "The learner optimizes its supplied reward. A small hazard penalty may encourage risks its designer never intended."
  },
  "temperature": {
    "name": "Reinforcement learning for control",
    "what": "A learned controller chooses repeated actions, balancing immediate costs against rewards from what happens later.",
    "how": [
      {
        "title": "Describe the room",
        "text": "Use temperature and time as the state. Define a comfort target and a heating cost."
      },
      {
        "title": "Practice heating decisions",
        "text": "Q-learning practices in simulated rooms, updating action values from comfort, energy use, and future rewards."
      },
      {
        "title": "Act and observe",
        "text": "Choose whether to heat from learned values. The resulting temperature informs the next decision."
      }
    ],
    "caveat": "This training uses a simplified room. Real buildings may need different rewards, state descriptions, and training."
  }
};
