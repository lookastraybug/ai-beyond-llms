import*as learning from'./demos/learning.js';
import*as signals from'./demos/signals.js';
import*as planning from'./demos/planning.js';
import*as vision from'./demos/vision.js';
import*as generative from'./demos/generative.js';
export const demos={
 'next-song':learning.recommend,'photo-groups':learning.photos,'faster-route':planning.route,
 handwriting:learning.handwriting,spam:learning.spam,'voice-isolation':signals.voice,
 'sound-alerts':signals.soundAlert,'odd-purchase':signals.anomaly,'similar-products':learning.products,
 plant:learning.plant,'follow-subject':vision.tracking,'remove-background':vision.background,
 'restore-photo':generative.restore,'best-shot':learning.bestShot,receipt:vision.receipt,parking:vision.parking,
 arrival:(r,s)=>signals.forecast(r,s,'arrival'),electricity:(r,s)=>signals.forecast(r,s,'electricity'),
 'water-leak':signals.leak,temperature:planning.temperature,deliveries:planning.deliveries,
 laundry:planning.laundry,'small-room':planning.room,suitcase:planning.suitcase,pantry:planning.pantry,
 recycling:learning.recycling,vacuum:(r,s)=>planning.learningGrid(r,s,'vacuum'),
 'board-game':planning.game,puzzle:planning.puzzle,'game-character':planning.learningGrid,
 'image-noise':generative.noise,upscale:generative.upscale,captions:signals.captions,
 'separate-music':signals.separate,movement:vision.movement,crowds:(r,s)=>signals.forecast(r,s,'crowds')
};
