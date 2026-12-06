// main.js — boot: builds the game, paints the title scene behind the
// overlay, and exposes a small debug handle so a play-tester (or a
// screenshot script) can read the game's state without touching the DOM.

import { LampkeeperGame } from './engine.js';
import { drawPorchScene } from './paint.js';

const root = document.querySelector('#stage');
const game = new LampkeeperGame(root);

// Paint one still frame behind the title screen so the opening already
// looks like the game, even before Begin is pressed.
drawPorchScene(game.ctx, 1.2, game);

// Screenshot / play-test modes: ?shot=porch | lamproom | win
game.applyShotMode();
if (new URLSearchParams(window.location.search).get('shot')) {
  game.loop(0);
}

// Debug handle for automated play-testing: state only, no cheats that
// change the game from outside (the driver clicks like a player).
window.__lampkeeper = {
  game,
  get flags() {
    return game.flags;
  },
  get scene() {
    return game.scene;
  },
  get started() {
    return game.started;
  },
  get won() {
    return game.won;
  },
  get dialogueActive() {
    return game.dialogueActive;
  },
  get dialogueDone() {
    return game.dialogueDone;
  },
  get inventory() {
    return [...game.inventory.carried];
  },
  get wrenX() {
    return game.wren.x;
  },
  get walking() {
    return game.wren.walking;
  },
  clickHotspot(id) {
    const hs = game.hotspots().find((h) => h.id === id && h.visible());
    if (!hs) return false;
    game.walkTo(hs.walkX, () => game.runHotspot(hs));
    return true;
  },
  selectItem(id) {
    if (game.inventory.has(id)) game.inventory.select(id);
  },
  advanceDialogue() {
    game.advanceDialogue();
  },
};
