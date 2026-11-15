export const catalogue = [
  {
    "id": "next-song",
    "title": "Your next song",
    "art": "recommend",
    "method": "Content-based recommendation",
    "interaction": "Like fictional tracks, inspect their three features, and watch the queue reorder. Skip removes a track without changing the preference.",
    "lesson": "A recommendation can come from matching preferences and item features.",
    "status": "Documented use",
    "family": "Recommendation"
  },
  {
    "id": "photo-groups",
    "title": "Photos that belong together",
    "art": "cluster",
    "method": "Distance-based clustering",
    "interaction": "Change the similarity threshold and inspect how illustrated images split, merge, and connect in a two-feature map.",
    "lesson": "Groups can emerge from similarity without someone naming every category first.",
    "status": "Documented use",
    "family": "Unsupervised learning"
  },
  {
    "id": "faster-route",
    "title": "A way around traffic",
    "art": "route",
    "method": "A* path search",
    "interaction": "Block squares on a map and inspect the shortest remaining route and the squares explored by the search.",
    "lesson": "Searching for a path is different from predicting how long the journey will take.",
    "status": "Proposed demonstration",
    "family": "Search and planning"
  },
  {
    "id": "handwriting",
    "title": "Reading your handwriting",
    "art": "classify",
    "method": "Nearest-template digit classification",
    "interaction": "Toggle pixels in a digit and compare the three nearest stored templates, their mismatches, and any tied results.",
    "lesson": "Recognizing a written shape does not require generating language.",
    "status": "Documented use",
    "family": "Supervised learning"
  },
  {
    "id": "spam",
    "title": "An inbox without spam",
    "art": "tree",
    "method": "Multinomial Naive Bayes classification",
    "interaction": "Edit a message, inspect the learned word counts, and add keep or spam labels to change the classifier.",
    "lesson": "A small statistical classifier can learn evidence associated with a category.",
    "status": "Proposed demonstration",
    "family": "Supervised learning"
  },
  {
    "id": "voice-isolation",
    "title": "A voice in a noisy room",
    "art": "audio",
    "method": "Reference-assisted spectral filtering",
    "interaction": "Mix a spoken recording with noise, listen to the filtered result, and compare it with the clean reference used by the filter.",
    "lesson": "A model can estimate a clean signal from a noisy recording.",
    "status": "Proposed demonstration",
    "family": "Audio models"
  },
  {
    "id": "sound-alerts",
    "title": "A doorbell you can see",
    "art": "audio",
    "method": "Nearest-template audio classification",
    "interaction": "Choose a synthesized doorbell, knock, or wind recording. Add noise and compare the predicted alert with the selected sound.",
    "lesson": "Classifying environmental sounds can turn sound into another kind of signal.",
    "status": "Proposed demonstration",
    "family": "Supervised learning"
  },
  {
    "id": "odd-purchase",
    "title": "An unusual purchase",
    "art": "anomaly",
    "method": "Nearest-neighbor anomaly detection",
    "interaction": "Change a synthetic purchase’s amount and hour, and inspect its distance from the five closest past purchases.",
    "lesson": "Unusual means different from the learned pattern; it does not establish fraud.",
    "status": "Proposed demonstration",
    "family": "Anomaly detection"
  },
  {
    "id": "similar-products",
    "title": "Something that looks like this",
    "art": "embedding",
    "method": "Nearest-neighbor feature search",
    "interaction": "Change an illustrated object’s tone and roundness, then inspect nearby samples and their feature distances.",
    "lesson": "Visual search can compare numerical representations of images.",
    "status": "Proposed demonstration",
    "family": "Representation learning"
  },
  {
    "id": "plant",
    "title": "What plant is that?",
    "art": "vision",
    "method": "Nearest-example shape classification",
    "interaction": "Change an illustrated leaf’s width and lobes, compare its nearest labeled examples, and explore ambiguous matches.",
    "lesson": "Recognition depends on visible evidence and the examples the model learned from.",
    "status": "Proposed demonstration",
    "family": "Computer vision"
  },
  {
    "id": "follow-subject",
    "title": "Keeping someone in frame",
    "art": "tracking",
    "method": "Predict-and-correct tracking",
    "interaction": "Advance through simulated frames, add detection noise, and inspect what the tracker predicts while the person is hidden.",
    "lesson": "Locating an object in one image and following it over time are different tasks.",
    "status": "Proposed demonstration",
    "family": "Computer vision"
  },
  {
    "id": "remove-background",
    "title": "Lifting a subject out",
    "art": "segment",
    "method": "Pixel classification by intensity",
    "interaction": "Change a synthetic silhouette’s contrast and selection tolerance, then compare its computed cutout with the known mask.",
    "lesson": "A segmentation model assigns meaning to individual pixels.",
    "status": "Established task",
    "family": "Computer vision"
  },
  {
    "id": "restore-photo",
    "title": "Repairing an old photo",
    "art": "restore",
    "method": "Conditional pattern reconstruction",
    "interaction": "Hide a strip of a stored pattern, compare candidate probabilities, and inspect alternative repairs when evidence is missing.",
    "lesson": "Generated repair fills in a possibility; it cannot recover certainty about missing detail.",
    "status": "Established task",
    "family": "Generative models"
  },
  {
    "id": "best-shot",
    "title": "Choosing the best shot",
    "art": "ranking",
    "method": "Weighted quality ranking",
    "interaction": "Change the importance of sharpness, exposure, and expression; inspect each quality’s contribution to the ranking.",
    "lesson": "A ranking depends on what the system has been taught to value.",
    "status": "Possible application",
    "family": "Ranking"
  },
  {
    "id": "receipt",
    "title": "A receipt becomes a list",
    "art": "receipt",
    "method": "Template-based optical character recognition",
    "interaction": "Change a printed amount and damage its digit pixels. Compare the recognized amounts and the total calculated from them.",
    "lesson": "Finding text and recognizing its characters are separate steps.",
    "status": "Proposed demonstration",
    "family": "Computer vision"
  },
  {
    "id": "parking",
    "title": "An empty parking space",
    "art": "occupancy",
    "method": "Feature-based occupancy classification",
    "interaction": "Add or remove cars in generated parking bays, change the shadow intensity, and compare predicted occupancy with known occupancy.",
    "lesson": "Detected objects can support a useful decision about a scene.",
    "status": "Possible application",
    "family": "Computer vision"
  },
  {
    "id": "arrival",
    "title": "When will you get there?",
    "art": "forecast",
    "method": "Regression on synthetic journey features",
    "interaction": "Change distance, traffic, and departure hour. Compare fitted travel-time estimates across the day.",
    "lesson": "A prediction estimates a quantity from patterns; it is not a guaranteed outcome.",
    "status": "Documented use",
    "family": "Prediction"
  },
  {
    "id": "electricity",
    "title": "Tomorrow's electricity use",
    "art": "forecast",
    "method": "Regression-based forecasting",
    "interaction": "Change recent use, temperature, and day type. Inspect a seven-day projection from a model fitted to synthetic examples.",
    "lesson": "Forecasting extends learned patterns into time that has not happened yet.",
    "status": "Possible application",
    "family": "Prediction"
  },
  {
    "id": "water-leak",
    "title": "A leak before the puddle",
    "art": "anomaly",
    "method": "Cumulative change detection",
    "interaction": "Add a persistent flow to a synthetic water-use trace and compare the accumulated score with ordinary short bursts.",
    "lesson": "An unusual pattern can be a change in duration, not only a large spike.",
    "status": "Possible application",
    "family": "Anomaly detection"
  },
  {
    "id": "temperature",
    "title": "A room that learns your routine",
    "art": "control",
    "method": "Tabular Q-learning for control",
    "interaction": "Change the energy penalty and compare the learned heating schedule’s temperature with the comfort target.",
    "lesson": "A policy can be learned from outcomes and tradeoffs over time.",
    "status": "Possible application",
    "family": "Reinforcement learning"
  },
  {
    "id": "deliveries",
    "title": "One van, many doorsteps",
    "art": "route",
    "method": "Exact traveling-salesperson search",
    "interaction": "Add or relocate stops, compare the shortest complete tour with the original order, and check it against a time limit.",
    "lesson": "The shortest next step does not necessarily produce the best whole trip.",
    "status": "Proposed demonstration",
    "family": "Search and planning"
  },
  {
    "id": "laundry",
    "title": "Sharing the laundry room",
    "art": "schedule",
    "method": "Backtracking constraint satisfaction",
    "interaction": "Change people’s availability, machine count, and maintenance. Inspect whether every wash can fit without conflicts.",
    "lesson": "Some decisions are about finding a combination that fits the rules.",
    "status": "Possible application",
    "family": "Constraint solving"
  },
  {
    "id": "small-room",
    "title": "Making a small room work",
    "art": "room",
    "method": "Constraint-based layout search",
    "interaction": "Move the doorway, resize the sofa, and allow rotation. Search for a furniture arrangement that preserves a straight walkway.",
    "lesson": "Search can explore valid arrangements under physical constraints.",
    "status": "Possible application",
    "family": "Constraint solving"
  },
  {
    "id": "suitcase",
    "title": "Will it fit in the suitcase?",
    "art": "packing",
    "method": "Backtracking rectangle packing",
    "interaction": "Resize the case, permit rotations, and select items. Search for a flat arrangement without overlaps.",
    "lesson": "Exploring combinations is useful even without a learned model.",
    "status": "Possible application",
    "family": "Constraint solving"
  },
  {
    "id": "pantry",
    "title": "Dinner from what's left",
    "art": "tree",
    "method": "Prerequisite checking over authored plans",
    "interaction": "Select ingredients and equipment, then inspect which stored meal plans have all their prerequisites satisfied.",
    "lesson": "A plan can be assembled from known actions, prerequisites, and constraints.",
    "status": "Possible application",
    "family": "Symbolic planning"
  },
  {
    "id": "recycling",
    "title": "Which recycling bin?",
    "art": "vision",
    "method": "Feature classification followed by rules",
    "interaction": "Choose an illustrative object and disposal policy. Compare the estimated material with the action chosen by a separate rule.",
    "lesson": "Recognizing an object does not by itself determine the right action.",
    "status": "Possible application",
    "family": "Hybrid systems"
  },
  {
    "id": "vacuum",
    "title": "A robot learns the room",
    "art": "room",
    "method": "Tabular Q-learning for navigation",
    "interaction": "Place furniture, choose one dirty square, and compare the robot’s learned route after different numbers of practice attempts.",
    "lesson": "Learning through rewards differs from following a fixed search route.",
    "status": "Possible application",
    "family": "Reinforcement learning"
  },
  {
    "id": "board-game",
    "title": "An opponent that looks ahead",
    "art": "game",
    "method": "Minimax game-tree search",
    "interaction": "Play tic-tac-toe, change the opponent’s look-ahead depth, and inspect the number of future positions examined.",
    "lesson": "An intelligent choice can come from looking ahead through possibilities.",
    "status": "Proposed demonstration",
    "family": "Search and planning"
  },
  {
    "id": "puzzle",
    "title": "A Sudoku that explains itself",
    "art": "puzzle",
    "method": "Constraint propagation and backtracking",
    "interaction": "Place a number in a 4 × 4 Sudoku, inspect allowed candidates and conflicts, and request a searched continuation.",
    "lesson": "Rules and systematic search can solve a problem without learning from examples.",
    "status": "Proposed demonstration",
    "family": "Constraint solving"
  },
  {
    "id": "game-character",
    "title": "Teaching a game character",
    "art": "control",
    "method": "Tabular Q-learning",
    "interaction": "Change the goal, hazard penalty, and practice attempts. Inspect the resulting learned policy and training rewards.",
    "lesson": "Changing the reward can change behavior in unexpected ways.",
    "status": "Proposed demonstration",
    "family": "Reinforcement learning"
  },
  {
    "id": "image-noise",
    "title": "An image out of noise",
    "art": "generate",
    "method": "Iterative denoising over a pattern model",
    "interaction": "Compare stages from the same denoising run, advance step by step, and restart from a different random sample.",
    "lesson": "Image generation can progressively transform noise without being a large language model.",
    "status": "Established task",
    "family": "Generative models"
  },
  {
    "id": "upscale",
    "title": "A tiny image, enlarged",
    "art": "restore",
    "method": "Example-based super-resolution",
    "interaction": "Edit a small pattern, compare pixel repetition with example-based reconstruction, and inspect the nearest stored examples.",
    "lesson": "Plausible detail is not necessarily detail that was present in the source.",
    "status": "Established task",
    "family": "Generative models"
  },
  {
    "id": "captions",
    "title": "Speech becomes captions",
    "art": "audio",
    "method": "Acoustic matching with dynamic time warping",
    "interaction": "Change the speed and noise of one of four spoken recordings. Compare acoustic distances and the selected word label.",
    "lesson": "Recognizing spoken words can be performed by specialized acoustic models.",
    "status": "Established task",
    "family": "Audio models"
  },
  {
    "id": "separate-music",
    "title": "Pulling a song apart",
    "art": "audio",
    "method": "Known-stem source-separation illustration",
    "interaction": "Listen to a generated bass, lead, and drums mixture, then solo its known parts to hear the target outputs of source separation.",
    "lesson": "A model can estimate overlapping sources from a combined recording.",
    "status": "Established task",
    "family": "Audio models"
  },
  {
    "id": "movement",
    "title": "A game that sees you move",
    "art": "pose",
    "method": "Nearest-example pose classification",
    "interaction": "Adjust generated arm landmarks, add observation noise, and inspect how the recognized pose controls a paddle.",
    "lesson": "A visual model can turn pixels into a structured description of movement.",
    "status": "Proposed demonstration",
    "family": "Computer vision"
  },
  {
    "id": "crowds",
    "title": "A quieter time to visit",
    "art": "forecast",
    "method": "Regression on synthetic attendance features",
    "interaction": "Change the day, rain likelihood, and visit hour. Compare synthetic attendance estimates across the day.",
    "lesson": "Forecasts can guide everyday choices while remaining uncertain.",
    "status": "Possible application",
    "family": "Prediction"
  }
];
