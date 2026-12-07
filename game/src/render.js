import { PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_GOAL = 'goal';
export const SCREEN_FULLTIME = 'fulltime';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let width = canvas.width;
  let height = canvas.height;

  function resize() {
    width = canvas.width;
    height = canvas.height;
  }

  function draw(state, screen, best) {
    if (canvas.width !== width || canvas.height !== height) {
      resize();
    }

    ctx.save();
    
    // Screen shake
    let offsetX = 0;
    let offsetY = 0;
    if (state.shake > 0) {
      offsetX = (Math.sin(state.time * 50) * state.shake * 6);
      offsetY = (Math.cos(state.time * 43) * state.shake * 6);
      ctx.translate(offsetX, offsetY);
    }

    // Clear background
    ctx.fillStyle = PALETTE.pitchDark;
    ctx.fillRect(0, 0, width, height);

    // Scale world to canvas (Fixed 1280x720)
    const scaleX = width / 1280;
    const scaleY = height / 720;
    const scale = Math.min(scaleX, scaleY);
    
    ctx.save();
    // Center the 1280x720 pitch
    const dx = (width - 1280 * scale) / 2;
    const dy = (height - 720 * scale) / 2;
    ctx.translate(dx, dy);
    ctx.scale(scale, scale);

    drawPitch();
    drawCrowd(state);
    drawGoals();
    drawBallTrail(state);
    drawPlayers(state);
    drawBall(state);

    ctx.restore(); // restore world transform

    // HUD & Overlays
    drawScoreboard(state);
    drawCommentary(state);

    if (screen === SCREEN_TITLE) {
      drawTitleScreen(state, best);
    } else if (screen === SCREEN_PAUSED) {
      drawPausedScreen();
    } else if (screen === SCREEN_GOAL) {
      drawGoalScreen(state);
    } else if (screen === SCREEN_FULLTIME) {
      drawFulltimeScreen(state, best);
    }

    ctx.restore(); // restore shake transform
  }

  function drawPitch() {
    // 1160 x 600 pitch centered in 1280 x 720 -> margins X: 60, Y: 60
    const px = 60;
    const py = 60;
    const pw = 1160;
    const ph = 600;

    // Striped mowing (10 vertical stripes)
    const stripeWidth = pw / 10;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? PALETTE.pitchLight : PALETTE.pitchDark; // mowing stripes alternate light and dark
      ctx.fillRect(px + i * stripeWidth, py, stripeWidth, ph);
    }

    ctx.strokeStyle = PALETTE.pitchLine;
    ctx.lineWidth = 3;

    // Outer boundary
    ctx.strokeRect(px, py, pw, ph);

    // Halfway line
    ctx.beginPath();
    ctx.moveTo(px + pw / 2, py);
    ctx.lineTo(px + pw / 2, py + ph);
    ctx.stroke();

    // Centre circle
    ctx.beginPath();
    ctx.arc(px + pw / 2, py + ph / 2, 90, 0, Math.PI * 2);
    ctx.stroke();

    // Centre spot
    ctx.fillStyle = PALETTE.pitchLine;
    ctx.beginPath();
    ctx.arc(px + pw / 2, py + ph / 2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Penalty boxes & 6-yard boxes & arcs
    const boxW = 160;
    const boxH = 380;
    const sixW = 60;
    const sixH = 200;

    // Left penalty box
    ctx.strokeRect(px, py + (ph - boxH) / 2, boxW, boxH);
    // Left 6-yard box
    ctx.strokeRect(px, py + (ph - sixH) / 2, sixW, sixH);
    // Left penalty spot
    ctx.beginPath();
    ctx.arc(px + 110, py + ph / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Left penalty arc
    ctx.beginPath();
    ctx.arc(px + 110, py + ph / 2, 80, -Math.PI / 3, Math.PI / 3, false);
    ctx.stroke();

    // Right penalty box
    ctx.strokeRect(px + pw - boxW, py + (ph - boxH) / 2, boxW, boxH);
    // Right 6-yard box
    ctx.strokeRect(px + pw - sixW, py + (ph - sixH) / 2, sixW, sixH);
    // Right penalty spot
    ctx.beginPath();
    ctx.arc(px + pw - 110, py + ph / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Right penalty arc
    ctx.beginPath();
    ctx.arc(px + pw - 110, py + ph / 2, 80, Math.PI * 2 / 3, Math.PI * 4 / 3, false);
    ctx.stroke();

    // Corner arcs (radius 20)
    const cornerR = 20;
    // Top-Left
    ctx.beginPath();
    ctx.arc(px, py, cornerR, 0, Math.PI / 2);
    ctx.stroke();
    // Bottom-Left
    ctx.beginPath();
    ctx.arc(px, py + ph, cornerR, -Math.PI / 2, 0);
    ctx.stroke();
    // Top-Right
    ctx.beginPath();
    ctx.arc(px + pw, py, cornerR, Math.PI / 2, Math.PI);
    ctx.stroke();
    // Bottom-Right
    ctx.beginPath();
    ctx.arc(px + pw, py + ph, cornerR, Math.PI, Math.PI * 3 / 2);
    ctx.stroke();
  }

  function drawCrowd(state) {
    if (!state.crowd || state.crowd.length === 0) return;
    const colors = [PALETTE.crowdA, PALETTE.crowdB, PALETTE.crowdC, PALETTE.crowdD];

    for (let i = 0; i < state.crowd.length; i++) {
      const c = state.crowd[i];
      ctx.fillStyle = colors[c.colour % colors.length];
      const jumpOffset = c.jump > 0 ? Math.sin(state.time * 20 + c.phase) * 6 : 0;
      ctx.fillRect(c.x, c.y - jumpOffset, 6, 6);
    }
  }

  function drawGoals() {
    const py = 60;
    const ph = 600;
    const goalMouth = 140;
    const goalDepth = 36;
    const goalY = py + (ph - goalMouth) / 2;

    const colors = [PALETTE.netWhite, PALETTE.goalFrame];

    // Left Goal
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = 2;
    // Net mesh lines inside
    ctx.strokeRect(60 - goalDepth, goalY, goalDepth, goalMouth);
    
    // Net lines pattern
    ctx.beginPath();
    for (let x = 60 - goalDepth; x <= 60; x += 9) {
      ctx.moveTo(x, goalY);
      ctx.lineTo(x, goalY + goalMouth);
    }
    for (let y = goalY; y <= goalY + goalMouth; y += 10) {
      ctx.moveTo(60 - goalDepth, y);
      ctx.lineTo(60, y);
    }
    ctx.strokeStyle = 'rgba(232, 236, 242, 0.3)';
    ctx.stroke();

    // Posts & Crossbar
    ctx.strokeStyle = colors[1];
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(60, goalY);
    ctx.lineTo(60 - goalDepth, goalY);
    ctx.lineTo(60 - goalDepth, goalY + goalMouth);
    ctx.lineTo(60, goalY + goalMouth);
    ctx.stroke();

    // Right Goal
    const rx = 1220;
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = 2;
    ctx.strokeRect(rx, goalY, goalDepth, goalMouth);

    ctx.beginPath();
    for (let x = rx; x <= rx + goalDepth; x += 9) {
      ctx.moveTo(x, goalY);
      ctx.lineTo(x, goalY + goalMouth);
    }
    for (let y = goalY; y <= goalY + goalMouth; y += 10) {
      ctx.moveTo(rx, y);
      ctx.lineTo(rx + goalDepth, y);
    }
    ctx.strokeStyle = 'rgba(232, 236, 242, 0.3)';
    ctx.stroke();

    ctx.strokeStyle = colors[1];
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(rx, goalY);
    ctx.lineTo(rx + goalDepth, goalY);
    ctx.lineTo(rx + goalDepth, goalY + goalMouth);
    ctx.lineTo(rx, goalY + goalMouth);
    ctx.stroke();
  }

  function drawBallTrail(state) {
    if (!state.ball) return;
    const b = state.ball;
    const speed = Math.hypot(b.vx, b.vy);
    if (speed > 500) {
      ctx.fillStyle = 'rgba(244, 246, 255, 0.35)';
      ctx.beginPath();
      ctx.arc(b.x - b.vx * 0.03, b.y - b.vy * 0.03, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(244, 246, 255, 0.15)';
      ctx.beginPath();
      ctx.arc(b.x - b.vx * 0.06, b.y - b.vy * 0.06, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBall(state) {
    if (!state.ball) return;
    const b = state.ball;
    const z = b.z || 0;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + 4, 9 + z * 0.2, 5 + z * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ball body (elevated by -z)
    const bx = b.x;
    const by = b.y - z;
    const r = 10;

    ctx.fillStyle = PALETTE.ballWhite;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();

    // Black patches / details
    ctx.fillStyle = PALETTE.ballBlack;
    ctx.beginPath();
    ctx.arc(bx - 3, by - 3, 3.5, 0, Math.PI * 2);
    ctx.arc(bx + 4, by + 2, 3, 0, Math.PI * 2);
    ctx.fill();

    // Outline
    ctx.strokeStyle = PALETTE.ballBlack;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawPlayers(state) {
    if (!state.players) return;

    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      const isHome = p.team === 'home';

      // Selected ring
      if (isHome && state.selected === i) {
        ctx.strokeStyle = PALETTE.amber;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y + 2, 18, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 6, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Skin / Head & Body
      const kitColor = isHome ? PALETTE.homeKit : PALETTE.awayKit;
      const kitDark = isHome ? PALETTE.homeKitDark : PALETTE.awayKitDark;
      const shortsColor = isHome ? PALETTE.homeShorts : PALETTE.awayShorts;

      // Shorts ring
      ctx.fillStyle = shortsColor;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 2, 11, 0, Math.PI * 2);
      ctx.fill();

      // Kit main body
      ctx.fillStyle = kitColor;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
      ctx.fill();

      // Kit shading
      ctx.fillStyle = kitDark;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 3, 7, 0, Math.PI);
      ctx.fill();

      // Head / Skin
      ctx.fillStyle = PALETTE.skin;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 7, 6, 0, Math.PI * 2);
      ctx.fill();

      // Number
      ctx.fillStyle = PALETTE.hudText;
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.number, p.x, p.y);

      // Direction tick
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 10) {
        const angle = Math.atan2(p.vy, p.vx);
        ctx.strokeStyle = PALETTE.hudText;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(angle) * 10, p.y + Math.sin(angle) * 10);
        ctx.lineTo(p.x + Math.cos(angle) * 15, p.y + Math.sin(angle) * 15);
        ctx.stroke();
      }

      // Stamina arc when low (< 60%)
      if (p.stamina < 60) {
        ctx.strokeStyle = p.stamina < 25 ? PALETTE.red : PALETTE.amber;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const staminaAngle = (p.stamina / 100) * Math.PI * 2;
        ctx.arc(p.x, p.y, 15, -Math.PI / 2, -Math.PI / 2 + staminaAngle, false);
        ctx.stroke();
      }
    }
  }

  function drawScoreboard(state) {
    // Top HUD Bar
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, 1280, 50);

    ctx.strokeStyle = PALETTE.hudDim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 50);
    ctx.lineTo(1280, 50);
    ctx.stroke();

    // Home Team Name & Score
    ctx.fillStyle = PALETTE.homeKit;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('EMBER ROVERS', 480, 25);

    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.scoreHome} - ${state.scoreAway}`, 640, 25);

    // Away Team Name
    ctx.fillStyle = PALETTE.awayKit;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('TIDE GULLS', 800, 25);

    // Clock Centre
    const timeSec = Math.floor(state.time);
    const mm = String(Math.floor(timeSec / 60)).padStart(2, '0');
    const ss = String(timeSec % 60).padStart(2, '0');
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${mm}:${ss}`, 640, 43);

    // Half Label
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(timeSec < 60 ? '1ST HALF' : '2ND HALF', 550, 43);

    // Possession Arrow
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '12px sans-serif';
    ctx.fillText('POSSESSION', 730, 43);
    ctx.fillStyle = state.possession === 'home' ? PALETTE.homeKit : (state.possession === 'away' ? PALETTE.awayKit : PALETTE.hudDim);
    ctx.fillRect(780, 39, 14, 8);
  }

  function drawCommentary(state) {
    // Bottom commentary line
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 680, 1280, 40);

    ctx.strokeStyle = PALETTE.hudDim;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 680);
    ctx.lineTo(1280, 680);
    ctx.stroke();

    let text = state.message || '';
    if (!text && state.log && state.log.length > 0) {
      text = state.log[state.log.length - 1].text;
    }

    ctx.fillStyle = PALETTE.text;
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 640, 700);
  }

  function drawTitleScreen(state, best) {
    ctx.fillStyle = 'rgba(10, 14, 20, 0.85)';
    ctx.fillRect(0, 0, 1280, 720);

    // Title Panel
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 3;
    ctx.fillRect(340, 120, 600, 480);
    ctx.strokeRect(340, 120, 600, 480);

    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EMBER CUP', 640, 190);

    ctx.fillStyle = PALETTE.text;
    ctx.font = '20px sans-serif';
    ctx.fillText('Ember Rovers vs Tide Gulls', 640, 240);

    // Controls description
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '16px sans-serif';
    ctx.fillText('Move: Arrow Keys / WASD', 640, 310);
    ctx.fillText('Sprint: Shift (drains stamina)', 640, 345);
    ctx.fillText('Pass: Space / Mouse Click', 640, 380);
    ctx.fillText('Shoot: X', 640, 415);
    ctx.fillText('Tackle / Press: C or Z', 640, 450);
    ctx.fillText('Pause: P / Esc', 640, 485);

    ctx.fillStyle = PALETTE.green;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Press ENTER to Kick Off', 640, 545);

    if (best && best.scoreHome !== undefined) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '14px sans-serif';
      ctx.fillText(`Best Record: Ember Rovers ${best.scoreHome} - ${best.scoreAway} Tide Gulls`, 640, 580);
    }
  }

  function drawPausedScreen() {
    ctx.fillStyle = 'rgba(10, 14, 20, 0.75)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.hudDim;
    ctx.lineWidth = 3;
    ctx.fillRect(440, 240, 400, 240);
    ctx.strokeRect(440, 240, 400, 240);

    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MATCH PAUSED', 640, 310);

    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '18px sans-serif';
    ctx.fillText('Press P or ESC to Resume', 640, 370);
    ctx.fillText('Press R to Restart Match', 640, 410);
  }

  function drawGoalScreen(state) {
    ctx.fillStyle = 'rgba(10, 14, 20, 0.5)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.green;
    ctx.lineWidth = 4;
    ctx.fillRect(340, 220, 600, 280);
    ctx.strokeRect(340, 220, 600, 280);

    ctx.fillStyle = PALETTE.green;
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GOAL!', 640, 290);

    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(state.goalScorer || 'Brilliant strike!', 640, 370);

    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '18px sans-serif';
    ctx.fillText(`Score: Ember Rovers ${state.scoreHome} — ${state.scoreAway} Tide Gulls`, 640, 430);
  }

  function drawFulltimeScreen(state, best) {
    ctx.fillStyle = 'rgba(10, 14, 20, 0.85)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 3;
    ctx.fillRect(240, 80, 800, 580);
    ctx.strokeRect(240, 80, 800, 580);

    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FULL TIME', 640, 140);

    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText(`Ember Rovers  ${state.scoreHome}  -  ${state.scoreAway}  Tide Gulls`, 640, 205);

    // Scorers list
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('GOALSCORERS', 300, 260);

    let sy = 290;
    if (state.scorers && state.scorers.length > 0) {
      for (let i = 0; i < state.scorers.length; i++) {
        const sc = state.scorers[i];
        ctx.fillStyle = sc.team === 'home' ? PALETTE.homeKit : PALETTE.awayKit;
        ctx.font = '15px sans-serif';
        ctx.fillText(`${sc.name} (${sc.minute}')`, 320, sy);
        sy += 24;
      }
    } else {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '15px sans-serif';
      ctx.fillText('No goals scored', 320, sy);
    }

    // Match Stats
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MATCH STATS', 980, 260);

    const st = state.stats || { shotsHome: 0, shotsAway: 0, passesHome: 0, passesAway: 0, possessionHome: 50, possessionAway: 50 };
    ctx.font = '15px sans-serif';
    ctx.fillText(`Shots: ${st.shotsHome} - ${st.shotsAway}`, 980, 290);
    ctx.fillText(`Passes: ${st.passesHome} - ${st.passesAway}`, 980, 320);
    ctx.fillText(`Possession: ${st.possessionHome}% - ${st.possessionAway}%`, 980, 350);

    if (best && best.scoreHome !== undefined) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Personal Best: Ember Rovers ${best.scoreHome} - ${best.scoreAway} Tide Gulls`, 640, 585);
    }

    ctx.fillStyle = PALETTE.green;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Press R to Play Again', 640, 625);
  }

  return {
    draw
  };
}
