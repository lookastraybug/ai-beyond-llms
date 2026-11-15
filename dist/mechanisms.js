import { mechanisms as learning } from './mechanisms/learning.js';
import { mechanisms as planning } from './mechanisms/planning.js';
import { mechanisms as signalsVision } from './mechanisms/signals-vision.js';
export const mechanisms = { ...learning, ...planning, ...signalsVision };
