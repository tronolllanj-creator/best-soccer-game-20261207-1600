export const EVENT_GOAL = 'goal';
export const EVENT_SHOT = 'shot';
export const EVENT_PASS = 'pass';
export const EVENT_TACKLE = 'tackle';
export const EVENT_KICKOFF = 'kickoff';
export const EVENT_FULLTIME = 'fulltime';
export const EVENT_SAVE = 'save';
export const EVENT_OUT = 'out';

const PITCH_W = 1160;
const PITCH_H = 600;
const PITCH_X = 60;
const PITCH_Y = 60;
const GOAL_Y_TOP = 290;
const GOAL_Y_BOT = 430;
const GOAL_MOUTH = 140;
const GOAL_DEPTH = 36;

export function createWorld(rng) {
  const state = {
    time: 0,
    timeLimit: 120,
    scoreHome: 0,
    scoreAway: 0,
    phase: 'title',
    goalFlash: 0,
    goalScorer: '',
    kickoffTeam: 'home',
    ball: { x: 640, y: 360, vx: 0, vy: 0, z: 0, vz: 0 },
    players: [],
    selected: 0,
    possession: null,
    lastTouch: null,
    stats: {
      shotsHome: 0,
      shotsAway: 0,
      passesHome: 0,
      passesAway: 0,
      tackles: 0,
      possessionHome: 0,
      possessionAway: 0
    },
    scorers: [],
    log: [],
    crowd: [],
    shake: 0,
    crowdEnergy: 0,
    message: '',
    messageTime: 0
  };

  const homeNames = ['Mara Voss', 'Joren Pike', 'Tarkin Vane', 'Soren Dale', 'Bram Lox'];
  const awayNames = ['Sable Renn', 'Ivo Kett', 'Varin Crix', 'Kaelen Ror', 'Nesta Fane'];

  // 5 home players: 1 gk, 2 def, 2 att
  const homeCoords = [
    { role: 'gk', x: 90, y: 360 },
    { role: 'def', x: 300, y: 220 },
    { role: 'def', x: 300, y: 500 },
    { role: 'att', x: 500, y: 260 },
    { role: 'att', x: 500, y: 460 }
  ];

  for (let i = 0; i < 5; i++) {
    state.players.push({
      team: 'home',
      role: homeCoords[i].role,
      number: i + 1,
      name: homeNames[i],
      x: homeCoords[i].x,
      y: homeCoords[i].y,
      vx: 0,
      vy: 0,
      stamina: 100,
      homeX: homeCoords[i].x,
      homeY: homeCoords[i].y,
      speed: 240,
      tackleCd: 0
    });
  }

  // 5 away players
  const awayCoords = [
    { role: 'gk', x: 1190, y: 360 },
    { role: 'def', x: 980, y: 220 },
    { role: 'def', x: 980, y: 500 },
    { role: 'att', x: 780, y: 260 },
    { role: 'att', x: 780, y: 460 }
  ];

  for (let i = 0; i < 5; i++) {
    state.players.push({
      team: 'away',
      role: awayCoords[i].role,
      number: i + 1,
      name: awayNames[i],
      x: awayCoords[i].x,
      y: awayCoords[i].y,
      vx: 0,
      vy: 0,
      stamina: 100,
      homeX: awayCoords[i].x,
      homeY: awayCoords[i].y,
      speed: 240,
      tackleCd: 0
    });
  }

  // Generate crowd
  for (let i = 0; i < 120; i++) {
    const side = i % 4;
    let cx = 0, cy = 0;
    const colors = ['crowdA', 'crowdB', 'crowdC', 'crowdD'];
    if (side === 0) { cx = rng.range(40, 1240); cy = rng.range(15, 45); }
    else if (side === 1) { cx = rng.range(40, 1240); cy = rng.range(675, 705); }
    else if (side === 2) { cx = rng.range(15, 45); cy = rng.range(60, 660); }
    else { cx = rng.range(1235, 1265); cy = rng.range(60, 660); }

    state.crowd.push({
      x: cx,
      y: cy,
      colour: colors[i % 4],
      jump: 0,
      phase: rng.range(0, 6.28)
    });
  }

  kickoff(state, 'home');
  return state;
}

export function kickoff(state, team) {
  state.kickoffTeam = team;
  state.ball.x = 640;
  state.ball.y = 360;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.z = 0;
  state.ball.vz = 0;
  state.possession = null;

  for (let p of state.players) {
    p.x = p.homeX;
    p.y = p.homeY;
    p.vx = 0;
    p.vy = 0;
    p.stamina = 100;
    p.tackleCd = 0;
  }

  // Place kicker near center
  if (team === 'home') {
    state.players[3].x = 620;
    state.players[3].y = 360;
    state.selected = 3;
  } else {
    state.players[8].x = 660;
    state.players[8].y = 360;
  }

  logEvent(state, EVENT_KICKOFF, `Kickoff for ${team === 'home' ? 'Ember Rovers' : 'Tide Gulls'}`);
}

export function nearestPlayer(state, team, x, y) {
  let nearest = null;
  let minDist = 999999;
  let idx = -1;
  for (let i = 0; i < state.players.length; i++) {
    const p = state.players[i];
    if (p.team === team) {
      const dx = p.x - x;
      const dy = p.y - y;
      const dist = dx * dx + dy * dy;
      if (dist < minDist) {
        minDist = dist;
        nearest = p;
        idx = i;
      }
    }
  }
  return { player: nearest, index: idx, dist: Math.sqrt(minDist) };
}

function logEvent(state, kind, text) {
  state.log.unshift({ text, kind });
  if (state.log.length > 20) state.log.pop();
  state.message = text;
  state.messageTime = 2.5;
}

export function step(state, input, dt, audio) {
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 10);
  if (state.goalFlash > 0) state.goalFlash = Math.max(0, state.goalFlash - dt * 2);
  if (state.crowdEnergy > 0) state.crowdEnergy = Math.max(0, state.crowdEnergy - dt * 1.5);

  for (let c of state.crowd) {
    c.phase += dt * 5;
    c.jump = Math.sin(c.phase) * state.crowdEnergy * 6;
  }

  if (state.messageTime > 0) {
    state.messageTime -= dt;
  }

  if (state.phase === 'title') {
    if (input.actions.confirm || input.actions.pass) {
      state.phase = 'play';
      if (audio) audio.whistle();
    }
    return;
  }

  if (state.phase === 'goal') {
    state.messageTime -= dt;
    if (state.messageTime <= 0) {
      if (state.time >= state.timeLimit) {
        state.phase = 'fulltime';
        logEvent(state, EVENT_FULLTIME, 'Full Time!');
        if (audio) audio.whistle();
      } else {
        state.phase = 'play';
        const nextTeam = state.kickoffTeam === 'home' ? 'away' : 'home';
        kickoff(state, nextTeam);
      }
    }
    return;
  }

  if (state.phase === 'fulltime') {
    if (input.actions.restart) {
      const fresh = createWorld(window.__rng || { range: (a, b) => a + Math.random() * (b - a) });
      Object.assign(state, fresh);
      state.phase = 'play';
      if (audio) audio.whistle();
    }
    return;
  }

  if (state.phase === 'play') {
    state.time += dt;
    if (state.time >= state.timeLimit) {
      state.time = state.timeLimit;
      state.phase = 'fulltime';
      logEvent(state, EVENT_FULLTIME, 'Full Time!');
      if (audio) audio.whistle();
      return;
    }

    // Possession stats
    if (state.possession === 'home') state.stats.possessionHome += dt;
    else if (state.possession === 'away') state.stats.possessionAway += dt;

    // Mouse click selection / pass
    if (input.clickQueue && input.clickQueue.length > 0) {
      const click = input.clickQueue.shift();
      const np = nearestPlayer(state, 'home', click.x, click.y);
      if (np.dist < 35) {
        state.selected = np.index;
      } else if (state.possession === 'home') {
        // Pass to click location or nearest teammate in that direction
        const carrier = state.players[state.selected];
        const dx = click.x - carrier.x;
        const dy = click.y - carrier.y;
        const len = Math.hypot(dx, dy) || 1;
        state.ball.vx = (dx / len) * 520;
        state.ball.vy = (dy / len) * 520;
        state.ball.z = 2;
        state.ball.vz = 50;
        state.possession = null;
        state.stats.passesHome++;
        state.lastTouch = 'home';
        logEvent(state, EVENT_PASS, `${carrier.name} passes!` );
        if (audio) audio.swish();
      }
    }

    updatePlayers(state, input, dt, audio);
    updateBall(state, dt, audio);
    checkCollisions(state, audio);
    updateAI(state, dt, audio);
  }
}

function updatePlayers(state, input, dt, audio) {
  for (let i = 0; i < state.players.length; i++) {
    const p = state.players[i];
    if (p.tackleCd > 0) p.tackleCd -= dt;

    if (i === state.selected && p.team === 'home' && state.phase === 'play') {
      // Player input control
      let mx = input.move.x;
      let my = input.move.y;
      let sprinting = input.sprint && p.stamina > 5;

      let spd = sprinting ? 330 : 240;
      if (p.stamina <= 0) spd = 200;

      if (sprinting) {
        p.stamina = Math.max(0, p.stamina - 22 * dt);
      } else {
        p.stamina = Math.min(100, p.stamina + 10 * dt);
      }

      p.vx = mx * spd;
      p.vy = my * spd;

      // Actions
      if (input.actions.pass) {
        if (state.possession === 'home') {
          // Find best teammate in move/aim direction
          let target = null;
          let bestDot = -999;
          const aimX = input.aim ? input.aim.x : mx;
          const aimY = input.aim ? input.aim.y : my;
          const aimLen = Math.hypot(aimX, aimY) || 1;
          const adx = aimX / aimLen;
          const ady = aimY / aimLen;

          for (let tp of state.players) {
            if (tp.team === 'home' && tp !== p) {
              const tdx = tp.x - p.x;
              const tdy = tp.y - p.y;
              const tlen = Math.hypot(tdx, tdy) || 1;
              const dot = (tdx / tlen) * adx + (tdy / tlen) * ady;
              if (dot > bestDot) {
                bestDot = dot;
                target = tp;
              }
            }
          }

          let destX = p.x + adx * 300;
          let destY = p.y + ady * 300;
          if (target && bestDot > 0) {
            destX = target.x;
            destY = target.y;
          }

          const pdx = destX - p.x;
          const pdy = destY - p.y;
          const plen = Math.hypot(pdx, pdy) || 1;
          state.ball.vx = (pdx / plen) * 520;
          state.ball.vy = (pdy / plen) * 520;
          state.ball.z = 2;
          state.ball.vz = 40;
          state.possession = null;
          state.stats.passesHome++;
          state.lastTouch = 'home';
          logEvent(state, EVENT_PASS, `${p.name} plays a clean pass.`);
          if (audio) audio.swish();
        }
      }

      if (input.actions.shoot) {
        if (state.possession === 'home') {
          // Shoot toward opponent goal (right side)
          const gx = PITCH_X + PITCH_W;
          const gy = 360;
          const sdx = gx - p.x;
          const sdy = gy - p.y;
          const slen = Math.hypot(sdx, sdy) || 1;
          const power = Math.min(950, Math.max(700, 700 + slen * 0.3));

          state.ball.vx = (sdx / slen) * power;
          state.ball.vy = (sdy / slen) * power + (Math.random() - 0.5) * 40;
          state.ball.z = 2;
          state.ball.vz = 180;
          state.possession = null;
          state.stats.shotsHome++;
          state.lastTouch = 'home';
          state.shake = 6;
          logEvent(state, EVENT_SHOT, `${p.name} lets fly with a rocket!`);
          if (audio) audio.kick();
        }
      }

      if (input.actions.tackle && p.tackleCd <= 0) {
        p.tackleCd = 0.9;
        // Lunge tackle
        state.shake = 3;
        if (audio) audio.thud();
        // Check steal against nearby away players
        for (let ap of state.players) {
          if (ap.team === 'away') {
            const dist = Math.hypot(ap.x - p.x, ap.y - p.y);
            if (dist < 60) {
              if (state.possession === 'away') {
                state.possession = 'home';
                state.stats.tackles++;
                logEvent(state, EVENT_TACKLE, `${p.name} wins the ball with a big tackle!`);
                break;
              }
            }
          }
        }
      }
    } else {
      // Non-controlled players movement (AI / teammates)
      if (p.role === 'gk') {
        // Goalkeeper tracks ball along goal line
        const targetX = p.team === 'home' ? PITCH_X + 20 : PITCH_X + PITCH_W - 20;
        const targetY = Math.max(GOAL_Y_TOP, Math.min(GOAL_Y_BOT, state.ball.y));
        const dx = targetX - p.x;
        const dy = targetY - p.y;
        p.vx = dx * 3;
        p.vy = dy * 3;

        // GK dive for shots
        if (state.ball.z < 60 && Math.hypot(state.ball.x - p.x, state.ball.y - p.y) < 260) {
          p.vx = (state.ball.x - p.x) * 6;
          p.vy = (state.ball.y - p.y) * 6;
          if (Math.hypot(state.ball.x - p.x, state.ball.y - p.y) < 30) {
            state.ball.vx = p.team === 'home' ? 300 : -300;
            state.ball.vy = (Math.random() - 0.5) * 200;
            state.ball.z = 10;
            state.ball.vz = 80;
            state.possession = null;
            logEvent(state, EVENT_SAVE, `${p.name} punches clear!`);
            if (audio) audio.kick();
          }
        }
      } else if (p.team === 'home') {
        // Home AI teammates spread and support
        let tx = p.homeX;
        let ty = p.homeY;
        if (state.possession === 'home') {
          tx += 100; // push up
        } else {
          // Chase loose ball if nearest
          const np = nearestPlayer(state, 'home', state.ball.x, state.ball.y);
          if (np.player === p && state.possession === null) {
            tx = state.ball.x;
            ty = state.ball.y;
          }
        }
        const dx = tx - p.x;
        const dy = ty - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 5) {
          p.vx = (dx / dist) * 200;
          p.vy = (dy / dist) * 200;
        } else {
          p.vx = 0;
          p.vy = 0;
        }
      }
    }

    // Apply velocity and bounds
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Pitch boundaries for players
    p.x = Math.max(PITCH_X, Math.min(PITCH_X + PITCH_W, p.x));
    p.y = Math.max(PITCH_Y, Math.min(PITCH_Y + PITCH_H, p.y));
  }
}

function updateAI(state, dt, audio) {
  for (let p of state.players) {
    if (p.team === 'away' && p.role !== 'gk') {
      let tx = p.homeX;
      let ty = p.homeY;

      if (state.possession === 'home') {
        // Away pressing carrier or marking
        const carrier = state.players[state.selected];
        if (carrier) {
          tx = carrier.x - 40;
          ty = carrier.y;
        }
      } else if (state.possession === 'away') {
        // Support attack
        tx = p.homeX + 150;
        ty = p.homeY;
      } else {
        // Chase ball
        tx = state.ball.x;
        ty = state.ball.y;
      }

      // Shoot if close to home goal with clear lane
      const goalDist = Math.hypot(state.ball.x - PITCH_X, state.ball.y - 360);
      if (state.possession === 'away' && goalDist < 300) {
        const gx = PITCH_X;
        const gy = 360;
        state.ball.vx = (gx - state.ball.x) * 1.5;
        state.ball.vy = (gy - state.ball.y) * 1.5;
        state.ball.z = 2;
        state.ball.vz = 150;
        state.possession = null;
        state.stats.shotsAway++;
        state.lastTouch = 'away';
        logEvent(state, EVENT_SHOT, `${p.name} fires a shot for Tide Gulls!`);
        if (audio) audio.kick();
      }

      const dx = tx - p.x;
      const dy = ty - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 5) {
        p.vx = (dx / dist) * 220;
        p.vy = (dy / dist) * 220;
      } else {
        p.vx = 0;
        p.vy = 0;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }
}

function updateBall(state, dt, audio) {
  const b = state.ball;

  if (state.possession !== null) {
    // Ball sticks to carrier
    const carrier = state.players.find(p => {
      if (p.team === 'home' && state.possession === 'home' && p === state.players[state.selected]) return true;
      if (p.team === 'away' && state.possession === 'away') return true;
      return false;
    }) || state.players[0];

    const dirX = carrier.vx !== 0 ? Math.sign(carrier.vx) : 1;
    b.x = carrier.x + dirX * 16;
    b.y = carrier.y;
    b.z = 0;
    b.vx = 0;
    b.vy = 0;
    b.vz = 0;
  } else {
    // Free ball movement
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    b.vz -= 400 * dt; // gravity

    b.vx *= 0.98;
    b.vy *= 0.98;

    if (b.z <= 0) {
      b.z = 0;
      b.vz = -b.vz * 0.3;
      if (Math.abs(b.vz) < 10) b.vz = 0;
    }

    // Check ball pickup by players
    for (let p of state.players) {
      const dist = Math.hypot(p.x - b.x, p.y - b.y);
      if (dist < 22 && b.z < 20) {
        state.possession = p.team;
        state.lastTouch = p.team;
        break;
      }
    }
  }
}

function checkCollisions(state, audio) {
  const b = state.ball;

  // Goal check
  if (b.x <= PITCH_X && b.y >= GOAL_Y_TOP && b.y <= GOAL_Y_BOT && b.z < 30) {
    // Away goal!
    state.scoreAway++;
    state.phase = 'goal';
    state.goalFlash = 1;
    state.crowdEnergy = 1;
    state.shake = 12;
    const scorerName = state.lastTouch === 'away' ? 'Away Scorer' : 'Own Goal';
    logEvent(state, EVENT_GOAL, `GOAL! Tide Gulls score!`);
    state.scorers.push({ team: 'away', name: scorerName, minute: Math.floor(state.time / 60) + ':' + String(Math.floor(state.time % 60)).padStart(2, '0') });
    if (audio) {
      audio.horn();
      audio.cheer();
    }
    return;
  }

  if (b.x >= PITCH_X + PITCH_W && b.y >= GOAL_Y_TOP && b.y <= GOAL_Y_BOT && b.z < 30) {
    // Home goal!
    state.scoreHome++;
    state.phase = 'goal';
    state.goalFlash = 1;
    state.crowdEnergy = 1;
    state.shake = 12;
    const scorer = state.players[state.selected];
    const scorerName = scorer ? scorer.name : 'Mara Voss';
    logEvent(state, EVENT_GOAL, `GOAL! ${scorerName} scores for Ember Rovers!`);
    state.scorers.push({ team: 'home', name: scorerName, minute: Math.floor(state.time / 60) + ':' + String(Math.floor(state.time % 60)).padStart(2, '0') });
    if (audio) {
      audio.horn();
      audio.cheer();
    }
    return;
  }

  // Out of bounds (touchlines & goal lines outside mouth)
  if (b.x < PITCH_X || b.x > PITCH_X + PITCH_W || b.y < PITCH_Y || b.y > PITCH_Y + PITCH_H) {
    if (b.y < PITCH_Y || b.y > PITCH_Y + PITCH_H) {
      if (b.x >= PITCH_X && b.x <= PITCH_X + PITCH_W) {
        // Goal kick or corner
        const defendingTeam = b.x < PITCH_X + PITCH_W / 2 ? 'home' : 'away';
        const restartTeam = state.lastTouch === defendingTeam ? 'opposite' : defendingTeam;
        logEvent(state, EVENT_OUT, 'Ball out of play - Set piece');
        kickoff(state, defendingTeam === 'home' ? 'away' : 'home');
      }
    } else {
      // Throw in
      logEvent(state, EVENT_OUT, 'Throw-in');
      b.y = Math.max(PITCH_Y, Math.min(PITCH_Y + PITCH_H, b.y));
      b.vx = 0;
      b.vy = 0;
      state.possession = state.lastTouch === 'home' ? 'away' : 'home';
    }
  }
}
