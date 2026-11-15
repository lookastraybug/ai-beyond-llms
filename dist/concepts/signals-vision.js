// Names, accessible definitions, and limits; guided visuals are in walkthroughs/.
export const concepts = {
  "voice-isolation": {
    "name": "Speech enhancement",
    "what": "Speech enhancement estimates a clearer recording from overlapping voice and noise, changing sound rather than recognizing words.",
    "caveat": "This filter receives a clean reference. Neural enhancement learns useful patterns from examples of speech and noise."
  },
  "sound-alerts": {
    "name": "Audio classification",
    "what": "Audio classification assigns a category to a sound pattern, letting a doorbell or knock produce an alert.",
    "caveat": "This classifier knows three synthesized sounds. Unfamiliar or obscured recordings still receive one of those familiar labels."
  },
  "odd-purchase": {
    "name": "Anomaly detection",
    "what": "Anomaly detection identifies observations unlike a familiar pattern, without needing labeled examples of every possible problem beforehand.",
    "caveat": "Unusual does not mean fraudulent; familiar does not mean safe. This score measures resemblance to synthetic purchases."
  },
  "arrival": {
    "name": "Prediction with regression",
    "what": "Regression learns from examples, then uses distance, traffic, and departure time to estimate a new journey’s duration.",
    "caveat": "These journeys are synthetic. Unexpected events and factors absent from the inputs cannot influence the prediction."
  },
  "electricity": {
    "name": "Prediction with regression",
    "what": "An electricity forecast learns how consumption relates to conditions, then estimates another day’s use from expected conditions.",
    "caveat": "The data and relationships are synthetic. Unexpected appliance use can change consumption without changing the model’s inputs."
  },
  "crowds": {
    "name": "Prediction with regression",
    "what": "A crowd forecast learns associations between visitor counts and conditions such as the day, weather, and visiting hour.",
    "caveat": "These are generated counts, not live forecasts. Unexpected events can bring visitors the supplied features never describe."
  },
  "water-leak": {
    "name": "Cumulative change detection",
    "what": "Cumulative change detection adds evidence over time, so repeated small differences can outweigh one large spike.",
    "caveat": "This detector uses hand-set rules and synthetic readings. A persistent change is not proof of a leak."
  },
  "follow-subject": {
    "name": "Tracking over time",
    "what": "Tracking combines observations with motion predictions, continuing a position estimate briefly when a visible detection disappears.",
    "caveat": "These detections are simulated. The tracker predicts motion; it cannot detect people in images or see through walls."
  },
  "remove-background": {
    "name": "Image segmentation",
    "what": "Image segmentation decides which pixels belong to a subject, creating a mask that selects what remains in a cutout.",
    "caveat": "This synthetic rule uses intensity alone. Trained models learn richer visual patterns, but similar appearances can still mislead."
  },
  "receipt": {
    "name": "Optical character recognition",
    "what": "Optical character recognition turns pictures of written symbols into characters another program can use for calculations.",
    "caveat": "These are damaged templates, not general receipts. Correct arithmetic cannot repair a recognition mistake passed into the calculation."
  },
  "parking": {
    "name": "Visual classification",
    "what": "Visual classification assigns categories from appearance, such as whether a parking bay looks occupied or empty.",
    "caveat": "This classifier uses generated pixels, not car drawings. A shadow can fool it without any car being present."
  },
  "captions": {
    "name": "Acoustic speech recognition",
    "what": "Speech recognition maps sound to words. This example compares acoustic sequences with recordings of four known words.",
    "caveat": "These synthetic recordings share one voice. The matcher cannot transcribe sentences or recognize words outside its four-word vocabulary."
  },
  "separate-music": {
    "name": "Music source separation",
    "what": "Source separation estimates individual sounds within a mixed recording, such as bass, drums, and voice overlapping in music.",
    "caveat": "This player uses known generated tracks. Muting illustrates the desired result; it does not perform learned source separation."
  },
  "movement": {
    "name": "Pose recognition and control",
    "what": "A pose-based interface recognizes a body pose from observed joint positions, then maps it to an action.",
    "caveat": "No camera model runs here. Generated landmarks let you test observation errors, pose recognition, and the resulting action."
  }
};
