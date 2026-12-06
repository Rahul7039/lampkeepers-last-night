// engine.js — the game itself: scenes, hotspots, walking, talking and the
// puzzle chain that lights the lamp. Wren walks to what you click, then
// uses it; items in the satchel are used by selecting them first.

import { VIEW_W, GROUND_Y, drawPorchScene, drawLampRoomScene, drawHotspotGlow } from './paint.js';
import { Inventory } from './inventory.js';
import { SoundEngine } from './sound.js';
import { ITEMS, FLAVOR, tamLines } from './story.js';

const WALK_SPEED = 300; // pixels per second
const MILESTONES = ['tookOil', 'tookMatches', 'gotKey', 'tookCrank', 'oilPoured', 'wickRaised'];

export class LampkeeperGame {
  constructor(root) {
    this.root = root;
    this.canvas = root.querySelector('#scene');
    this.ctx = this.canvas.getContext('2d');
    this.sound = new SoundEngine();
    this.inventory = new Inventory(root.querySelector('#slots'), (id) => {
      this.selectedItem = id;
      this.updateCursor();
    });
    this.selectedItem = null;
    this.dialogueEl = root.querySelector('#dialogue');
    this.speakerEl = root.querySelector('#speaker');
    this.textEl = root.querySelector('#dialogue-text');
    this.tooltipEl = root.querySelector('#tooltip');
    this.statusEl = root.querySelector('#status');
    this.shipDot = root.querySelector('#ship-dot');

    this.flags = {
      metTam: false,
      hasSpectacles: false,
      gotKey: false,
      gullHere: true,
      crankDropped: false,
      tookOil: false,
      tookMatches: false,
      tookSpectacles: false,
      tookCrank: false,
      crankFitted: false,
      oilPoured: false,
      wickRaised: false,
      lampLit: false,
      doorOpen: false,
      pettedCat: false,
    };
    this.scene = 'porch';
    this.wren = { x: 640, facing: 1, walking: false, targetX: null };
    this.pendingAction = null;
    this.pendingScene = null;
    this.pendingWin = false;
    this.dialogueQueue = [];
    this.dialogueActive = false;
    this.dialogueDone = true;
    this.hoveredId = null;
    this.focusedIndex = -1;
    this.started = false;
    this.won = false;
    this.startTime = 0;
    this.stepsTaken = 0;
    this.typeTimer = null;
    this.lastFrame = 0;

    this.bindInput();
  }

  get shipProgress() {
    if (this.flags.lampLit) return 1;
    const done = MILESTONES.filter((m) => this.flags[m]).length;
    return Math.min(0.12 + (done / MILESTONES.length) * 0.72, 0.88);
  }

  // --- hotspots ---------------------------------------------------------------
  hotspots() {
    const f = this.flags;
    if (this.scene === 'porch') {
      const shipX = 980 + (180 - 980) * this.shipProgress;
      return [
        { id: 'oilCan', x: 470, y: 522, r: 42, walkX: 470, label: 'Oil can', verb: 'Take', visible: () => !f.tookOil, action: () => this.takeItem('oilCan', FLAVOR.takeOil) },
        { id: 'matches', x: 185, y: 462, r: 36, walkX: 200, label: 'Matches', verb: 'Take', visible: () => !f.tookMatches, action: () => this.takeItem('matches', FLAVOR.takeMatches) },
        { id: 'spectacles', x: 339, y: 590, r: 26, walkX: 339, label: 'Spectacles', verb: 'Take', visible: () => !f.tookSpectacles, action: () => this.takeItem('spectacles', FLAVOR.takeSpectacles) },
        { id: 'tam', x: 352, y: 520, r: 62, walkX: 700, label: 'Old Tam', verb: 'Talk to', visible: () => true, action: () => this.talkToTam() },
        { id: 'cat', x: 285, y: 584, r: 34, walkX: 240, label: 'Mackerel the cat', verb: 'Pet', visible: () => true, action: () => this.petCat() },
        { id: 'gull', x: 372, y: 412, r: 42, walkX: 420, label: "Gull's nest", verb: 'Shout at', visible: () => f.gullHere, action: () => this.shoutAtGull() },
        { id: 'crank', x: 712, y: 604, r: 30, walkX: 712, label: 'Crank handle', verb: 'Take', visible: () => f.crankDropped && !f.tookCrank, action: () => this.takeItem('crankHandle', FLAVOR.takeCrank) },
        { id: 'door', x: 1010, y: 540, r: 58, walkX: 930, label: 'Lamp-room door', verb: 'Open', visible: () => true, action: () => this.useDoor() },
        { id: 'window', x: 133, y: 497, r: 46, walkX: 180, label: 'Cottage window', verb: 'Look at', visible: () => true, action: () => this.say(FLAVOR.window) },
        { id: 'ship', x: shipX, y: 402, r: 64, walkX: 640, label: 'The Merriweather', verb: 'Look at', visible: () => true, action: () => this.say(FLAVOR.ship) },
      ];
    }
    return [
      { id: 'reservoir', x: 340, y: 522, r: 56, walkX: 400, label: 'Oil reservoir', verb: 'Use', visible: () => true, action: () => this.useReservoir() },
      { id: 'crank', x: 980, y: 420, r: 48, walkX: 900, label: 'Wick crank', verb: 'Turn', visible: () => true, action: () => this.useCrank() },
      { id: 'lens', x: 640, y: 330, r: 96, walkX: 640, label: 'The great lens', verb: 'Light', visible: () => true, action: () => this.useLens() },
      { id: 'stairs', x: 135, y: 622, r: 42, walkX: 150, label: 'Stairs down', verb: 'Go down', visible: () => !f.lampLit, action: () => this.goDownstairs() },
    ];
  }

  hotspotAt(x, y) {
    for (const hs of this.hotspots()) {
      if (!hs.visible()) continue;
      const dx = x - hs.x;
      const dy = y - hs.y;
      if (dx * dx + dy * dy <= hs.r * hs.r) return hs;
    }
    return null;
  }

  // --- input ------------------------------------------------------------------
  bindInput() {
    this.canvas.addEventListener('mousemove', (event) => {
      const point = this.canvasPoint(event);
      const hs = this.hotspotAt(point.x, point.y);
      this.hoveredId = hs ? hs.id : null;
      if (hs) {
        this.tooltipEl.hidden = false;
        this.tooltipEl.style.left = `${point.x + 18}px`;
        this.tooltipEl.style.top = `${point.y - 14}px`;
        const verb = this.selectedItem ? `Use ${ITEMS[this.selectedItem].name} on` : hs.verb;
        this.tooltipEl.innerHTML = `<span class="verb">${verb}</span>${hs.label}`;
      } else {
        this.tooltipEl.hidden = true;
      }
      this.updateCursor();
    });
    this.canvas.addEventListener('mouseleave', () => {
      this.hoveredId = null;
      this.tooltipEl.hidden = true;
    });
    this.canvas.addEventListener('click', (event) => {
      if (!this.started || this.won) return;
      const point = this.canvasPoint(event);
      this.clickAt(point.x, point.y);
    });
    this.dialogueEl.addEventListener('click', () => this.advanceDialogue());
    document.addEventListener('keydown', (event) => this.onKey(event));
    this.root.querySelector('#sound-toggle').addEventListener('click', (event) => {
      const button = event.currentTarget;
      this.sound.setMuted(!this.sound.muted);
      button.textContent = this.sound.muted ? '♪ off' : '♪ on';
    });
    this.root.querySelector('#begin-button').addEventListener('click', () => this.begin());
    this.root.querySelector('#again-button').addEventListener('click', () => this.restart());
  }

  canvasPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  onKey(event) {
    if (!this.started) {
      if (event.key === 'Enter') this.begin();
      return;
    }
    if (event.key === 'Escape') {
      if (this.dialogueActive) this.advanceDialogue(true);
      else this.inventory.clearSelection();
      return;
    }
    if (this.dialogueActive) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.advanceDialogue();
      }
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const list = this.hotspots().filter((hs) => hs.visible());
      if (list.length === 0) return;
      this.focusedIndex = (this.focusedIndex + 1) % list.length;
      const hs = list[this.focusedIndex];
      this.hoveredId = hs.id;
      this.tooltipEl.hidden = false;
      this.tooltipEl.style.left = `${hs.x + 18}px`;
      this.tooltipEl.style.top = `${hs.y - 14}px`;
      this.tooltipEl.innerHTML = `<span class="verb">${hs.verb}</span>${hs.label}`;
      return;
    }
    if (event.key === 'Enter' && this.focusedIndex >= 0) {
      const list = this.hotspots().filter((hs) => hs.visible());
      const hs = list[this.focusedIndex];
      if (hs) this.walkTo(hs.walkX, () => this.runHotspot(hs));
      return;
    }
    if (/^[1-5]$/.test(event.key)) {
      this.inventory.selectByIndex(Number(event.key) - 1);
    }
  }

  updateCursor() {
    this.canvas.style.cursor = this.hoveredId ? 'pointer' : 'default';
  }

  // --- walking and using --------------------------------------------------------
  clickAt(x, y) {
    if (this.dialogueActive) return;
    const hs = this.hotspotAt(x, y);
    if (hs) {
      this.walkTo(hs.walkX, () => this.runHotspot(hs));
    } else {
      this.walkTo(Math.max(60, Math.min(VIEW_W - 60, x)), null);
    }
  }

  walkTo(x, onArrive) {
    this.wren.targetX = x;
    this.wren.facing = x >= this.wren.x ? 1 : -1;
    this.wren.walking = true;
    this.pendingAction = onArrive;
  }

  runHotspot(hs) {
    this.stepsTaken++;
    if (this.selectedItem) {
      this.useItemOn(hs);
      return;
    }
    hs.action();
  }

  useItemOn(hs) {
    const item = this.selectedItem;
    this.inventory.clearSelection();
    this.selectedItem = null;
    if (hs.id === 'tam' && item === 'spectacles') {
      this.flags.hasSpectacles = true;
      this.flags.gotKey = true;
      this.inventory.remove('spectacles');
      this.inventory.add('brassKey');
      this.sound.pickup();
      this.say(tamLines(this.flags));
      return;
    }
    if (hs.id === 'reservoir' && item === 'oilCan') {
      this.flags.oilPoured = true;
      this.inventory.remove('oilCan');
      this.sound.pickup();
      this.say(FLAVOR.reservoirFull);
      return;
    }
    if (hs.id === 'crank' && item === 'crankHandle') {
      this.flags.crankFitted = true;
      this.inventory.remove('crankHandle');
      this.sound.pickup();
      this.say(FLAVOR.crankFitted);
      return;
    }
    if (hs.id === 'lens' && item === 'matches') {
      this.lightLens();
      return;
    }
    this.say(FLAVOR.wrongUse);
  }

  takeItem(id, lines) {
    if (id === 'oilCan') this.flags.tookOil = true;
    if (id === 'matches') this.flags.tookMatches = true;
    if (id === 'spectacles') this.flags.tookSpectacles = true;
    if (id === 'crankHandle') this.flags.tookCrank = true;
    this.inventory.add(id);
    this.sound.pickup();
    this.say(lines);
  }

  talkToTam() {
    const f = this.flags;
    if (!f.metTam) {
      f.metTam = true;
      this.say(tamLines(f));
      return;
    }
    if (!f.hasSpectacles) {
      this.say([{ speaker: 'Old Tam', text: 'My spectacles, girl. Somewhere by this chair — I dropped them when the ankle went. I’m as blind as the lamp without them.' }]);
      return;
    }
    if (!f.hasCrank) {
      this.say([{ speaker: 'Old Tam', text: 'The crank handle, Wren — in the gull’s nest, up on the ledge. Give the bird a good shout and it’ll drop it. Then up the tower with you!' }]);
      return;
    }
    this.say([{ speaker: 'Old Tam', text: 'You’ve got everything? Oil, matches, key, crank? Then stop talking to an old man and go light my lamp!' }]);
  }

  petCat() {
    if (!this.flags.pettedCat) {
      this.flags.pettedCat = true;
      this.sound.purr();
      this.say(FLAVOR.catFirst);
    } else {
      this.sound.purr();
      this.say(FLAVOR.catAgain);
    }
  }

  shoutAtGull() {
    this.flags.gullHere = false;
    this.flags.crankDropped = true;
    this.sound.gullCry();
    this.say(FLAVOR.gullShout);
  }

  useDoor() {
    if (!this.flags.gotKey) {
      this.say(FLAVOR.doorLocked);
      return;
    }
    this.flags.doorOpen = true;
    this.sound.creak();
    this.pendingScene = 'lamproom';
    this.say(FLAVOR.doorOpen);
  }

  useReservoir() {
    if (this.flags.oilPoured) {
      this.say(FLAVOR.reservoirFull);
      return;
    }
    this.say(FLAVOR.reservoirEmpty);
  }

  useCrank() {
    if (!this.flags.crankFitted) {
      this.say(FLAVOR.crankMissing);
      return;
    }
    if (this.flags.wickRaised) {
      this.say(FLAVOR.crankDone);
      return;
    }
    this.flags.wickRaised = true;
    this.sound.creak();
    this.say(FLAVOR.crankDone);
  }

  useLens() {
    if (this.flags.lampLit) {
      this.say(FLAVOR.lensLit);
      return;
    }
    if (!this.flags.oilPoured) {
      this.say(FLAVOR.wickDry);
      return;
    }
    if (!this.flags.wickRaised) {
      this.say(FLAVOR.wickLow);
      return;
    }
    this.say(FLAVOR.lensHint);
  }

  lightLens() {
    if (!this.flags.oilPoured) {
      this.say(FLAVOR.wickDry);
      return;
    }
    if (!this.flags.wickRaised) {
      this.say(FLAVOR.wickLow);
      return;
    }
    this.flags.lampLit = true;
    this.sound.matchStrike();
    window.setTimeout(() => this.sound.lampIgnition(), 350);
    this.say(FLAVOR.lampLit);
    this.pendingWin = true;
  }

  goDownstairs() {
    this.scene = 'porch';
    this.wren.x = 930;
    this.wren.targetX = null;
    this.wren.walking = false;
    this.sound.step();
  }

  // --- dialogue -------------------------------------------------------------------
  say(lines) {
    this.dialogueQueue = [...lines];
    this.dialogueActive = true;
    this.dialogueEl.hidden = false;
    this.advanceDialogue(true);
  }

  advanceDialogue(skipType) {
    if (!this.dialogueActive) return;
    if (!this.dialogueDone && !skipType) {
      // Finish typing the current line at once.
      if (this.typeTimer) window.clearInterval(this.typeTimer);
      this.typeTimer = null;
      this.textEl.textContent = this.currentLine.text;
      this.dialogueDone = true;
      return;
    }
    if (this.typeTimer) {
      window.clearInterval(this.typeTimer);
      this.typeTimer = null;
    }
    const line = this.dialogueQueue.shift();
    if (!line) {
      this.dialogueActive = false;
      this.dialogueEl.hidden = true;
      this.onDialogueClosed();
      return;
    }
    this.currentLine = line;
    this.speakerEl.textContent = line.speaker;
    this.statusEl.textContent = `${line.speaker}: ${line.text}`;
    // Typewriter: quick, so a screenshot never catches a half line for long.
    let shown = 0;
    this.dialogueDone = false;
    this.textEl.textContent = '';
    this.typeTimer = window.setInterval(() => {
      shown += 3;
      this.textEl.textContent = line.text.slice(0, shown);
      if (shown >= line.text.length) {
        window.clearInterval(this.typeTimer);
        this.typeTimer = null;
        this.dialogueDone = true;
      }
    }, 16);
  }

  onDialogueClosed() {
    if (this.pendingScene) {
      const next = this.pendingScene;
      this.pendingScene = null;
      this.scene = next;
      this.wren.x = 640;
      this.wren.targetX = null;
      this.wren.walking = false;
    }
    if (this.pendingWin) {
      this.pendingWin = false;
      this.showWin();
    }
  }

  showWin() {
    this.won = true;
    this.sound.winFlourish();
    const seconds = Math.round((Date.now() - this.startTime) / 1000);
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    this.root.querySelector('#win-stats').textContent =
      `Lit in ${minutes > 0 ? `${minutes}m ` : ''}${rest}s, in ${this.stepsTaken} moves — the Merriweather is safe.`;
    this.root.querySelector('#win-screen').hidden = false;
  }

  // --- lifecycle --------------------------------------------------------------------
  begin() {
    this.sound.unlock();
    this.root.querySelector('#title-screen').style.display = 'none';
    this.started = true;
    this.startTime = Date.now();
    this.say(FLAVOR.intro);
    this.loop(0);
  }

  restart() {
    window.location.reload();
  }

  // Shot mode: ?shot=porch | lamproom | win — puts the game into a real,
  // playable state for screenshots, exactly as a player would reach it.
  applyShotMode() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (!shot) return;
    this.sound.unlock();
    this.root.querySelector('#title-screen').style.display = 'none';
    this.started = true;
    this.startTime = Date.now() - 1000 * 60 * 4;
    this.stepsTaken = 9;
    if (shot === 'porch') {
      this.flags.tookOil = true;
      this.flags.tookMatches = true;
      this.flags.metTam = true;
      this.inventory.add('oilCan');
      this.inventory.add('matches');
      this.wren.x = 430;
      this.wren.facing = -1;
      this.say([{ speaker: 'Old Tam', text: 'My spectacles, girl. Somewhere by this chair — I dropped them when the ankle went. I’m as blind as the lamp without them.' }]);
    } else if (shot === 'lamproom') {
      this.flags.tookOil = true;
      this.flags.tookMatches = true;
      this.flags.metTam = true;
      this.flags.hasSpectacles = true;
      this.flags.gotKey = true;
      this.flags.tookCrank = true;
      this.flags.crankFitted = true;
      this.flags.oilPoured = true;
      this.flags.wickRaised = true;
      this.scene = 'lamproom';
      this.inventory.add('matches');
      this.wren.x = 500;
      this.say([{ speaker: 'Wren', text: 'The wick is up, the oil is in, and the lens is waiting. One match. That’s all it takes.' }]);
    } else if (shot === 'win') {
      this.flags.lampLit = true;
      this.flags.oilPoured = true;
      this.flags.wickRaised = true;
      this.flags.crankFitted = true;
      this.scene = 'lamproom';
      this.wren.x = 500;
      this.showWin();
    }
  }

  // --- render loop ---------------------------------------------------------------------
  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastFrame) / 1000 || 0.016);
    this.lastFrame = timestamp;
    // Walking.
    if (this.wren.walking && this.wren.targetX !== null) {
      const dx = this.wren.targetX - this.wren.x;
      const step = WALK_SPEED * dt;
      if (Math.abs(dx) <= step) {
        this.wren.x = this.wren.targetX;
        this.wren.walking = false;
        this.wren.targetX = null;
        const action = this.pendingAction;
        this.pendingAction = null;
        if (action) action();
      } else {
        this.wren.x += Math.sign(dx) * step;
        if (Math.random() < dt * 6) this.sound.step();
      }
    }
    const t = timestamp / 1000;
    if (this.scene === 'porch') drawPorchScene(this.ctx, t, this);
    else drawLampRoomScene(this.ctx, t, this);
    if (!this.won) {
      drawHotspotGlow(this.ctx, t, this.hotspots(), this.hoveredId, this.wren.targetX);
    }
    // Ship meter follows the puzzle.
    this.shipDot.style.left = `${2 + this.shipProgress * 86}%`;
    requestAnimationFrame((ts) => this.loop(ts));
  }
}
