// Concise explanations for the back of each demonstration card.
export const concepts = {
  "next-song": {
    "name": "Content-based recommendation",
    "what": "A recommender ranks items by how closely their features match the preferences suggested by your previous choices.",
    "how": [
      {
        "title": "Describe the songs",
        "text": "Give songs values for energy, acoustic character, and mood so their qualities can be compared."
      },
      {
        "title": "Build your taste",
        "text": "Average the features of liked songs. A new like moves the profile toward that song."
      },
      {
        "title": "Rank the matches",
        "text": "Rank remaining songs by their distance from your profile. Skipping only removes a song."
      }
    ],
    "caveat": "These three authored features cannot represent a favorite lyric, a personal memory, or every reason to enjoy music."
  },
  "photo-groups": {
    "name": "Clustering",
    "what": "Clustering discovers groups of similar examples without being given a category name for each group beforehand.",
    "how": [
      {
        "title": "Describe each photo",
        "text": "Two authored values control the sun, mountains, and shading. They also serve as comparison features."
      },
      {
        "title": "Connect close neighbors",
        "text": "Join photos with nearby feature values. Stricter similarity requirements remove connections without changing the pictures."
      },
      {
        "title": "Form the groups",
        "text": "Collect connected photos into groups. A chain can join pictures that are not directly similar."
      }
    ],
    "caveat": "These groups reflect authored features, not learned recognition of people, places, or the meaning of a photograph."
  },
  "handwriting": {
    "name": "Image classification",
    "what": "Image classification chooses a label by comparing a picture’s visual evidence with patterns associated with known categories.",
    "how": [
      {
        "title": "Read the pixels",
        "text": "Turn the drawing into 35 light or dark pixels. Each changed stroke alters the evidence."
      },
      {
        "title": "Compare stored shapes",
        "text": "Compare each pixel with ten digit templates. Each disagreement adds one to the distance."
      },
      {
        "title": "Choose the nearest",
        "text": "The template with fewest disagreements supplies the answer. Equal counts can leave a tie."
      }
    ],
    "caveat": "This matcher stores one shape per digit. Larger trained classifiers learn features from many examples, but still make mistakes."
  },
  "spam": {
    "name": "Supervised text classification",
    "what": "A text classifier learns which words are associated with labeled categories, then uses that evidence on another message.",
    "how": [
      {
        "title": "Count labeled words",
        "text": "Count words in messages marked Keep or Spam. These counts provide evidence for each category."
      },
      {
        "title": "Teach another example",
        "text": "Add the current message to its chosen category, strengthening that association for its words."
      },
      {
        "title": "Combine the evidence",
        "text": "Combine evidence for a message’s words. Choose the stronger category, even for new sentences."
      }
    ],
    "caveat": "This model ignores word order and intent. Repeated incorrect labels can teach it to make consistent mistakes."
  },
  "similar-products": {
    "name": "Visual similarity search",
    "what": "Visual search finds items resembling an input by comparing numerical descriptions of their appearance rather than their names.",
    "how": [
      {
        "title": "Describe the input",
        "text": "Describe the bowl using tone and roundness. Stored designs have the same two features."
      },
      {
        "title": "Measure the differences",
        "text": "Combine differences in tone and shape into a distance. A smaller distance means closer resemblance."
      },
      {
        "title": "Return nearby designs",
        "text": "Rank the closest designs first. Selecting a result uses it for the next search."
      }
    ],
    "caveat": "These authored features describe appearance, not material or quality. Trained systems can learn richer features from images."
  },
  "plant": {
    "name": "Classification and uncertainty",
    "what": "Classification chooses a familiar category; an uncertainty rule decides whether the evidence is strong enough to answer.",
    "how": [
      {
        "title": "Measure the leaf",
        "text": "Compare the leaf’s width and lobed edges with the features of four labeled examples."
      },
      {
        "title": "Compare the alternatives",
        "text": "Near-equal distances suggest ambiguity. Being far from every example suggests an unfamiliar shape."
      },
      {
        "title": "Answer or abstain",
        "text": "Return the nearest label when it fits clearly. Otherwise, the thresholds produce “not sure.”"
      }
    ],
    "caveat": "The closest familiar drawing need not be correct. Four examples and hand-set thresholds cannot reliably identify real plants."
  },
  "best-shot": {
    "name": "Ranking with an objective",
    "what": "A ranking system orders candidates according to stated priorities, so the same photographs can produce different winners.",
    "how": [
      {
        "title": "Measure the qualities",
        "text": "Give each photograph values for sharpness, exposure, and expression. Only these qualities affect its score."
      },
      {
        "title": "Apply your priorities",
        "text": "Multiply each quality by its chosen weight, then add the contributions into a total."
      },
      {
        "title": "Rank the totals",
        "text": "Place the highest score first. Changing priorities can change the winner without changing any photograph."
      }
    ],
    "caveat": "Scores use authored features and your weights. Unmeasured qualities, such as a meaningful moment, cannot influence the result."
  },
  "recycling": {
    "name": "Recognition followed by rules",
    "what": "A system can combine recognition with rules: estimate what an object is, then decide what to do next.",
    "how": [
      {
        "title": "Recognize the material",
        "text": "Compare appearance features with labeled material examples. Contamination can shift features toward another category."
      },
      {
        "title": "Apply the policy",
        "text": "Look up the recognized material’s collection action. Different policies can act on the same recognition."
      },
      {
        "title": "Check the exception",
        "text": "Above the contamination threshold, request cleaning. This explicit rule overrides the usual collection action."
      }
    ],
    "caveat": "Materials and policies here are fictional. Recognition mistakes and unsuitable rules are separate problems requiring different fixes."
  },
  "restore-photo": {
    "name": "Image inpainting",
    "what": "Inpainting fills missing image regions with plausible detail constrained by visible pixels and patterns the model already knows.",
    "how": [
      {
        "title": "Keep visible evidence",
        "text": "Hide a strip of pixels. The model sees only the remaining region, which repairs must preserve."
      },
      {
        "title": "Compare possible originals",
        "text": "Compare eight stored patterns with visible pixels. Missing evidence can leave several candidates equally plausible."
      },
      {
        "title": "Fill the gap",
        "text": "Copy missing detail from a plausible candidate. Revealing the original tests against withheld information."
      }
    ],
    "caveat": "This example uses stored patterns, not photographs. Matching every visible pixel does not guarantee the hidden original."
  },
  "image-noise": {
    "name": "Iterative image generation",
    "what": "Denoising builds an image through repeated estimates, turning random pixels toward structures compatible with patterns the model knows.",
    "how": [
      {
        "title": "Begin with noise",
        "text": "Start with random pixels. Eight stored patterns provide possible structures for the emerging image."
      },
      {
        "title": "Estimate cleaner pixels",
        "text": "Weight patterns by their fit, move toward their combined estimate, and add a little randomness."
      },
      {
        "title": "Repeat the update",
        "text": "Repeat using each result as input while reducing noise. Different starting samples can produce different patterns."
      }
    ],
    "caveat": "This uses a fixed pattern library. Real diffusion networks learn denoising from image examples rather than stored templates."
  },
  "upscale": {
    "name": "Super-resolution",
    "what": "Super-resolution estimates fine detail from a small image, using familiar relationships between low-resolution evidence and more detailed pictures.",
    "how": [
      {
        "title": "Observe the input",
        "text": "Shrinking combines pixels and loses detail. The remaining small pixels supply all the reconstruction’s evidence."
      },
      {
        "title": "Find familiar detail",
        "text": "Compare the input with reduced versions of eight stored patterns. The nearest supplies a detailed candidate."
      },
      {
        "title": "Return the larger image",
        "text": "Compare the candidate with simply repeating pixels. Editing the input can change the winner."
      }
    ],
    "caveat": "This chooses among eight stored patterns. Sharper detail can still be wrong for an unfamiliar or damaged input."
  }
};
