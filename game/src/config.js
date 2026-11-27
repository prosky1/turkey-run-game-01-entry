// Gobble Run tuning: world size, physics constants, the four escape stages
// (farmyard to kitchen), the autumn palette and the obstacle catalogue.

export const VIEW = { width: 1280, height: 720, groundY: 592 };

export const RUN = {
  gravity: 0.95,          // px per frame^2 pulling the turkey down
  jumpVelocity: -16.5,    // first leap off the ground
  flapVelocity: -11.5,    // mid-air wing flap (second jump)
  metersPerPixel: 0.02,   // world scroll -> metres travelled
  escapeMeters: 2400,     // reach the forest gate at this distance to win
  startSpeed: 5.6,        // px/frame at the farmyard gate
  speedPerMeter: 0.0016,  // the run quickens as the kitchen nears
  cornBurstSpeed: 2.6,    // extra speed while a corn burst lasts
  cornBurstFrames: 150,
  stumbleFrames: 55,      // slow, shaky frames after clipping an obstacle
  invulnerableFrames: 110,
  feathers: 3,            // lives, drawn as tail feathers in the HUD
};

export const CHASE = {
  gapStart: 62,           // farmer gap, 0..100 (0 means caught)
  gapMax: 100,
  farmerDrift: 0.012,     // gap lost per frame just from running
  farmerDriftGrowth: 0.000012, // the farmer gets faster with distance
  stumbleGapLoss: 16,     // gap lost when the turkey trips
  cornGapGain: 11,        // gap won back by grabbing corn
  warningGap: 26,         // below this the HUD shouts FARMER!
};

export const STAGES = [
  { name: 'FARMYARD',  from: 0,    to: 600,  sky: ['#ffd9a0', '#ffb36b'], hill: '#d97b3f', far: '#b85c2e',
    ground: '#8a5a33', groundDark: '#6e4525', accent: '#e2543e' },
  { name: 'CORNFIELD', from: 600,  to: 1200, sky: ['#ffe3a3', '#ffc46b'], hill: '#c9a13b', far: '#a87f2c',
    ground: '#7d5a2a', groundDark: '#63471f', accent: '#f2c94c' },
  { name: 'THE BARN',  from: 1200, to: 1800, sky: ['#f7c98b', '#e88a4f'], hill: '#a0522d', far: '#7e3f22',
    ground: '#6e4a2b', groundDark: '#553620', accent: '#b3392b' },
  { name: 'KITCHEN',   from: 1800, to: 2400, sky: ['#f3e3c8', '#e8c9a0'], hill: '#c9a27a', far: '#a87f5c',
    ground: '#8d8d94', groundDark: '#6f6f77', accent: '#b3392b' },
];

export const PALETTE = {
  ink: '#3a2415',
  cream: '#fff3dc',
  rust: '#c1442e',
  burntOrange: '#e07b39',
  gold: '#f2c94c',
  olive: '#7a8b3d',
  soil: '#5d3d22',
  turkeyBody: '#8a5a33',
  turkeyDark: '#6e4525',
  turkeyFan: ['#c1442e', '#e07b39', '#f2c94c', '#e07b39', '#c1442e'],
  farmerShirt: '#b3392b',
  farmerPants: '#4a5d7a',
  metal: '#c9ccd4',
  metalDark: '#8d929e',
};

export const OBSTACLES = {
  fence:   { w: 64,  h: 92,  fly: false, jumpable: true,  label: 'Fence' },
  hay:     { w: 96,  h: 72,  fly: false, jumpable: true,  label: 'Hay bale' },
  oven:    { w: 118, h: 128, fly: false, jumpable: true,  label: 'Hot oven' },
  mud:     { w: 150, h: 26,  fly: false, jumpable: false, label: 'Mud puddle', slow: true },
  knife:   { w: 92,  h: 30,  fly: true,  jumpable: false, label: 'Carving knife', flyY: 150 },
  pin:     { w: 120, h: 34,  fly: true,  jumpable: false, label: 'Rolling pin', flyY: 168 },
  crate:   { w: 84,  h: 84,  fly: false, jumpable: true,  label: 'Crate stack' },
  sack:    { w: 70,  h: 66,  fly: false, jumpable: true,  label: 'Feed sack' },
};

export const STAGE_OBSTACLES = [
  ['fence', 'hay', 'mud', 'sack'],
  ['fence', 'hay', 'knife', 'mud'],
  ['crate', 'fence', 'knife', 'pin', 'sack'],
  ['oven', 'knife', 'pin', 'crate'],
];
