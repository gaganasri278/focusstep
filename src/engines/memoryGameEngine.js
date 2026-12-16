import { MEMORY_LEVELS } from '../constants/levels.js';
import { FRIENDLY_OBJECTS, SHAPES, SHAPE_PALETTE } from '../constants/theme.js';

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildObjectPool() {
  return FRIENDLY_OBJECTS.map((obj) => ({
    kind: 'object',
    id: `obj-${obj.id}`,
    label: obj.label,
    symbol: obj.symbol,
  }));
}

function buildNumberPool() {
  return ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => ({
    kind: 'number',
    id: `num-${num}`,
    label: `Number ${num}`,
    value: num,
  }));
}

function buildShapePool() {
  const tokens = [];
  for (let i = 0; i < SHAPES.length; i += 1) {
    const shape = SHAPES[i];
    const color = SHAPE_PALETTE[i % SHAPE_PALETTE.length];
    tokens.push({
      kind: 'shape',
      id: `shape-${shape}-${color.id}`,
      shape,
      colorId: color.id,
      fill: color.fill,
      stroke: color.stroke,
      softBg: color.softBg,
      label: `${color.name} ${shape[0].toUpperCase() + shape.slice(1)}`,
    });
  }
  // Extra color-shape combinations for higher levels
  tokens.push({
    kind: 'shape',
    id: 'shape-star-sky',
    shape: 'star',
    colorId: 'sky',
    fill: SHAPE_PALETTE[0].fill,
    stroke: SHAPE_PALETTE[0].stroke,
    softBg: SHAPE_PALETTE[0].softBg,
    label: 'Blue Star',
  });
  tokens.push({
    kind: 'shape',
    id: 'shape-circle-butter',
    shape: 'circle',
    colorId: 'butter',
    fill: SHAPE_PALETTE[3].fill,
    stroke: SHAPE_PALETTE[3].stroke,
    softBg: SHAPE_PALETTE[3].softBg,
    label: 'Yellow Circle',
  });
  tokens.push({
    kind: 'shape',
    id: 'shape-triangle-lavender',
    shape: 'triangle',
    colorId: 'lavender',
    fill: SHAPE_PALETTE[2].fill,
    stroke: SHAPE_PALETTE[2].stroke,
    softBg: SHAPE_PALETTE[2].softBg,
    label: 'Purple Triangle',
  });
  return tokens;
}

function getPoolForMode(mode) {
  if (mode === 'numbers') return buildNumberPool();
  if (mode === 'shapes') return buildShapePool();
  if (mode === 'mixed') {
    return [
      ...buildObjectPool().slice(0, 4),
      ...buildNumberPool().slice(0, 3),
      ...buildShapePool().slice(0, 4),
    ];
  }
  return buildObjectPool();
}

export function generateMemoryLevel(levelNumber) {
  const config =
    MEMORY_LEVELS.find((l) => l.level === Number(levelNumber)) || MEMORY_LEVELS[0];
  const fullPool = getPoolForMode(config.mode);

  const rounds = [];
  for (let r = 0; r < config.rounds; r += 1) {
    const shuffledPool = shuffleArray(fullPool);
    const choicePool = shuffledPool.slice(0, Math.min(config.poolSize, shuffledPool.length));
    const sequence = shuffleArray(choicePool).slice(0, config.length);

    rounds.push({
      roundNumber: r + 1,
      sequence,
      choices: shuffleArray(choicePool),
      observeMs: config.observeMs,
    });
  }

  return {
    gameId: 'memory',
    config,
    rounds,
  };
}

export function evaluateMemoryRecall(targetSequence, selectedSequence) {
  const totalCount = targetSequence.length;
  let matchedCount = 0;

  for (let i = 0; i < totalCount; i += 1) {
    if (selectedSequence[i]?.id === targetSequence[i]?.id) {
      matchedCount += 1;
    }
  }

  const isExactMatch = matchedCount === totalCount && selectedSequence.length === totalCount;
  const roundAccuracy = Math.round((matchedCount / Math.max(1, totalCount)) * 100);

  let feedbackMessage = 'Awesome remembering! Every item was in the exact right spot.';
  if (!isExactMatch && matchedCount > 0) {
    feedbackMessage = `Nice effort! You remembered ${matchedCount} of ${totalCount} in the right place.`;
  } else if (!isExactMatch) {
    feedbackMessage = 'Good try! Taking a calm look at the sequence helps your memory grow.';
  }

  return {
    isExactMatch,
    matchedCount,
    totalCount,
    roundAccuracy,
    feedbackMessage,
  };
}
