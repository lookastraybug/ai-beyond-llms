// Concise explanations for the back of each demonstration card.
export const concepts = {
  "voice-isolation": {
    "name": "Speech enhancement",
    "what": "Speech enhancement estimates a clearer recording from overlapping voice and noise, changing sound rather than recognizing words.",
    "how": [
      {
        "title": "Divide the sound",
        "text": "Measure frequency bands in short sound windows. Voice and noise can overlap within each band."
      },
      {
        "title": "Estimate what remains",
        "text": "Use the clean clip’s average frequency pattern and known noise level to reduce noisy bands."
      },
      {
        "title": "Rebuild the recording",
        "text": "Combine filtered windows into a new recording. Quieter speech can disappear along with the noise."
      }
    ],
    "caveat": "This filter receives a clean reference. Neural enhancement learns useful patterns from examples of speech and noise."
  },
  "sound-alerts": {
    "name": "Audio classification",
    "what": "Audio classification assigns a category to a sound pattern, letting a doorbell or knock produce an alert.",
    "how": [
      {
        "title": "Describe the sound",
        "text": "Measure frequency-band energy and how strongly the sound arrives in bursts. These form its features."
      },
      {
        "title": "Compare known examples",
        "text": "Compare those features with stored doorbell, knock, and wind examples to find the closest match."
      },
      {
        "title": "Choose the alert",
        "text": "Use that example’s label. Added noise changes features and can shift the recording toward another category."
      }
    ],
    "caveat": "This classifier knows three synthesized sounds. Unfamiliar or obscured recordings still receive one of those familiar labels."
  },
  "odd-purchase": {
    "name": "Anomaly detection",
    "what": "Anomaly detection identifies observations unlike a familiar pattern, without needing labeled examples of every possible problem beforehand.",
    "how": [
      {
        "title": "Describe past purchases",
        "text": "Describe purchases by amount and time. Scale both so their numerical units do not dominate."
      },
      {
        "title": "Measure the difference",
        "text": "Find the new purchase’s five nearest historical neighbors. Their average distance measures its difference."
      },
      {
        "title": "Flag a large difference",
        "text": "Compare that score with a fixed boundary. Crossing it flags the purchase as unusual."
      }
    ],
    "caveat": "Unusual does not mean fraudulent; familiar does not mean safe. This score measures resemblance to synthetic purchases."
  },
  "arrival": {
    "name": "Prediction with regression",
    "what": "Regression learns from examples, then uses distance, traffic, and departure time to estimate a new journey’s duration.",
    "how": [
      {
        "title": "Collect journey examples",
        "text": "Pair journey conditions with travel times. The selected inputs determine what information the model can use."
      },
      {
        "title": "Fit the weights",
        "text": "Adjust a starting estimate and input weights until predictions closely match the training examples."
      },
      {
        "title": "Estimate another journey",
        "text": "Multiply new inputs by fitted weights, then add their contributions to estimate travel time."
      }
    ],
    "caveat": "These journeys are synthetic. Unexpected events and factors absent from the inputs cannot influence the prediction."
  },
  "electricity": {
    "name": "Prediction with regression",
    "what": "An electricity forecast learns how consumption relates to conditions, then estimates another day’s use from expected conditions.",
    "how": [
      {
        "title": "Collect usage examples",
        "text": "Pair consumption with recent use, temperature, and day type. These are the available inputs."
      },
      {
        "title": "Fit the relationship",
        "text": "Fit a starting estimate and feature weights. Here, both hot and cold conditions increase demand."
      },
      {
        "title": "Predict another day",
        "text": "Multiply new inputs by their learned weights, then add their contributions to estimate electricity use."
      }
    ],
    "caveat": "The data and relationships are synthetic. Unexpected appliance use can change consumption without changing the model’s inputs."
  },
  "crowds": {
    "name": "Prediction with regression",
    "what": "A crowd forecast learns associations between visitor counts and conditions such as the day, weather, and visiting hour.",
    "how": [
      {
        "title": "Observe previous visits",
        "text": "Pair visitor counts with time, day type, and weather. These features supply evidence for prediction."
      },
      {
        "title": "Fit the weights",
        "text": "Fit a starting estimate and feature weights to those counts. Contributions raise or lower predictions."
      },
      {
        "title": "Compare visiting times",
        "text": "Apply the fitted relationship across several hours, producing a curve of attendance under the chosen conditions."
      }
    ],
    "caveat": "These are generated counts, not live forecasts. Unexpected events can bring visitors the supplied features never describe."
  },
  "water-leak": {
    "name": "Cumulative change detection",
    "what": "Cumulative change detection adds evidence over time, so repeated small differences can outweigh one large spike.",
    "how": [
      {
        "title": "Compare the usual level",
        "text": "Compare each measurement with a baseline. The generated trace includes normal fluctuations and brief bursts."
      },
      {
        "title": "Accumulate the differences",
        "text": "Higher readings add evidence; lower readings reduce it. Keep scores nonnegative and cap each contribution."
      },
      {
        "title": "Detect a persistent change",
        "text": "Raise an alert when accumulated evidence crosses the boundary. Several modest excesses can trigger it."
      }
    ],
    "caveat": "This detector uses hand-set rules and synthetic readings. A persistent change is not proof of a leak."
  },
  "follow-subject": {
    "name": "Tracking over time",
    "what": "Tracking combines observations with motion predictions, continuing a position estimate briefly when a visible detection disappears.",
    "how": [
      {
        "title": "Predict the position",
        "text": "Use the previous position and estimated motion to predict the person’s location next frame."
      },
      {
        "title": "Correct the estimate",
        "text": "Compare the observation with the prediction. Reliable observations receive more influence; noisy ones receive less."
      },
      {
        "title": "Continue without a sighting",
        "text": "Behind the wall, predict motion while uncertainty grows. Later observations can correct the estimate."
      }
    ],
    "caveat": "These detections are simulated. The tracker predicts motion; it cannot detect people in images or see through walls."
  },
  "remove-background": {
    "name": "Image segmentation",
    "what": "Image segmentation decides which pixels belong to a subject, creating a mask that selects what remains in a cutout.",
    "how": [
      {
        "title": "Find foreground evidence",
        "text": "Use the head’s average intensity as a reference for pixels belonging to the subject."
      },
      {
        "title": "Classify every pixel",
        "text": "Compare each pixel with that reference. A tolerance decides which intensities are similar enough."
      },
      {
        "title": "Apply the mask",
        "text": "Keep selected pixels. Tight tolerance loses subject detail; loose tolerance can retain unwanted background."
      }
    ],
    "caveat": "This synthetic rule uses intensity alone. Trained models learn richer visual patterns, but similar appearances can still mislead."
  },
  "receipt": {
    "name": "Optical character recognition",
    "what": "Optical character recognition turns pictures of written symbols into characters another program can use for calculations.",
    "how": [
      {
        "title": "Locate the symbols",
        "text": "Full readers must locate text. This example supplies digit boundaries and decimal positions before recognition."
      },
      {
        "title": "Recognize each digit",
        "text": "Compare damaged digits with stored patterns for zero through nine. The closest supplies each number."
      },
      {
        "title": "Add the readings",
        "text": "Convert recognized characters into amounts and add them, even when a digit was read incorrectly."
      }
    ],
    "caveat": "These are damaged templates, not general receipts. Correct arithmetic cannot repair a recognition mistake passed into the calculation."
  },
  "parking": {
    "name": "Visual classification",
    "what": "Visual classification assigns categories from appearance, such as whether a parking bay looks occupied or empty.",
    "how": [
      {
        "title": "Measure each bay",
        "text": "Average the generated bay’s pixel intensities. This feature cannot distinguish car shapes from shadows."
      },
      {
        "title": "Compare familiar categories",
        "text": "Compare that value with empty and occupied examples. The closer example supplies the bay’s category."
      },
      {
        "title": "Count free spaces",
        "text": "Count bays classified as empty. A wrong decision changes the reported total, but not the scene."
      }
    ],
    "caveat": "This classifier uses generated pixels, not car drawings. A shadow can fool it without any car being present."
  },
  "captions": {
    "name": "Acoustic speech recognition",
    "what": "Speech recognition maps sound to words. This example compares acoustic sequences with recordings of four known words.",
    "how": [
      {
        "title": "Describe short windows",
        "text": "Measure frequency-band features in short sound windows to describe how the recording changes over time."
      },
      {
        "title": "Align the sequences",
        "text": "Stretch similar sound patterns in time, allowing matches between words played at different speeds."
      },
      {
        "title": "Choose the closest word",
        "text": "Compare aligned sequences with stored recordings. The smallest distance supplies the word, even through noise."
      }
    ],
    "caveat": "These synthetic recordings share one voice. The matcher cannot transcribe sentences or recognize words outside its four-word vocabulary."
  },
  "separate-music": {
    "name": "Music source separation",
    "what": "Source separation estimates individual sounds within a mixed recording, such as bass, drums, and voice overlapping in music.",
    "how": [
      {
        "title": "Receive the mixture",
        "text": "Sounds add into one waveform. Their original parts are not stored in separate sections."
      },
      {
        "title": "Estimate each contribution",
        "text": "Trained models use learned patterns across frequency and time to estimate each source’s contribution."
      },
      {
        "title": "Return separate tracks",
        "text": "Return tracks for playback or remixing. They may lose detail or retain traces of other instruments."
      }
    ],
    "caveat": "This player uses known generated tracks. Muting illustrates the desired result; it does not perform learned source separation."
  },
  "movement": {
    "name": "Pose recognition and control",
    "what": "A pose-based interface recognizes a body pose from observed joint positions, then maps it to an action.",
    "how": [
      {
        "title": "Locate body landmarks",
        "text": "Vision models estimate joints from images. Here, generated coordinates directly supply this kind of input."
      },
      {
        "title": "Compare familiar poses",
        "text": "Match noisy coordinates with arm-down, halfway, and raised examples. The nearest example determines recognition."
      },
      {
        "title": "Control the paddle",
        "text": "Map the recognized pose to a paddle height. Misread poses change control despite unchanged intended movement."
      }
    ],
    "caveat": "No camera model runs here. Generated landmarks let you test observation errors, pose recognition, and the resulting action."
  }
};
