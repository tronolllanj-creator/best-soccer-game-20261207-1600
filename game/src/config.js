export const CONFIG = {
  width: 1280,
  height: 720,
  pitchWidth: 1160,
  pitchHeight: 600,
  goalMouth: 140,
  goalDepth: 36,
  matchLength: 120,
  moveSpeed: 240,
  sprintSpeed: 330,
  staminaDrain: 22,
  staminaRegen: 10,
  passSpeed: 520,
  shotSpeedMin: 700,
  shotSpeedMax: 950
};

export const PALETTE = {
  pitchLight: '#3fae5a',
  pitchDark: '#379e4e',
  pitchLine: '#f4f6ff',
  pitchLineDim: '#d8e8dc',
  homeKit: '#e05a4e',
  homeKitDark: '#a83a32',
  homeShorts: '#f4f6ff',
  awayKit: '#2a7a8c',
  awayKitDark: '#1d5a68',
  awayShorts: '#f4f6ff',
  skin: '#e8b98a',
  skinDark: '#b98a5e',
  ballWhite: '#f4f6ff',
  ballBlack: '#22242a',
  crowdA: '#ffd94d',
  crowdB: '#e05a4e',
  crowdC: '#59c8e8',
  crowdD: '#f4f6ff',
  netWhite: '#e8ecf2',
  goalFrame: '#f4f6ff',
  hudText: '#eaf2f7',
  hudDim: '#9ab0c0',
  panel: '#0a0e1acc',
  amber: '#f0a040',
  green: '#59d867',
  red: '#e05a4e',
  text: '#efe6d0',
  muted: '#9a8f7a'
};

export const NAMES = {
  home: [
    "Mara Voss",
    "Joren Pike",
    "Sable Renn",
    "Ivo Kett",
    "Asha Durn"
  ],
  away: [
    "Pell Marrow",
    "Tarn Rill",
    "Keth Ostra",
    "Veyl Cinder",
    "Bram Sable"
  ]
};

export const TEAMS = {
  home: {
    id: 'home',
    name: 'Ember Rovers',
    kit: PALETTE.homeKit,
    kitDark: PALETTE.homeKitDark,
    shorts: PALETTE.homeShorts,
    primaryColor: PALETTE.homeKit
  },
  away: {
    id: 'away',
    name: 'Tide Gulls',
    kit: PALETTE.awayKit,
    kitDark: PALETTE.awayKitDark,
    shorts: PALETTE.awayShorts,
    primaryColor: PALETTE.awayKit
  }
};
