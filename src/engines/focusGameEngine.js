import { FOCUS_LEVELS } from '../constants/levels.js';
import { FRIENDLY_OBJECTS, SHAPES, SHAPE_PALETTE } from '../constants/theme.js';

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function makeShapeToken(shape, color) {
  return {
    kind: 'shape',
    id: `shape-${shape}-${color.id}`,
    shape,
    colorId: color.id,
    colorName: color.name,
    fill: color.fill,
    stroke: color.stroke,
    softBg: color.softBg,
    label: `${color.name} ${shape[0].toUpperCase() + shape.slice(1)}`,
  };
}

function makeObjectToken(obj) {
  return {
    kind: 'object',
    id: `obj-${obj.id}`,
    label: obj.label,
    symbol: obj.symbol,
  };
}

function pickDistractors(target, config) {
  if (config.tokenKind === 'objects') {
    const others = FRIENDLY_OBJECTS.filter((o) => `obj-${o.id}` !== target.id).map(
      makeObjectToken
    );
    return shuffleArray(others);
  }

  const allShapes = [];
  for (const s of SHAPES) {
    for (const c of SHAPE_PALETTE) {
      if (config.matchMode === 'shape' && s === target.shape) continue;
      if (config.matchMode === 'color' && c.id === target.colorId) continue;
      if (`shape-${s}-${c.id}` === target.id) continue;
      allShapes.push(makeShapeToken(s, c));
    }
  }

  if (config.distractorMode === 'sameColor') {
    const sameColor = allShapes.filter((t) => t.colorId === target.colorId);
    const others = allShapes.filter((t) => t.colorId !== target.colorId);
    return [...shuffleArray(sameColor), ...shuffleArray(others)];
  }

  if (config.distractorMode === 'sameShape') {
    const sameShape = allShapes.filter((t) => t.shape === target.shape);
    const others = allShapes.filter((t) => t.shape !== target.shape);
    return [...shuffleArray(sameShape), ...shuffleArray(others)];
  }

  if (config.distractorMode === 'conjunction') {
    const close = allShapes.filter(
      (t) => t.colorId === target.colorId || t.shape === target.shape
    );
    const distant = allShapes.filter(
      (t) => t.colorId !== target.colorId && t.shape !== target.shape
    );
    return [...shuffleArray(close), ...shuffleArray(distant)];
  }

  return shuffleArray(
    allShapes.filter((t) => t.colorId !== target.colorId && t.shape !== target.shape)
  );
}

function buildInstructionText(targetToken, config) {
  if (config.matchMode === 'shape') {
    const plural = `${targetToken.shape[0].toUpperCase() + targetToken.shape.slice(1)}s`;
    return `Find all the ${plural}`;
  }
  if (config.matchMode === 'color') {
    return `Find all the ${targetToken.colorName} shapes`;
  }
  return `Find every ${targetToken.label}`;
}

export function generateFocusLevel(levelNumber) {
  const config =
    FOCUS_LEVELS.find((l) => l.level === Number(levelNumber)) || FOCUS_LEVELS[0];

  const rounds = [];
  for (let r = 0; r < config.rounds; r += 1) {
    let targetToken;
    if (config.tokenKind === 'objects') {
      const obj = FRIENDLY_OBJECTS[(r + levelNumber) % FRIENDLY_OBJECTS.length];
      targetToken = makeObjectToken(obj);
    } else {
      const shape = SHAPES[(r + levelNumber) % SHAPES.length];
      const color = SHAPE_PALETTE[(r * 2 + levelNumber) % SHAPE_PALETTE.length];
      targetToken = makeShapeToken(shape, color);
    }

    const distractorPool = pickDistractors(targetToken, config);
    const tiles = [];

    for (let i = 0; i < config.targetCount; i += 1) {
      let tileToken = targetToken;
      if (config.matchMode === 'shape') {
        const variedColor = SHAPE_PALETTE[(i + r + levelNumber) % SHAPE_PALETTE.length];
        tileToken = makeShapeToken(targetToken.shape, variedColor);
      } else if (config.matchMode === 'color') {
        const variedShape = SHAPES[(i + r + levelNumber) % SHAPES.length];
        const colorObj = SHAPE_PALETTE.find((c) => c.id === targetToken.colorId) || SHAPE_PALETTE[0];
        tileToken = makeShapeToken(variedShape, colorObj);
      }

      tiles.push({
        tileId: `r${r}-t-${i}`,
        token: tileToken,
        isTarget: true,
      });
    }

    const neededDistractors = config.gridSize - config.targetCount;
    for (let j = 0; j < neededDistractors; j += 1) {
      const distractor = distractorPool[j % distractorPool.length];
      tiles.push({
        tileId: `r${r}-d-${j}`,
        token: distractor,
        isTarget: false,
      });
    }

    rounds.push({
      roundNumber: r + 1,
      targetToken,
      instruction: buildInstructionText(targetToken, config),
      matchMode: config.matchMode || 'exact',
      targetCount: config.targetCount,
      gridSize: config.gridSize,
      tiles: shuffleArray(tiles),
    });
  }

  return {
    gameId: 'focus',
    config,
    rounds,
  };
}

export function evaluateFocusTap(tile, targetToken, instruction = null) {
  if (tile.isTarget) {
    return {
      isMatch: true,
      feedbackMessage: `Great eye! You spotted a ${tile.token.label}.`,
    };
  }
  return {
    isMatch: false,
    feedbackMessage: `Almost! That was a ${tile.token.label}. Look calmly: ${
      instruction || `Find every ${targetToken.label}`
    }.`,
  };
}
