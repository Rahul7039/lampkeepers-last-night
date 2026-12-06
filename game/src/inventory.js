// inventory.js — Wren's satchel: what she carries, what she has picked,
// and the strip at the bottom of the screen that shows it.

import { ITEMS } from './story.js';

export class Inventory {
  constructor(slotsElement, onSelect) {
    this.carried = [];
    this.selectedId = null;
    this.slotsElement = slotsElement;
    this.onSelect = onSelect;
    this.render();
  }

  has(id) {
    return this.carried.includes(id);
  }

  add(id) {
    if (!this.carried.includes(id)) this.carried.push(id);
    this.render();
  }

  remove(id) {
    this.carried = this.carried.filter((held) => held !== id);
    if (this.selectedId === id) this.selectedId = null;
    this.render();
  }

  select(id) {
    this.selectedId = this.selectedId === id ? null : id;
    this.render();
    if (this.onSelect) this.onSelect(this.selectedId);
  }

  selectByIndex(index) {
    const id = this.carried[index];
    if (id) this.select(id);
  }

  clearSelection() {
    this.selectedId = null;
    this.render();
  }

  // The strip always shows five slots, empty ones dashed, so the shape of
  // the satchel is clear even before anything is picked up.
  render() {
    const slots = this.slotsElement;
    slots.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const id = this.carried[i];
      const slot = document.createElement('div');
      slot.className = 'slot' + (id ? '' : ' empty') + (id && this.selectedId === id ? ' selected' : '');
      if (id) {
        const item = ITEMS[id];
        slot.innerHTML = item.icon;
        slot.title = `${item.name} — ${item.blurb}`;
        slot.addEventListener('click', () => this.select(id));
      } else {
        slot.title = 'Empty pocket';
      }
      slots.appendChild(slot);
    }
  }
}
