import { CONFIG } from './config.js';
import { createRng } from './random.js';
import { createWorld, step, kickoff } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_GOAL, SCREEN_FULLTIME } from './render.js';
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';
import {
  EVENT_GOAL,
  EVENT_SHOT,
  EVENT_PASS,
  EVENT_TACKLE,
  EVENT_KICKOFF,
  EVENT_FULLTIME,
  EVENT_SAVE,
  EVENT_OUT
} from './world.js';

window.__shotError = null;
window.addEventListener('error', (e) => {
  window.__shotError = e.message;
});

const urlParams = new URLSearchParams(window.location.search);
const seedParam = urlParams.get('seed');
const seed = seedParam ? parseInt(seedParam, 10) : 1337;
const shotParam = urlParams.get('shot');

const rng = createRng(seed);
const state = createWorld(rng);

const canvas = document.getElementById('game');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

const statusEl = document.getElementById('status');

function setStatus(text) {
  statusEl.textContent = text;
}

const input = createInput(canvas);
const renderer = createRenderer(canvas);
const audio = createAudio();

let best = 0;
try {
  const stored = localStorage.getItem('ember_cup_best');
  if (stored !== null) {
    best = parseInt(stored, 10);
  }
} catch (e) {}

function updateBest(home, away) {
  const margin = home - away;
  if (margin > best) {
    best = margin;
    try {
      localStorage.setItem('ember_cup_best', best.toString());
    } catch (e) {}
  }
}

let currentScreen = SCREEN_TITLE;

if (shotParam) {
  const staged = stageShot(state, shotParam, rng);
  currentScreen = staged.screen;
  renderer.draw(state, currentScreen, best);
  renderer.draw(state, currentScreen, best);
  window.__shotReady = true;
} else {
  kickoff(state, 'home');
  setStatus('Title Screen - Press Enter to kick off');

  let lastTime = 0;
  let accumulator = 0;
  const dtSim = 1 / 60;

  function handleEvents(events) {
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (ev === EVENT_GOAL) {
        audio.cheer();
        audio.horn();
        setStatus('GOAL scored!');
      } else if (ev === EVENT_SHOT) {
        audio.kick();
      } else if (ev === EVENT_PASS) {
        audio.swish();
      } else if (ev === EVENT_TACKLE) {
        audio.thud();
      } else if (ev === EVENT_KICKOFF) {
        audio.whistle();
        setStatus('Match underway');
      } else if (ev === EVENT_FULLTIME) {
        audio.whistle();
        updateBest(state.scoreHome, state.scoreAway);
        setStatus('Full Time! Press R to restart');
      } else if (ev === EVENT_SAVE) {
        audio.thud();
      } else if (ev === EVENT_OUT) {
        audio.blip();
      }
    }
  }

  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const frameTime = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    if (frameTime < 0.25) {
      accumulator += frameTime;
    }

    audio.setCrowd(state.crowdEnergy);

    if (input.actions.mute) {
      audio.setMuted(!audio.muted);
    }

    if (currentScreen === SCREEN_TITLE) {
      if (input.actions.confirm || input.clickQueue.length > 0) {
        audio.unlock();
        state.scoreHome = 0;
        state.scoreAway = 0;
        state.time = 0;
        state.scorers.length = 0;
        state.log.length = 0;
        kickoff(state, 'home');
        state.phase = 'play';
        currentScreen = SCREEN_PLAY;
        setStatus('Kick off! Ember Rovers vs Tide Gulls');
      } else {
        state.phase = 'title';
      }
      accumulator = 0;
    } else if (currentScreen === SCREEN_PLAY) {
      if (input.actions.pause) {
        state.phase = 'paused';
        currentScreen = SCREEN_PAUSED;
        setStatus('Match Paused');
      } else {
        while (accumulator >= dtSim) {
          const events = step(state, input, dtSim);
          handleEvents(events);
          accumulator -= dtSim;

          if (state.phase === 'goal') {
            currentScreen = SCREEN_GOAL;
          } else if (state.phase === 'fulltime') {
            currentScreen = SCREEN_FULLTIME;
          }
        }
      }
    } else if (currentScreen === SCREEN_PAUSED) {
      if (input.actions.pause || input.actions.confirm) {
        state.phase = 'play';
        currentScreen = SCREEN_PLAY;
        setStatus('Match resumed');
      }
      accumulator = 0;
    } else if (currentScreen === SCREEN_GOAL) {
      while (accumulator >= dtSim) {
        const events = step(state, input, dtSim);
        handleEvents(events);
        accumulator -= dtSim;

        if (state.phase === 'play') {
          currentScreen = SCREEN_PLAY;
          setStatus('Play resumed');
        } else if (state.phase === 'fulltime') {
          currentScreen = SCREEN_FULLTIME;
        }
      }
    } else if (currentScreen === SCREEN_FULLTIME) {
      if (input.actions.restart || input.actions.confirm) {
        state.scoreHome = 0;
        state.scoreAway = 0;
        state.time = 0;
        state.scorers.length = 0;
        state.log.length = 0;
        kickoff(state, 'home');
        state.phase = 'play';
        currentScreen = SCREEN_PLAY;
        setStatus('New Match started');
      }
      accumulator = 0;
    }

    if (input.actions.restart && currentScreen !== SCREEN_TITLE && currentScreen !== SCREEN_FULLTIME) {
      state.scoreHome = 0;
      state.scoreAway = 0;
      state.time = 0;
      state.scorers.length = 0;
      state.log.length = 0;
      kickoff(state, 'home');
      state.phase = 'play';
      currentScreen = SCREEN_PLAY;
      setStatus('Match restarted');
    }

    input.clickQueue.length = 0;

    renderer.draw(state, currentScreen, best);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}
