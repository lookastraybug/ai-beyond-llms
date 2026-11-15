// Names, accessible definitions, and limits; guided visuals are in walkthroughs/.
export const concepts = {
  "next-song": {
    "name": "Content-based recommendation",
    "what": "A recommender ranks items by how closely their features match the preferences suggested by your previous choices.",
    "caveat": "These three authored features cannot represent a favorite lyric, a personal memory, or every reason to enjoy music."
  },
  "photo-groups": {
    "name": "Clustering",
    "what": "Clustering discovers groups of similar examples without being given a category name for each group beforehand.",
    "caveat": "These groups reflect authored features, not learned recognition of people, places, or the meaning of a photograph."
  },
  "handwriting": {
    "name": "Image classification",
    "what": "Image classification chooses a label by comparing a picture’s visual evidence with patterns associated with known categories.",
    "caveat": "This matcher stores one shape per digit. Larger trained classifiers learn features from many examples, but still make mistakes."
  },
  "spam": {
    "name": "Supervised text classification",
    "what": "A text classifier learns which words are associated with labeled categories, then uses that evidence on another message.",
    "caveat": "This model ignores word order and intent. Repeated incorrect labels can teach it to make consistent mistakes."
  },
  "similar-products": {
    "name": "Visual similarity search",
    "what": "Visual search finds items resembling an input by comparing numerical descriptions of their appearance rather than their names.",
    "caveat": "These authored features describe appearance, not material or quality. Trained systems can learn richer features from images."
  },
  "plant": {
    "name": "Classification and uncertainty",
    "what": "Classification chooses a familiar category; an uncertainty rule decides whether the evidence is strong enough to answer.",
    "caveat": "The closest familiar drawing need not be correct. Four examples and hand-set thresholds cannot reliably identify real plants."
  },
  "best-shot": {
    "name": "Ranking with an objective",
    "what": "A ranking system orders candidates according to stated priorities, so the same photographs can produce different winners.",
    "caveat": "Scores use authored features and your weights. Unmeasured qualities, such as a meaningful moment, cannot influence the result."
  },
  "recycling": {
    "name": "Recognition followed by rules",
    "what": "A system can combine recognition with rules: estimate what an object is, then decide what to do next.",
    "caveat": "Materials and policies here are fictional. Recognition mistakes and unsuitable rules are separate problems requiring different fixes."
  },
  "restore-photo": {
    "name": "Image inpainting",
    "what": "Inpainting fills missing image regions with plausible detail constrained by visible pixels and patterns the model already knows.",
    "caveat": "This example uses stored patterns, not photographs. Matching every visible pixel does not guarantee the hidden original."
  },
  "image-noise": {
    "name": "Iterative image generation",
    "what": "Denoising builds an image through repeated estimates, turning random pixels toward structures compatible with patterns the model knows.",
    "caveat": "This uses a fixed pattern library. Real diffusion networks learn denoising from image examples rather than stored templates."
  },
  "upscale": {
    "name": "Super-resolution",
    "what": "Super-resolution estimates fine detail from a small image, using familiar relationships between low-resolution evidence and more detailed pictures.",
    "caveat": "This chooses among eight stored patterns. Sharper detail can still be wrong for an unfamiliar or damaged input."
  }
};
