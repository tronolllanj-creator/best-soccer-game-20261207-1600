import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_GOAL, SCREEN_FULLTIME } from './render.js';

export function stageShot(state, shot, rng) {
  // Reset state essentials to base clean structure
  state.time = 0;
  state.scoreHome = 0;
  state.scoreAway = 0;
  state.phase = 'title';
  state.goalFlash = 0;
  state.goalScorer = '';
  state.kickoffTeam = 'home';
  state.ball = { x: 640, y: 360, vx: 0, vy: 0, z: 0, vz: 0 };
  state.selected = 0;
  state.possession = null;
  state.lastTouch = null;
  state.stats = { shotsHome: 0, shotsAway: 0, passesHome: 0, passesAway: 0, tackles: 0, possessionHome: 50, possessionAway: 50 };
  state.scorers = [];
  state.log = [];
  state.shake = 0;
  state.crowdEnergy = 0;
  state.message = '';
  state.messageTime = 0;

  // Ensure players array is populated (5v5 standard home/away setup if empty)
  if (!state.players || state.players.length === 0) {
    state.players = [
      { team: 'home', role: 'gk', number: 1, x: 100, y: 360, vx: 0, vy: 0, stamina: 100, homeX: 100, homeY: 360, speed: 220 },
      { team: 'home', role: 'def', number: 2, x: 350, y: 240, vx: 0, vy: 0, stamina: 100, homeX: 350, homeY: 240, speed: 240 },
      { team: 'home', role: 'def', number: 3, x: 350, y: 480, vx: 0, vy: 0, stamina: 100, homeX: 350, homeY: 480, speed: 240 },
      { team: 'home', role: 'att', number: 4, x: 600, y: 260, vx: 0, vy: 0, stamina: 100, homeX: 600, homeY: 260, speed: 240 },
      { team: 'home', role: 'att', number: 5, x: 600, y: 460, vx: 0, vy: 0, stamina: 100, homeX: 600, homeY: 460, speed: 240 },
      { team: 'away', role: 'gk', number: 1, x: 1180, y: 360, vx: 0, vy: 0, stamina: 100, homeX: 1180, homeY: 360, speed: 220 },
      { team: 'away', role: 'def', number: 2, x: 930, y: 240, vx: 0, vy: 0, stamina: 100, homeX: 930, homeY: 240, speed: 240 },
      { team: 'away', role: 'def', number: 3, x: 930, y: 480, vx: 0, vy: 0, stamina: 100, homeX: 930, homeY: 480, speed: 240 },
      { team: 'away', role: 'att', number: 4, x: 680, y: 260, vx: 0, vy: 0, stamina: 100, homeX: 680, homeY: 260, speed: 240 },
      { team: 'away', role: 'att', number: 5, x: 680, y: 460, vx: 0, vy: 0, stamina: 100, homeX: 680, homeY: 460, speed: 240 }
    ];
  }

  let screen = SCREEN_TITLE;
  let best = 3;

  if (shot === 'start') {
    state.phase = 'title';
    state.scoreHome = 0;
    state.scoreAway = 0;
    state.time = 0;
    screen = SCREEN_TITLE;
  } else if (shot === 'play') {
    state.phase = 'play';
    state.scoreHome = 1;
    state.scoreAway = 0;
    state.time = 47;
    state.ball = { x: 960, y: 220, vx: 20, vy: -10, z: 0, vz: 0 };
    state.possession = 'home';
    state.log.push({ text: 'GOAL! Mara Voss scores for Ember Rovers', kind: 'goal' });
    screen = SCREEN_PLAY;
  } else if (shot === 'rush') {
    state.phase = 'play';
    state.scoreHome = 2;
    state.scoreAway = 1;
    state.time = 112; // 01:52
    state.ball = { x: 1050, y: 340, vx: 400, vy: -50, z: 18, vz: 120 };
    state.crowdEnergy = 0.9;
    state.shake = 4;
    screen = SCREEN_PLAY;
  } else if (shot === 'end') {
    state.phase = 'fulltime';
    state.scoreHome = 3;
    state.scoreAway = 2;
    state.time = 120;
    state.stats = { shotsHome: 9, shotsAway: 7, passesHome: 42, passesAway: 38, tackles: 11, possessionHome: 54, possessionAway: 46 };
    state.scorers = [
      { team: 'home', name: 'Mara Voss', minute: 24 },
      { team: 'home', name: 'Mara Voss', minute: 58 },
      { team: 'home', name: 'Joren Pike', minute: 81 },
      { team: 'away', name: 'Sable Renn', minute: 34 },
      { team: 'away', name: 'Ivo Kett', minute: 72 }
    ];
    screen = SCREEN_FULLTIME;
    best = 1;
  }

  return { screen, best };
}
