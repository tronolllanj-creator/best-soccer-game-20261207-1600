export function createInput(canvas) {
  const keys = Object.create(null);
  const mouse = { x: 0, y: 0, down: false, clicked: false, worldX: 0, worldY: 0 };
  const clickQueue = [];
  
  const actions = {
    pass: false,
    shoot: false,
    tackle: false,
    confirm: false,
    restart: false,
    pause: false,
    mute: false
  };

  const actionTriggers = {
    pass: false,
    shoot: false,
    tackle: false,
    confirm: false,
    restart: false,
    pause: false,
    mute: false
  };

  function mapKey(code) {
    switch (code) {
      case 'ArrowUp':
      case 'KeyW': return 'up';
      case 'ArrowDown':
      case 'KeyS': return 'down';
      case 'ArrowLeft':
      case 'KeyA': return 'left';
      case 'ArrowRight':
      case 'KeyD': return 'right';
      case 'ShiftLeft':
      case 'ShiftRight': return 'shift';
      case 'Space': return 'space';
      case 'KeyX': return 'x';
      case 'KeyC':
      case 'KeyZ': return 'tackle';
      case 'KeyP':
      case 'Escape': return 'pause';
      case 'KeyM': return 'mute';
      case 'Enter': return 'enter';
      case 'KeyR': return 'restart';
      default: return null;
    }
  }

  window.addEventListener('keydown', (e) => {
    const k = mapKey(e.code);
    if (!k) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys[k] = true;

    if (k === 'space') actionTriggers.pass = true;
    if (k === 'x') actionTriggers.shoot = true;
    if (k === 'tackle') actionTriggers.tackle = true;
    if (k === 'enter') actionTriggers.confirm = true;
    if (k === 'restart') actionTriggers.restart = true;
    if (k === 'pause') actionTriggers.pause = true;
    if (k === 'mute') actionTriggers.mute = true;
  });

  window.addEventListener('keyup', (e) => {
    const k = mapKey(e.code);
    if (k) {
      keys[k] = false;
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    mouse.x = (e.clientX - rect.left) * scaleX;
    mouse.y = (e.clientY - rect.top) * scaleY;
    mouse.worldX = mouse.x;
    mouse.worldY = mouse.y;
  });

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    mouse.x = (e.clientX - rect.left) * scaleX;
    mouse.y = (e.clientY - rect.top) * scaleY;
    mouse.worldX = mouse.x;
    mouse.worldY = mouse.y;
    mouse.down = true;
    mouse.clicked = true;
    clickQueue.push({ x: mouse.worldX, y: mouse.worldY, time: 0 });
  });

  window.addEventListener('mouseup', () => {
    mouse.down = false;
  });

  return {
    keys,
    mouse,
    clickQueue,
    actions: {
      get pass() { const val = actionTriggers.pass; actionTriggers.pass = false; return val; },
      get shoot() { const val = actionTriggers.shoot; actionTriggers.shoot = false; return val; },
      get tackle() { const val = actionTriggers.tackle; actionTriggers.tackle = false; return val; },
      get confirm() { const val = actionTriggers.confirm; actionTriggers.confirm = false; return val; },
      get restart() { const val = actionTriggers.restart; actionTriggers.restart = false; return val; },
      get pause() { const val = actionTriggers.pause; actionTriggers.pause = false; return val; },
      get mute() { const val = actionTriggers.mute; actionTriggers.mute = false; return val; }
    }
  };
}
