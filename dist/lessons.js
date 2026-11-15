// Primary references and local source paths for each two-sided example card.
export const lessons = {
  "next-song": {
    "implementation": "demos/learning.js",
    "sources": [
      {
        "title": "Content-based filtering",
        "publisher": "Google Machine Learning",
        "url": "https://developers.google.com/machine-learning/recommendation/content-based/basics",
        "description": "Explains matching item features to a user’s preferences. This demo uses feature distance; the lesson’s example uses a dot product."
      }
    ]
  },
  "photo-groups": {
    "implementation": "demos/learning.js",
    "sources": [
      {
        "title": "Hierarchical clustering",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/clustering.html#hierarchical-clustering",
        "description": "Describes distance-based grouping and linkage. This demo forms connected groups at one distance threshold, using authored image features."
      }
    ]
  },
  "faster-route": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "Informed search and A*",
        "publisher": "UC Berkeley · CS 188",
        "url": "https://inst.eecs.berkeley.edu/~cs188/textbook/search/informed.html",
        "description": "Explains the A* priority rule and the conditions under which its route is optimal. The local demo implements that search on a small grid."
      }
    ]
  },
  "handwriting": {
    "implementation": "demos/learning.js",
    "sources": [
      {
        "title": "Nearest neighbors",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/neighbors.html",
        "description": "Explains classification by nearby labeled examples. Here the examples are ten fixed 5 × 7 digit templates."
      }
    ]
  },
  "spam": {
    "implementation": "demos/learning.js",
    "sources": [
      {
        "title": "Multinomial Naive Bayes",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/naive_bayes.html#multinomial-naive-bayes",
        "description": "Describes the word-count model and smoothing used in multinomial Naive Bayes. The local version starts with six labeled messages."
      }
    ]
  },
  "voice-isolation": {
    "implementation": "demos/signals.js",
    "sources": [
      {
        "title": "DeepFilterNet",
        "publisher": "Schröter and collaborators",
        "url": "https://github.com/Rikorose/DeepFilterNet",
        "description": "An actual neural speech-enhancement project. It provides broader context; this page runs a small spectral filter, not DeepFilterNet."
      }
    ]
  },
  "sound-alerts": {
    "implementation": "demos/signals.js",
    "sources": [
      {
        "title": "Audio classification",
        "publisher": "Google MediaPipe",
        "url": "https://developers.google.com/edge/mediapipe/solutions/audio/audio_classifier",
        "description": "Documents trained audio classifiers and their category outputs. This demo illustrates the task with three acoustic templates."
      }
    ]
  },
  "odd-purchase": {
    "implementation": "demos/signals.js",
    "sources": [
      {
        "title": "Novelty and outlier detection",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/outlier_detection.html",
        "description": "Introduces anomaly detection and neighborhood-based methods. This demo uses mean neighbor distance, not Isolation Forest or Local Outlier Factor."
      }
    ]
  },
  "similar-products": {
    "implementation": "demos/learning.js",
    "sources": [
      {
        "title": "Nearest neighbors",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/neighbors.html",
        "description": "Explains searching a feature space for nearby examples. Here you edit the two features directly rather than extracting them from a photograph."
      }
    ]
  },
  "plant": {
    "implementation": "demos/learning.js",
    "sources": [
      {
        "title": "Nearest neighbors",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/neighbors.html",
        "description": "Provides the nearest-example classification principle. The leaf features and labels in this demo are authored illustrations."
      }
    ]
  },
  "follow-subject": {
    "implementation": "demos/vision.js",
    "sources": [
      {
        "title": "Object detection and tracking",
        "publisher": "Google ML Kit",
        "url": "https://developers.google.com/ml-kit/vision/object-detection",
        "description": "Shows detection and tracking as parts of a real vision pipeline. The local demo uses a simple predict-and-correct motion filter with simulated observations."
      }
    ]
  },
  "remove-background": {
    "implementation": "demos/vision.js",
    "sources": [
      {
        "title": "Image segmentation",
        "publisher": "Google MediaPipe",
        "url": "https://developers.google.com/edge/mediapipe/solutions/vision/image_segmenter",
        "description": "Describes models that classify image regions and pixels. This example uses intensity matching on a generated silhouette rather than a trained segmentation network."
      }
    ]
  },
  "restore-photo": {
    "implementation": "demos/generative.js",
    "sources": [
      {
        "title": "Inpainting",
        "publisher": "Hugging Face Diffusers",
        "url": "https://huggingface.co/docs/diffusers/using-diffusers/inpaint",
        "description": "Explains image-and-mask inputs for modern inpainting. This demo uses eight stored patterns to expose the ambiguity, not a diffusion network."
      }
    ]
  },
  "best-shot": {
    "implementation": "demos/learning.js",
    "sources": [
      {
        "title": "Choosing a scoring objective",
        "publisher": "Google Machine Learning",
        "url": "https://developers.google.com/machine-learning/recommendation/dnn/scoring",
        "description": "Explains why a scoring objective changes what a recommendation system favors. It provides the ranking principle, not a photo-quality model used here."
      }
    ]
  },
  "receipt": {
    "implementation": "demos/vision.js",
    "sources": [
      {
        "title": "Text recognition",
        "publisher": "Google ML Kit",
        "url": "https://developers.google.com/ml-kit/vision/text-recognition/v2",
        "description": "Documents text detection, recognition, and structured results in ML Kit. This small example only matches pre-separated digit images."
      }
    ]
  },
  "parking": {
    "implementation": "demos/vision.js",
    "sources": [
      {
        "title": "Nearest neighbors",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/neighbors.html",
        "description": "Explains classification using nearby examples. This occupancy demo uses one intensity feature and known bay boundaries."
      }
    ]
  },
  "arrival": {
    "implementation": "demos/signals.js",
    "sources": [
      {
        "title": "Linear regression",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/linear_model.html#ordinary-least-squares",
        "description": "Explains fitting a numerical relationship to observations. This demo fits 90 generated journeys."
      },
      {
        "title": "Traffic prediction with graph neural networks",
        "publisher": "Google DeepMind · 2020",
        "url": "https://deepmind.google/blog/traffic-prediction-with-advanced-graph-neural-networks/",
        "description": "A 2020 account of graph neural networks for Google Maps ETAs. It documents the broader application, not the linear model running here."
      }
    ]
  },
  "electricity": {
    "implementation": "demos/signals.js",
    "sources": [
      {
        "title": "Linear regression",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/linear_model.html#ordinary-least-squares",
        "description": "Explains the fitted numerical model used here. The household data, temperature relationship, and displayed range are synthetic."
      }
    ]
  },
  "water-leak": {
    "implementation": "demos/signals.js",
    "sources": [
      {
        "title": "Cumulative sum control charts",
        "publisher": "NIST Engineering Statistics Handbook",
        "url": "https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc323.htm",
        "description": "Explains cumulative change detection. This demo uses a simplified capped accumulation rule on synthetic hourly readings."
      }
    ]
  },
  "temperature": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "Model-free learning and Q-learning",
        "publisher": "UC Berkeley · CS 188",
        "url": "https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mfl.html",
        "description": "Explains learning action values from rewards. This controller uses tabular Q-learning in a small simulated room."
      }
    ]
  },
  "deliveries": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "The traveling salesperson problem",
        "publisher": "Google OR-Tools",
        "url": "https://developers.google.com/optimization/routing/tsp",
        "description": "Defines the traveling salesperson problem and demonstrates route optimization. This local solver searches the small tour exactly; it does not run OR-Tools."
      }
    ]
  },
  "laundry": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "Constraint optimization",
        "publisher": "Google OR-Tools",
        "url": "https://developers.google.com/optimization/cp",
        "description": "Explains finding combinations that satisfy constraints, with scheduling as an application. This demo runs its own small backtracking solver."
      }
    ]
  },
  "small-room": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "Solving constraint satisfaction problems",
        "publisher": "UC Berkeley · CS 188",
        "url": "https://inst.eecs.berkeley.edu/~cs188/textbook/csp/solving.html",
        "description": "Explains revisiting earlier choices when a constraint cannot be satisfied. The room geometry and furniture rules are local teaching examples."
      }
    ]
  },
  "suitcase": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "Solving constraint satisfaction problems",
        "publisher": "UC Berkeley · CS 188",
        "url": "https://inst.eecs.berkeley.edu/~cs188/textbook/csp/solving.html",
        "description": "Explains searching assignments and undoing choices that block later ones. Here the assignments are item positions and rotations."
      }
    ]
  },
  "pantry": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "State spaces and search problems",
        "publisher": "UC Berkeley · CS 188",
        "url": "https://inst.eecs.berkeley.edu/~cs188/textbook/search/state.html",
        "description": "Introduces actions, states, and goals in planning. This example performs prerequisite checking over a fixed plan library; it does not search for new recipes."
      }
    ]
  },
  "recycling": {
    "implementation": "demos/learning.js",
    "sources": [
      {
        "title": "Nearest neighbors",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/neighbors.html",
        "description": "Explains the recognition stage used here. The disposal policies are authored rules and are not taken from this reference."
      }
    ]
  },
  "vacuum": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "Model-free learning and Q-learning",
        "publisher": "UC Berkeley · CS 188",
        "url": "https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mfl.html",
        "description": "Explains Q-learning through rewards and action values. The local room is a small deterministic grid, not a commercial robot model."
      }
    ]
  },
  "board-game": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "Minimax",
        "publisher": "UC Berkeley · CS 188",
        "url": "https://inst.eecs.berkeley.edu/~cs188/textbook/games/minimax.html",
        "description": "Explains adversarial search and choosing moves against an optimal opponent. This demo implements minimax on tic-tac-toe."
      }
    ]
  },
  "puzzle": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "Solving constraint satisfaction problems",
        "publisher": "UC Berkeley · CS 188",
        "url": "https://inst.eecs.berkeley.edu/~cs188/textbook/csp/solving.html",
        "description": "Explains systematic constraint search and backing out of dead ends. The local puzzle uses the same idea on a 4 × 4 board."
      }
    ]
  },
  "game-character": {
    "implementation": "demos/planning.js",
    "sources": [
      {
        "title": "Model-free learning and Q-learning",
        "publisher": "UC Berkeley · CS 188",
        "url": "https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mfl.html",
        "description": "Explains learning long-term action values through experience. This demo uses tabular Q-learning with explicit goal and hazard rewards."
      }
    ]
  },
  "image-noise": {
    "implementation": "demos/generative.js",
    "sources": [
      {
        "title": "Denoising Diffusion Probabilistic Models",
        "publisher": "Ho, Jain and Abbeel · 2020",
        "url": "https://hojonathanho.github.io/diffusion/",
        "description": "The authors’ project page for denoising diffusion models. The local eight-pattern process illustrates iterative denoising without implementing the paper’s neural network."
      }
    ]
  },
  "upscale": {
    "implementation": "demos/generative.js",
    "sources": [
      {
        "title": "Example-Based Super-Resolution",
        "publisher": "Freeman, Jones and Pasztor · 2002",
        "url": "https://people.csail.mit.edu/billf/publications/Example-Based_Super_Resolution.pdf",
        "description": "Original research on estimating missing detail from example image patches. This demo reduces the idea to matching eight whole patterns."
      }
    ]
  },
  "captions": {
    "implementation": "demos/signals.js",
    "sources": [
      {
        "title": "Dynamic time warping",
        "publisher": "Meinard Müller · International Audio Laboratories",
        "url": "https://www.audiolabs-erlangen.de/resources/MIR/FMP/C3/C3S2_DTWbasic.html",
        "description": "Explains how dynamic time warping aligns two sequences. That alignment is the central comparison step in this four-word recognizer."
      }
    ]
  },
  "separate-music": {
    "implementation": "demos/signals.js",
    "sources": [
      {
        "title": "Music source separation with Hybrid Demucs",
        "publisher": "PyTorch Audio",
        "url": "https://docs.pytorch.org/audio/stable/tutorials/hybrid_demucs_tutorial.html",
        "description": "Runs a trained Hybrid Demucs model to estimate stems from mixed audio. This local illustration mixes and solos known synthetic stems instead."
      }
    ]
  },
  "movement": {
    "implementation": "demos/vision.js",
    "sources": [
      {
        "title": "Pose landmarks",
        "publisher": "Google MediaPipe",
        "url": "https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker",
        "description": "Documents detecting body landmarks from images or video. This demo starts from generated landmarks and never uses a camera."
      }
    ]
  },
  "crowds": {
    "implementation": "demos/signals.js",
    "sources": [
      {
        "title": "Linear regression",
        "publisher": "scikit-learn",
        "url": "https://scikit-learn.org/stable/modules/linear_model.html#ordinary-least-squares",
        "description": "Explains fitting a numerical target from input features. The day, rain, and time relationships in this demo are synthetic."
      }
    ]
  }
};
