// story.js — the words of the game: who says what, what each thing is,
// and how Old Tam remembers what you have done for him.
// Nothing here is copied from any other game; Wren, Tam, Mackerel the cat
// and the Merriweather are invented for this night.

export const ITEMS = {
  oilCan: {
    id: 'oilCan',
    name: 'Oil can',
    blurb: 'Heavy, sloshing, smelling of lamp oil.',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M12 22 h18 v16 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 z" fill="#7a5a28" stroke="#3d2c12" stroke-width="2"/>
      <path d="M30 24 l10 -8 2 3 -9 8 z" fill="#8a6a30" stroke="#3d2c12" stroke-width="2"/>
      <path d="M16 22 v-6 a3 3 0 0 1 3 -3 h4 a3 3 0 0 1 3 3 v6" fill="#a07c38" stroke="#3d2c12" stroke-width="2"/>
      <circle cx="20" cy="30" r="3" fill="#ffd98a"/>
      <path d="M12 30 h18" stroke="#3d2c12" stroke-width="1.5"/>
    </svg>`,
  },
  matches: {
    id: 'matches',
    name: 'Matches',
    blurb: 'A little box, half full. Strike one and the dark steps back.',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="10" y="16" width="28" height="20" rx="3" fill="#8a3b2e" stroke="#3d1a12" stroke-width="2"/>
      <rect x="10" y="16" width="28" height="7" fill="#c9a45c" stroke="#3d1a12" stroke-width="2"/>
      <path d="M16 26 l14 -8 M18 32 l12 -7" stroke="#f3e9d2" stroke-width="2" stroke-linecap="round"/>
      <circle cx="32" cy="17" r="2.5" fill="#e8b64c"/>
      <circle cx="31" cy="25" r="2.5" fill="#e8b64c"/>
    </svg>`,
  },
  spectacles: {
    id: 'spectacles',
    name: 'Spectacles',
    blurb: "Old Tam's spectacles. One lens is cracked, like his temper.",
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="15" cy="24" r="9" fill="rgba(160,200,230,0.35)" stroke="#d8c99e" stroke-width="2.5"/>
      <circle cx="33" cy="24" r="9" fill="rgba(160,200,230,0.35)" stroke="#d8c99e" stroke-width="2.5"/>
      <path d="M24 24 q0 -4 0 -4 M6 22 l-3 -3 M42 22 l3 -3" stroke="#d8c99e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M33 30 l-4 6 M15 30 l4 6" stroke="#d8c99e" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
  },
  brassKey: {
    id: 'brassKey',
    name: 'Brass key',
    blurb: 'Warm from Tam’s pocket. It fits the lamp-room door.',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="15" cy="24" r="8" fill="none" stroke="#e8b64c" stroke-width="4"/>
      <path d="M23 24 h18" stroke="#e8b64c" stroke-width="4" stroke-linecap="round"/>
      <path d="M35 24 v7 M41 24 v5" stroke="#e8b64c" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`,
  },
  crankHandle: {
    id: 'crankHandle',
    name: 'Crank handle',
    blurb: 'The gull had it in its nest. The wick will not rise without it.',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M10 30 h20 a8 8 0 1 0 -8 -8" fill="none" stroke="#c9a45c" stroke-width="4" stroke-linecap="round"/>
      <circle cx="10" cy="30" r="4" fill="#e8b64c" stroke="#3d2c12" stroke-width="2"/>
      <circle cx="30" cy="14" r="5" fill="#8a6a30" stroke="#3d2c12" stroke-width="2"/>
    </svg>`,
  },
};

// --- Dialogue ---------------------------------------------------------------
// Each talk() returns lines for the speaker, chosen from what the player has
// already done — Tam remembers. Lines are shown one at a time.

export function tamLines(flags) {
  if (flags.lampLit) {
    return [
      { speaker: 'Old Tam', text: 'There she blows! The beam, girl — look at her go. Fifty years I kept that lamp, and you lit her on your first night.' },
      { speaker: 'Wren', text: 'You taught me where the oil was. That counts.' },
      { speaker: 'Old Tam', text: 'Aye. And now fetch me my tea, apprentice, and we shall call it a triumph.' },
    ];
  }
  if (!flags.metTam) {
    return [
      { speaker: 'Old Tam', text: 'Eh? Who’s that shuffling? If you’re the postman, the letters go in the box, not on my head.' },
      { speaker: 'Wren', text: 'It’s Wren, Tam. Your apprentice. The lamp is dark and the Merriweather is coming in.' },
      { speaker: 'Old Tam', text: 'Wren! Well, don’t just stand there glowing — I’ve sprained my ankle and I can’t see a blessed thing without my spectacles. They’re somewhere by this chair. Find them, and I’ll tell you the rest.' },
    ];
  }
  if (!flags.hasSpectacles) {
    return [
      { speaker: 'Old Tam', text: 'My spectacles, girl. Somewhere by this chair — I dropped them when the ankle went. I’m as blind as the lamp without them.' },
    ];
  }
  if (!flags.gotKey) {
    return [
      { speaker: 'Wren', text: 'Here — your spectacles. One lens is cracked.' },
      { speaker: 'Old Tam', text: 'Ahh, the world again! You’re a good soul, Wren. Listen close now: the lamp-room key is in my coat pocket — take it. And the crank handle? That thieving gull has it in its nest on the roof ledge. Shout at it. Gulls hate shouting.' },
      { speaker: 'Wren', text: 'Shout at a gull. Right. What could go wrong.' },
    ];
  }
  if (!flags.hasCrank) {
    return [
      { speaker: 'Old Tam', text: 'The crank handle, Wren — in the gull’s nest, up on the ledge. Give the bird a good shout and it’ll drop it. Then up the tower with you!' },
    ];
  }
  return [
    { speaker: 'Old Tam', text: 'You’ve got everything? Oil, matches, key, crank? Then stop talking to an old man and go light my lamp!' },
  ];
}

export const FLAVOR = {
  ship: [
    { speaker: 'Wren', text: 'The Merriweather, out in the fog. She’s closer than she looks — and the rocks don’t forgive lateness.' },
  ],
  window: [
    { speaker: 'Wren', text: 'The cottage window, warm as butter. Tam’s kettle is still steaming. One day I’ll have a window like that. Tonight I have a lamp to light.' },
  ],
  gullCalm: [
    { speaker: 'Wren', text: 'A gull, perched on the ledge like it owns the lighthouse. Something brass glints in its nest.' },
  ],
  gullShout: [
    { speaker: 'Wren', text: 'OI! OFF! That’s lighthouse property, you feathered thief!' },
    { speaker: 'The gull', text: 'It shrieks, flaps, and drops something small and brass onto the porch below.' },
  ],
  catFirst: [
    { speaker: 'Wren', text: 'Mackerel, asleep on the warm step as always. Some keepers have a dog. We have a cat who thinks he owns the lamp.' },
    { speaker: 'Mackerel', text: 'He opens one eye, purrs once, and goes back to dreaming of fish.' },
  ],
  catAgain: [
    { speaker: 'Mackerel', text: 'He purrs louder this time, and head-butts your hand. Even cats know when the night matters.' },
  ],
  doorLocked: [
    { speaker: 'Wren', text: 'The lamp-room door. Locked tight, and the key is — of course — in Tam’s coat pocket.' },
  ],
  doorOpen: [
    { speaker: 'Wren', text: 'The key turns. Salt and old oil smell rush out. Up the stairs, then — the lamp room.' },
  ],
  reservoirEmpty: [
    { speaker: 'Wren', text: 'The oil reservoir is dry as a sermon. It needs the oil can.' },
  ],
  reservoirFull: [
    { speaker: 'Wren', text: 'Oil glugs into the reservoir. Now the wick needs raising — the crank, on the wall.' },
  ],
  crankMissing: [
    { speaker: 'Wren', text: 'The crank turns on nothing — the handle is gone. Tam said something about a gull.' },
  ],
  crankDone: [
    { speaker: 'Wren', text: 'The crank handle bites, and the wick rises, black and thirsty. One match. That’s all it takes.' },
  ],
  wickDry: [
    { speaker: 'Wren', text: 'The wick is dry and the reservoir is empty. Oil first, then the match.' },
  ],
  wickLow: [
    { speaker: 'Wren', text: 'The wick is still down in its housing. Raise it with the crank first, or the flame will never catch.' },
  ],
  crankFitted: [
    { speaker: 'Wren', text: 'The handle slides onto the crank spindle with a satisfying clunk. Now — turn it, and the wick rises.' },
  ],
  lensHint: [
    { speaker: 'Wren', text: 'The great lens, dark as a held breath. It needs oil in the reservoir, a raised wick — and a match.' },
  ],
  lensLit: [
    { speaker: 'Wren', text: 'The lens burns bright enough to read by. Out there, somewhere in the fog, a ship is turning for home.' },
  ],
  lampLit: [
    { speaker: 'Wren', text: 'The match kisses the wick — and the great lens catches fire. Light pours out over the sea like sunrise arriving early.' },
  ],
  wrongUse: [
    { speaker: 'Wren', text: 'That won’t help here. Think, Wren — what does this actually need?' },
  ],
  takeOil: [
    { speaker: 'Wren', text: 'The oil can. Heavy, sloshing, smelling of lamp oil. Tam keeps it on the bench where he can reach it — or could, before the ankle.' },
  ],
  takeMatches: [
    { speaker: 'Wren', text: 'Matches, in their little box on the sill. Half full. One spark is all a lamp ever asks for.' },
  ],
  takeSpectacles: [
    { speaker: 'Wren', text: 'There they are — under the chair leg, one lens cracked. Tam’s been blind as a bat all evening. No wonder he thought I was the postman.' },
  ],
  takeCrank: [
    { speaker: 'Wren', text: 'The crank handle! Brass, cold, and smelling faintly of fish. The gull is already circling back, furious. Too late, thief.' },
  ],
  takeKey: [
    { speaker: 'Wren', text: 'The brass key, warm from Tam’s pocket. The lamp-room door won’t know what hit it.' },
  ],
  intro: [
    { speaker: 'Wren', text: 'Dusk. The lamp is dark, Tam’s ankle is sprained, and the Merriweather is out there in the fog. Time to earn the title of keeper.' },
  ],
};
