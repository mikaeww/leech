// Starting points for the Colours page: whole paint settings with a name. Every colour stays changeable after;
// each window's text reads at 4.5:1 on all its colours (check:ui paint-presets).
export const PRESETS = [
  ['Grey', null],
  ['Leech', { window: { kind: 'gradient', colours: ['#0b2a6f', '#045af2', '#6544ee'], shape: 'linear', angle: 160 }, accent: '#045af2', dots: ['#045af2', '#22b8e8'] }],
  ['Sky', { window: { kind: 'gradient', colours: ['#cfe2ff', '#e6dcff', '#ffd9ec'], shape: 'linear', angle: 120 }, accent: '#4f6bed', dots: ['#7aa2f7', '#c99af0'] }],
  ['Dusk', { window: { kind: 'gradient', colours: ['#24164a', '#6e2b6a', '#b04462'], shape: 'linear', angle: 200 }, accent: '#b04462', dots: ['#7a5cff', '#ff7a9a'] }],
  ['Forest', { window: { kind: 'gradient', colours: ['#0e2a21', '#2b5a3c'], shape: 'radial' }, accent: '#3f8f5a', dots: ['#3f8f5a', '#b5d36b'] }],
  ['Ember', { window: { kind: 'gradient', colours: ['#3b0d0c', '#7a2416', '#b8441d'], shape: 'linear', angle: 135, dither: true }, accent: '#c4461f', dots: ['#e0582a', '#ffc15e'], dot: 5 }],
  ['Sand', { window: { kind: 'colour', colours: ['#ebe1d1'] }, accent: '#a35a1c', sheet: '#faf6ef', dots: ['#d6c2a0', '#c49a70'] }],
  ['Camp', { window: { kind: 'gradient', colours: ['#0a1420', '#10261f', '#1b3a2a'], shape: 'linear', angle: 180 }, accent: '#e8823a', dots: ['#dfe8e1', '#f0a04b'], scene: 'camp' }],
  ['Cabin', { window: { kind: 'gradient', colours: ['#4b4f50', '#2a2c27', '#15170f'], shape: 'linear', angle: 160 }, accent: '#d08a4a', dots: ['#a9b0ab', '#d08a4a'], scene: 'cabin' }],
  ['Winter', { window: { kind: 'gradient', colours: ['#0b1424', '#16263d', '#24384f'], shape: 'linear', angle: 180 }, accent: '#8fd3ff', dots: ['#d7f5ff', '#7dffc4'], scene: 'winter' }],
  ['Sakura', { window: { kind: 'gradient', colours: ['#160f1f', '#2e1830', '#48203a'], shape: 'linear', angle: 180 }, accent: '#ff7aa8', dots: ['#ffe4ee', '#ff7aa8'], scene: 'sakura' }],
  ['Beach', { window: { kind: 'gradient', colours: ['#1d1638', '#4a2350', '#7a3049'], shape: 'linear', angle: 180 }, accent: '#ff8a5c', dots: ['#ffd27a', '#ff6f7d'], scene: 'beach' }],
  ['Reef', { window: { kind: 'gradient', colours: ['#03263a', '#044056', '#05586b'], shape: 'linear', angle: 180 }, accent: '#2fd4c4', dots: ['#bff6ff', '#2fd4c4'], scene: 'underwater' }],
  ['Space', { window: { kind: 'gradient', colours: ['#03040b', '#0a0f2c', '#1a0f33'], shape: 'radial' }, accent: '#8f7bff', dots: ['#a8c7ff', '#c78bff'], scene: 'space' }],
  ['City', { window: { kind: 'gradient', colours: ['#07060f', '#120d2a', '#1d0f38'], shape: 'linear', angle: 180 }, accent: '#ff4fd8', dots: ['#4fe3ff', '#ff4fd8'], scene: 'city' }],
  ['Synthwave', { window: { kind: 'gradient', colours: ['#0d0221', '#261447', '#541b5e'], shape: 'linear', angle: 180 }, accent: '#ff2975', dots: ['#ffd319', '#ff2975'], scene: 'synthwave' }],
  ['Night', { window: { kind: 'colour', colours: ['#0b0d12'] }, accent: '#8ab4ff', sheet: '#12151c', dots: ['#2b3550', '#3d4f80'] }]
]
