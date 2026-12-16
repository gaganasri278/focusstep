import { PATTERN_LEVELS } from '../constants/levels.js';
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

function makeCountToken(count, shape, color) {
  return {
    kind: 'count',
    id: `count-${count}-${shape}-${color.id}`,
    count,
    shape,
    colorId: color.id,
    fill: color.fill,
    stroke: color.stroke,
    softBg: color.softBg,
    label: `${count} ${color.name} ${shape[0].toUpperCase() + shape.slice(1)}${count > 1 ? 's' : ''}`,
  };
}

function buildUniqueChoices(correctToken, candidatePool, choiceCount) {
  const seen = new Set([correctToken.id]);
  const distractors = [];
  for (const item of shuffleArray(candidatePool)) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      distractors.push(item);
      if (distractors.length >= choiceCount - 1) break;
    }
  }
  return shuffleArray([correctToken, ...distractors]);
}

function createRoundForType(patternType, roundIdx, levelNumber, choiceCount) {
  const sA = SHAPES[(roundIdx + levelNumber) % SHAPES.length];
  const sB = SHAPES[(roundIdx + levelNumber + 1) % SHAPES.length];
  const sC = SHAPES[(roundIdx + levelNumber + 2) % SHAPES.length];

  const cA = SHAPE_PALETTE[(roundIdx + levelNumber) % SHAPE_PALETTE.length];
  const cB = SHAPE_PALETTE[(roundIdx + levelNumber + 1) % SHAPE_PALETTE.length];
  const cC = SHAPE_PALETTE[(roundIdx + levelNumber + 2) % SHAPE_PALETTE.length];

  const A = makeShapeToken(sA, cA);
  const B = makeShapeToken(sB, cB);
  const C = makeShapeToken(sC, cC);
  const D = makeShapeToken(SHAPES[(roundIdx + 3) % SHAPES.length], SHAPE_PALETTE[(roundIdx + 3) % SHAPE_PALETTE.length]);

  const shapePool = [A, B, C, D, makeShapeToken(sA, cB), makeShapeToken(sB, cA)];

  if (patternType === 'AB_NEXT') {
    return {
      sequence: [A, B, A, B, null],
      missingIndex: 4,
      answer: A,
      choices: buildUniqueChoices(A, shapePool, choiceCount),
      hintText: `Notice the two-step beat: ${A.label}, then ${B.label}, repeating.`,
    };
  }

  if (patternType === 'AB_OBJECT_NEXT') {
    const o1 = makeObjectToken(FRIENDLY_OBJECTS[(roundIdx * 2) % FRIENDLY_OBJECTS.length]);
    const o2 = makeObjectToken(FRIENDLY_OBJECTS[(roundIdx * 2 + 1) % FRIENDLY_OBJECTS.length]);
    const o3 = makeObjectToken(FRIENDLY_OBJECTS[(roundIdx * 2 + 2) % FRIENDLY_OBJECTS.length]);
    const o4 = makeObjectToken(FRIENDLY_OBJECTS[(roundIdx * 2 + 3) % FRIENDLY_OBJECTS.length]);
    return {
      sequence: [o1, o2, o1, o2, null],
      missingIndex: 4,
      answer: o1,
      choices: buildUniqueChoices(o1, [o2, o3, o4], choiceCount),
      hintText: `Say the rhythm softly: ${o1.label}, ${o2.label}, ${o1.label}, ${o2.label}...`,
    };
  }

  if (patternType === 'ABC_NEXT') {
    return {
      sequence: [A, B, C, A, B, null],
      missingIndex: 5,
      answer: C,
      choices: buildUniqueChoices(C, shapePool, choiceCount),
      hintText: `Three items repeat in order: ${A.label}, ${B.label}, ${C.label}.`,
    };
  }

  if (patternType === 'AAB_NEXT') {
    return {
      sequence: [A, A, B, A, A, null],
      missingIndex: 5,
      answer: B,
      choices: buildUniqueChoices(B, shapePool, choiceCount),
      hintText: `Look at the group of three: two ${A.label}s followed by one ${B.label}.`,
    };
  }

  if (patternType === 'AB_MISSING') {
    return {
      sequence: [A, B, null, B, A],
      missingIndex: 2,
      answer: A,
      choices: buildUniqueChoices(A, shapePool, choiceCount),
      hintText: `The pattern alternates back and forth between ${A.label} and ${B.label}.`,
    };
  }

  if (patternType === 'COLOR_CYCLE') {
    const t1 = makeShapeToken(sA, cA);
    const t2 = makeShapeToken(sA, cB);
    const t3 = makeShapeToken(sA, cC);
    const extra = makeShapeToken(sB, cC);
    return {
      sequence: [t1, t2, t3, t1, t2, null],
      missingIndex: 5,
      answer: t3,
      choices: buildUniqueChoices(t3, [t1, t2, extra], choiceCount),
      hintText: `The shape stays ${sA}, while the colour cycles ${cA.name} -> ${cB.name} -> ${cC.name}.`,
    };
  }

  if (patternType === 'ABC_MISSING') {
    return {
      sequence: [A, B, C, A, null, C],
      missingIndex: 4,
      answer: B,
      choices: buildUniqueChoices(B, shapePool, choiceCount),
      hintText: `Compare the first group (${A.label}, ${B.label}, ${C.label}) with the second group.`,
    };
  }

  if (patternType === 'ABBA_NEXT') {
    return {
      sequence: [A, B, B, A, A, B, B, null],
      missingIndex: 7,
      answer: A,
      choices: buildUniqueChoices(A, shapePool, choiceCount),
      hintText: `Each four-item mirror block goes: ${A.label}, ${B.label}, ${B.label}, ${A.label}.`,
    };
  }

  if (patternType === 'AABB_NEXT') {
    return {
      sequence: [A, A, B, B, A, A, null],
      missingIndex: 6,
      answer: B,
      choices: buildUniqueChoices(B, shapePool, choiceCount),
      hintText: `Each item appears in pairs: two ${A.label}s, then two ${B.label}s.`,
    };
  }

  if (patternType === 'DUAL_ATTRIBUTE') {
    const seq = [
      makeShapeToken(sA, cA),
      makeShapeToken(sB, cB),
      makeShapeToken(sA, cC),
      makeShapeToken(sB, cA),
      makeShapeToken(sA, cB),
    ];
    const answer = makeShapeToken(sB, cC);
    const pool = [
      makeShapeToken(sA, cC),
      makeShapeToken(sB, cA),
      makeShapeToken(sB, cB),
      makeShapeToken(sC, cC),
    ];
    return {
      sequence: [...seq, null],
      missingIndex: 5,
      answer,
      choices: buildUniqueChoices(answer, pool, choiceCount),
      hintText: `Two clues at once! Shape alternates (${sA}, ${sB}) and colour cycles (${cA.name}, ${cB.name}, ${cC.name}).`,
    };
  }

  if (patternType === 'GROWING_COUNT') {
    const g1 = makeCountToken(1, sA, cA);
    const g2 = makeCountToken(2, sA, cA);
    const g3 = makeCountToken(3, sA, cA);
    const g4 = makeCountToken(4, sA, cA);
    const g5 = makeCountToken(5, sA, cA);
    const gOther = makeCountToken(4, sB, cB);
    return {
      sequence: [g1, g2, g3, null],
      missingIndex: 3,
      answer: g4,
      choices: buildUniqueChoices(g4, [g2, g5, gOther], choiceCount),
      hintText: `Count how many shapes are in each box: 1, 2, 3... how many come next?`,
    };
  }

  // DUAL_MISSING (Level 12)
  const d1 = makeShapeToken(sA, cA);
  const d2 = makeShapeToken(sB, cB);
  const d3 = makeShapeToken(sC, cC);
  const dualPool = [
    d1,
    d3,
    makeShapeToken(sB, cA),
    makeShapeToken(sA, cB),
    makeShapeToken(sC, cB),
  ];
  return {
    sequence: [d1, d2, d3, d1, null, d3],
    missingIndex: 4,
    answer: d2,
    choices: buildUniqueChoices(d2, dualPool, choiceCount),
    hintText: `Match both shape and colour from the second position: ${d2.label}.`,
  };
}

export function generatePatternLevel(levelNumber) {
  const config =
    PATTERN_LEVELS.find((l) => l.level === Number(levelNumber)) || PATTERN_LEVELS[0];

  const rounds = [];
  for (let r = 0; r < config.rounds; r += 1) {
    const roundData = createRoundForType(
      config.patternType,
      r,
      config.level,
      config.choices
    );
    rounds.push({
      roundNumber: r + 1,
      ...roundData,
    });
  }

  return {
    gameId: 'pattern',
    config,
    rounds: rounds.map((round) => ({
      ...round,
      puzzleKind:
        round.missingIndex === round.sequence.length - 1 ? 'next' : 'missing',
      instruction:
        round.missingIndex === round.sequence.length - 1
          ? 'Look at the sequence from left to right and choose which piece comes next.'
          : 'Look closely at the sequence and choose which piece fills the missing middle spot.',
    })),
  };
}

export function evaluatePatternChoice(selectedToken, round) {
  const isMatch = selectedToken?.id === round.answer.id;
  if (isMatch) {
    return {
      isMatch: true,
      feedbackMessage: `Spot on! ${round.answer.label} completes the pattern.`,
      explanation: round.hintText,
    };
  }
  return {
    isMatch: false,
    feedbackMessage: `Good try! Let's look at the pattern clue together.`,
    explanation: round.hintText,
  };
}
