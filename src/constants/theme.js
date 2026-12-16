export const GAMES = {
  memory: {
    id: 'memory',
    title: 'Memory Challenge',
    skillId: 'working_memory',
    skillName: 'Working Memory',
    shortTag: 'Recall Sequences',
    description:
      'Observe calm sequences of numbers, symbols, or friendly objects and bring them back in order.',
    cardBg: 'bg-[#EBF4FF]',
    cardBorder: 'border-[#BFD9F2]',
    accentBg: 'bg-[#3B729F]',
    accentHover: 'hover:bg-[#316188]',
    badgeBg: 'bg-[#DCEEFF]',
    badgeText: 'text-[#234F75]',
    chartColor: '#4A89BD',
  },
  focus: {
    id: 'focus',
    title: 'Focus Quest',
    skillId: 'attention',
    skillName: 'Attention',
    shortTag: 'Spot the Target',
    description:
      'Calmly find matching targets among gentle visual distractors at your own comfortable pace.',
    cardBg: 'bg-[#E9F7F0]',
    cardBorder: 'border-[#BBE4CF]',
    accentBg: 'bg-[#2F8568]',
    accentHover: 'hover:bg-[#266E55]',
    badgeBg: 'bg-[#D6F1E4]',
    badgeText: 'text-[#1F5C47]',
    chartColor: '#3BA17D',
  },
  pattern: {
    id: 'pattern',
    title: 'Pattern Quest',
    skillId: 'pattern_recognition',
    skillName: 'Pattern Recognition',
    shortTag: 'Complete Patterns',
    description:
      'Look at shapes, colours, and symbols to discover the pattern and choose what fits next.',
    cardBg: 'bg-[#F1EDFB]',
    cardBorder: 'border-[#D2C5F2]',
    accentBg: 'bg-[#6D5CAE]',
    accentHover: 'hover:bg-[#5B4B96]',
    badgeBg: 'bg-[#E5DDF9]',
    badgeText: 'text-[#4B3C82]',
    chartColor: '#7C6BC4',
  },
};

export const GAME_LIST = [GAMES.memory, GAMES.focus, GAMES.pattern];

export const SKILLS = {
  working_memory: {
    id: 'working_memory',
    name: 'Working Memory',
    gameId: 'memory',
    color: '#4A89BD',
    pastelBg: 'bg-[#EBF4FF]',
    pastelText: 'text-[#234F75]',
  },
  attention: {
    id: 'attention',
    name: 'Attention',
    gameId: 'focus',
    color: '#3BA17D',
    pastelBg: 'bg-[#E9F7F0]',
    pastelText: 'text-[#1F5C47]',
  },
  pattern_recognition: {
    id: 'pattern_recognition',
    name: 'Pattern Recognition',
    gameId: 'pattern',
    color: '#7C6BC4',
    pastelBg: 'bg-[#F1EDFB]',
    pastelText: 'text-[#4B3C82]',
  },
};

export const SHAPE_PALETTE = [
  { id: 'sky', name: 'Blue', fill: '#6EA8D8', stroke: '#3B729F', softBg: '#EAF3FC' },
  { id: 'mint', name: 'Green', fill: '#6CC4A1', stroke: '#2F8568', softBg: '#E9F7F0' },
  { id: 'lavender', name: 'Purple', fill: '#9E8FE0', stroke: '#5F4EA3', softBg: '#F1EDFB' },
  { id: 'butter', name: 'Yellow', fill: '#F3CA62', stroke: '#B7791F', softBg: '#FFF7DF' },
  { id: 'coral', name: 'Coral', fill: '#EB8F82', stroke: '#B84D3E', softBg: '#FDEEEB' },
  { id: 'teal', name: 'Teal', fill: '#65BDC4', stroke: '#2B7A82', softBg: '#E8F6F8' },
];

export const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'hexagon'];

export const FRIENDLY_OBJECTS = [
  { id: 'apple', label: 'Apple', symbol: '🍎' },
  { id: 'leaf', label: 'Leaf', symbol: '🍃' },
  { id: 'sun', label: 'Sun', symbol: '☀️' },
  { id: 'cloud', label: 'Cloud', symbol: '☁️' },
  { id: 'fish', label: 'Fish', symbol: '🐟' },
  { id: 'flower', label: 'Flower', symbol: '🌸' },
  { id: 'book', label: 'Book', symbol: '📘' },
  { id: 'kite', label: 'Kite', symbol: '🪁' },
  { id: 'moon', label: 'Moon', symbol: '🌙' },
  { id: 'bell', label: 'Bell', symbol: '🔔' },
];

export const POSITIVE_MESSAGES = [
  'Wonderful focus! Every step you take builds your skills.',
  'Great job sticking with it — your brain is growing stronger!',
  'Calm and steady wins the day. Well done!',
  'You gave great effort and completed this challenge!',
  'Awesome thinking! Take a peaceful breath and celebrate your progress.',
];
