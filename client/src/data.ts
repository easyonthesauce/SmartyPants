// ============================================================
// Pip's Wonder Quest — world & quest data
// ============================================================

export type Choice = {
  label: string
  emoji?: string
  color?: string   // when set, render a color swatch instead of emoji
  correct?: boolean
}

export type Round = {
  prompt: string        // shown on screen
  say: string           // narrated by Pip (kept short & lovable)
  choices: Choice[]
  goal: number          // how many correct taps needed
}

export type World = {
  id: string
  title: string
  sub: string
  emoji: string
  bg: string            // card gradient
  kind: 'pick' | 'hunt'
  rounds?: Round[]
  // for hunt worlds:
  hunt?: HuntTarget[]
}

export type HuntTarget = {
  // COCO-SSD class names the AI can recognise
  classes: string[]
  label: string         // friendly name
  emoji: string
  say: string           // Pip's request
}

export const WORLDS: World[] = [
  {
    id: 'rainbow',
    title: 'Rainbow Garden',
    sub: 'Find the colours',
    emoji: '🌈',
    bg: 'linear-gradient(180deg,#ffd86b,#ff9a5a)',
    kind: 'pick',
    rounds: [
      {
        prompt: 'Tap the RED flower!',
        say: 'Ooh, can you find the red one? Red like a yummy strawberry!',
        goal: 1,
        choices: [
          { label: 'Red', color: '#ff5a6e', correct: true },
          { label: 'Blue', color: '#5ad1ff' },
          { label: 'Yellow', color: '#ffe27a' },
          { label: 'Green', color: '#6be58a' },
        ],
      },
      {
        prompt: 'Tap the BLUE one!',
        say: 'Now find blue! Blue like the big sky up high.',
        goal: 1,
        choices: [
          { label: 'Green', color: '#6be58a' },
          { label: 'Blue', color: '#5ad1ff', correct: true },
          { label: 'Pink', color: '#ff7eb6' },
          { label: 'Orange', color: '#ffaa5a' },
        ],
      },
      {
        prompt: 'Tap BOTH yellow flowers!',
        say: 'Two yellow flowers are hiding! Can you tap them both?',
        goal: 2,
        choices: [
          { label: 'Yellow', color: '#ffe27a', correct: true },
          { label: 'Purple', color: '#9b6bff' },
          { label: 'Yellow', color: '#ffd84a', correct: true },
          { label: 'Red', color: '#ff5a6e' },
        ],
      },
    ],
  },
  {
    id: 'shapes',
    title: 'Shape Forest',
    sub: 'Spot the shapes',
    emoji: '🟦',
    bg: 'linear-gradient(180deg,#9be86b,#3fbf6a)',
    kind: 'pick',
    rounds: [
      {
        prompt: 'Tap the CIRCLE!',
        say: 'Find the round circle! It rolls and rolls and rolls!',
        goal: 1,
        choices: [
          { label: 'Square', emoji: '🟦' },
          { label: 'Circle', emoji: '🔵', correct: true },
          { label: 'Triangle', emoji: '🔺' },
          { label: 'Star', emoji: '⭐' },
        ],
      },
      {
        prompt: 'Tap the STAR!',
        say: 'Where is the twinkly star? It looks a bit like me!',
        goal: 1,
        choices: [
          { label: 'Heart', emoji: '❤️' },
          { label: 'Square', emoji: '🟩' },
          { label: 'Star', emoji: '⭐', correct: true },
          { label: 'Circle', emoji: '🟠' },
        ],
      },
      {
        prompt: 'Tap BOTH triangles!',
        say: 'Two pointy triangles! Tap them both, you clever thing!',
        goal: 2,
        choices: [
          { label: 'Triangle', emoji: '🔺', correct: true },
          { label: 'Circle', emoji: '🔵' },
          { label: 'Triangle', emoji: '🔻', correct: true },
          { label: 'Square', emoji: '🟪' },
        ],
      },
    ],
  },
  {
    id: 'numbers',
    title: 'Number Cove',
    sub: 'Count along',
    emoji: '🔢',
    bg: 'linear-gradient(180deg,#74d9ff,#2f9fe0)',
    kind: 'pick',
    rounds: [
      {
        prompt: 'Tap the group of 3!',
        say: 'Count with me! One, two, three! Which one has three?',
        goal: 1,
        choices: [
          { label: 'two', emoji: '🍎🍎' },
          { label: 'three', emoji: '🍎🍎🍎', correct: true },
          { label: 'one', emoji: '🍎' },
          { label: 'four', emoji: '🍎🍎🍎🍎' },
        ],
      },
      {
        prompt: 'Tap the number 2!',
        say: 'Find the number two! How many shoes do you have? Two!',
        goal: 1,
        choices: [
          { label: 'one', emoji: '1️⃣' },
          { label: 'four', emoji: '4️⃣' },
          { label: 'two', emoji: '2️⃣', correct: true },
          { label: 'three', emoji: '3️⃣' },
        ],
      },
      {
        prompt: 'Tap the TWO biggest piles!',
        say: 'Some piles are big, some are small. Tap the two biggest!',
        goal: 2,
        choices: [
          { label: 'lots', emoji: '🐟🐟🐟🐟🐟', correct: true },
          { label: 'one', emoji: '🐟' },
          { label: 'many', emoji: '🐟🐟🐟🐟', correct: true },
          { label: 'two', emoji: '🐟🐟' },
        ],
      },
    ],
  },
  {
    id: 'animals',
    title: 'Animal Band',
    sub: 'Who makes the sound?',
    emoji: '🐮',
    bg: 'linear-gradient(180deg,#ffb3d1,#ff7eb6)',
    kind: 'pick',
    rounds: [
      {
        prompt: 'Who says MOO?',
        say: 'Listen! Mooooo! Which animal says moo?',
        goal: 1,
        choices: [
          { label: 'Dog', emoji: '🐶' },
          { label: 'Cow', emoji: '🐮', correct: true },
          { label: 'Duck', emoji: '🦆' },
          { label: 'Cat', emoji: '🐱' },
        ],
      },
      {
        prompt: 'Who says WOOF?',
        say: 'Woof woof! Who is the waggy puppy?',
        goal: 1,
        choices: [
          { label: 'Frog', emoji: '🐸' },
          { label: 'Pig', emoji: '🐷' },
          { label: 'Dog', emoji: '🐶', correct: true },
          { label: 'Sheep', emoji: '🐑' },
        ],
      },
      {
        prompt: 'Tap the animals that can FLY!',
        say: 'Some animals flap up to the sky! Tap the ones that fly!',
        goal: 2,
        choices: [
          { label: 'Bird', emoji: '🐦', correct: true },
          { label: 'Horse', emoji: '🐴' },
          { label: 'Bee', emoji: '🐝', correct: true },
          { label: 'Fish', emoji: '🐟' },
        ],
      },
    ],
  },
  {
    id: 'treasure',
    title: 'Treasure Hunt',
    sub: 'Find REAL things!',
    emoji: '📷',
    bg: 'linear-gradient(180deg,#c89bff,#9b6bff)',
    kind: 'hunt',
    hunt: [
      { classes: ['cup', 'wine glass'], label: 'a cup', emoji: '🥤', say: 'Quick! Run and find a CUP, then show me!' },
      { classes: ['book'], label: 'a book', emoji: '📖', say: 'Can you find a BOOK? Hold it up to the magic window!' },
      { classes: ['teddy bear'], label: 'a teddy', emoji: '🧸', say: 'Where is your favourite TEDDY? Show me, show me!' },
      { classes: ['bottle'], label: 'a bottle', emoji: '🍼', say: 'Find a BOTTLE and bring it back to me!' },
      { classes: ['spoon'], label: 'a spoon', emoji: '🥄', say: 'I am hungry! Go find a SPOON!' },
      { classes: ['banana'], label: 'a banana', emoji: '🍌', say: 'Find something yummy — a BANANA!' },
      { classes: ['cell phone', 'remote'], label: 'a phone or remote', emoji: '📱', say: 'Find a phone or a remote control — show me!' },
      { classes: ['clock'], label: 'a clock', emoji: '🕐', say: 'Tick tock! Can you find a CLOCK?' },
    ],
  },
]

// ---------- Badges / stickers ----------
export type Badge = {
  id: string
  emoji: string
  name: string
  // unlocks when total stars >= need, OR when a world is completed
  need?: number
  world?: string
}

export const BADGES: Badge[] = [
  { id: 'first', emoji: '🌟', name: 'First Star', need: 1 },
  { id: 'five', emoji: '🎈', name: 'High Five', need: 5 },
  { id: 'ten', emoji: '🍭', name: 'Sweet Ten', need: 10 },
  { id: 'rainbow', emoji: '🌈', name: 'Garden Hero', world: 'rainbow' },
  { id: 'shapes', emoji: '🟢', name: 'Shape Wizard', world: 'shapes' },
  { id: 'numbers', emoji: '🐠', name: 'Number Diver', world: 'numbers' },
  { id: 'animals', emoji: '🎺', name: 'Band Leader', world: 'animals' },
  { id: 'treasure', emoji: '👑', name: 'Treasure King', world: 'treasure' },
  { id: 'twenty', emoji: '🏆', name: 'Super Star', need: 20 },
]

export const PRAISE = [
  'WOOHOO!', 'AMAZING!', 'YIPPEE!', 'SUPERSTAR!', 'WOW!', 'YAY!', 'HOORAY!', 'BRILLIANT!',
]

export const PIP_HELLO = [
  "Hello hello! I'm Pip! Want to go on an adventure with me?",
  "Hi friend! Pick a magic world and let's play!",
  "You're back! I missed you! Where shall we go?",
]
