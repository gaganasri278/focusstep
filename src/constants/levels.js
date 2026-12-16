export const TOTAL_LEVELS_PER_GAME = 12;

export const MEMORY_LEVELS = [
  { level: 1, title: 'Gentle Pairs', subtitle: '2 friendly objects', length: 2, mode: 'objects', rounds: 3, observeMs: 3200, poolSize: 4 },
  { level: 2, title: 'Sunny Trio', subtitle: '3 friendly objects', length: 3, mode: 'objects', rounds: 3, observeMs: 3600, poolSize: 5 },
  { level: 3, title: 'Number Buds', subtitle: '3 numbers', length: 3, mode: 'numbers', rounds: 3, observeMs: 3600, poolSize: 6 },
  { level: 4, title: 'Shape Line', subtitle: '3 colour shapes', length: 3, mode: 'shapes', rounds: 3, observeMs: 3800, poolSize: 5 },
  { level: 5, title: 'Four Friends', subtitle: '4 friendly objects', length: 4, mode: 'objects', rounds: 3, observeMs: 4200, poolSize: 6 },
  { level: 6, title: 'Counting Path', subtitle: '4 numbers', length: 4, mode: 'numbers', rounds: 3, observeMs: 4200, poolSize: 7 },
  { level: 7, title: 'Rainbow Shapes', subtitle: '4 colour shapes', length: 4, mode: 'shapes', rounds: 4, observeMs: 4400, poolSize: 6 },
  { level: 8, title: 'Five Treasures', subtitle: '5 objects & symbols', length: 5, mode: 'objects', rounds: 4, observeMs: 4800, poolSize: 7 },
  { level: 9, title: 'Number Bridge', subtitle: '5 numbers', length: 5, mode: 'numbers', rounds: 4, observeMs: 4800, poolSize: 8 },
  { level: 10, title: 'Shape Harmony', subtitle: '5 colour shapes', length: 5, mode: 'shapes', rounds: 4, observeMs: 5000, poolSize: 8 },
  { level: 11, title: 'Memory River', subtitle: '6 mixed items', length: 6, mode: 'mixed', rounds: 4, observeMs: 5600, poolSize: 8 },
  { level: 12, title: 'Calm Master Sequence', subtitle: '6–7 mixed items', length: 7, mode: 'mixed', rounds: 4, observeMs: 6200, poolSize: 9 },
];

export const FOCUS_LEVELS = [
  { level: 1, title: 'Single Spark', subtitle: 'Find 1 clear object (6 tiles)', gridSize: 6, targetCount: 1, rounds: 3, distractorMode: 'distinct', tokenKind: 'objects', matchMode: 'exact' },
  { level: 2, title: 'Circle Spotter', subtitle: 'Find all matching shapes (6 tiles)', gridSize: 6, targetCount: 2, rounds: 3, distractorMode: 'distinct', tokenKind: 'shapes', matchMode: 'shape' },
  { level: 3, title: 'Colour Calm', subtitle: 'Find all matching colours (9 tiles)', gridSize: 9, targetCount: 2, rounds: 3, distractorMode: 'distinct', tokenKind: 'shapes', matchMode: 'color' },
  { level: 4, title: 'Colour Match', subtitle: 'Find 3 exact shapes (9 tiles)', gridSize: 9, targetCount: 3, rounds: 3, distractorMode: 'sameColor', tokenKind: 'shapes', matchMode: 'exact' },
  { level: 5, title: 'Shape Twins', subtitle: 'Find 3 exact shapes (12 tiles)', gridSize: 12, targetCount: 3, rounds: 3, distractorMode: 'sameShape', tokenKind: 'shapes', matchMode: 'exact' },
  { level: 6, title: 'Garden Search', subtitle: 'Find 3 objects (12 tiles)', gridSize: 12, targetCount: 3, rounds: 4, distractorMode: 'similar', tokenKind: 'objects', matchMode: 'exact' },
  { level: 7, title: 'Steady Eyes', subtitle: 'Find 4 shapes (12 tiles)', gridSize: 12, targetCount: 4, rounds: 4, distractorMode: 'conjunction', tokenKind: 'shapes', matchMode: 'exact' },
  { level: 8, title: 'Meadow Scan', subtitle: 'Find 4 objects (16 tiles)', gridSize: 16, targetCount: 4, rounds: 4, distractorMode: 'similar', tokenKind: 'objects', matchMode: 'exact' },
  { level: 9, title: 'Mindful Grid', subtitle: 'Find 4 shapes (16 tiles)', gridSize: 16, targetCount: 4, rounds: 4, distractorMode: 'conjunction', tokenKind: 'shapes', matchMode: 'exact' },
  { level: 10, title: 'Quiet Horizon', subtitle: 'Find 5 shapes (16 tiles)', gridSize: 16, targetCount: 5, rounds: 4, distractorMode: 'conjunction', tokenKind: 'shapes', matchMode: 'exact' },
  { level: 11, title: 'Deep Focus', subtitle: 'Find 5 shapes (20 tiles)', gridSize: 20, targetCount: 5, rounds: 4, distractorMode: 'conjunction', tokenKind: 'shapes', matchMode: 'exact' },
  { level: 12, title: 'Focus Champion', subtitle: 'Find 6 shapes (20 tiles)', gridSize: 20, targetCount: 6, rounds: 4, distractorMode: 'conjunction', tokenKind: 'shapes', matchMode: 'exact' },
];

export const PATTERN_LEVELS = [
  { level: 1, title: 'Two-Step Beat', subtitle: 'ABAB next item', patternType: 'AB_NEXT', length: 4, choices: 3, rounds: 3 },
  { level: 2, title: 'Friendly Rhythm', subtitle: 'ABAB with objects', patternType: 'AB_OBJECT_NEXT', length: 4, choices: 3, rounds: 3 },
  { level: 3, title: 'Three-Beat Song', subtitle: 'ABCABC next item', patternType: 'ABC_NEXT', length: 5, choices: 3, rounds: 3 },
  { level: 4, title: 'Double Hop', subtitle: 'AAB AAB pattern', patternType: 'AAB_NEXT', length: 5, choices: 3, rounds: 3 },
  { level: 5, title: 'Missing Piece', subtitle: 'Find missing middle item', patternType: 'AB_MISSING', length: 5, choices: 3, rounds: 3 },
  { level: 6, title: 'Colour Wave', subtitle: 'Same shape, colour cycles', patternType: 'COLOR_CYCLE', length: 5, choices: 3, rounds: 4 },
  { level: 7, title: 'Middle Mystery', subtitle: 'Missing item in ABC', patternType: 'ABC_MISSING', length: 6, choices: 4, rounds: 4 },
  { level: 8, title: 'Mirror Steps', subtitle: 'ABBA mirror pattern', patternType: 'ABBA_NEXT', length: 6, choices: 4, rounds: 4 },
  { level: 9, title: 'Twin Rhythm', subtitle: 'AABB repeating pattern', patternType: 'AABB_NEXT', length: 6, choices: 4, rounds: 4 },
  { level: 10, title: 'Dual Clue', subtitle: 'Shape + colour shift', patternType: 'DUAL_ATTRIBUTE', length: 5, choices: 4, rounds: 4 },
  { level: 11, title: 'Growing Steps', subtitle: 'Number & symbol growth', patternType: 'GROWING_COUNT', length: 4, choices: 4, rounds: 4 },
  { level: 12, title: 'Pattern Masterpiece', subtitle: 'Multi-rule missing item', patternType: 'DUAL_MISSING', length: 6, choices: 4, rounds: 4 },
];

export const LEVELS_BY_GAME = {
  memory: MEMORY_LEVELS,
  focus: FOCUS_LEVELS,
  pattern: PATTERN_LEVELS,
};
