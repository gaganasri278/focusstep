export const TASK_TEMPLATES = [
  {
    id: 'homework',
    title: 'Complete Mathematics Homework',
    timerMinutes: 10,
    steps: [
      'Put your math notebook and pencil on the table',
      'Read only the first question slowly',
      'Solve the first 2 problems at your own pace',
      'Check your answers and put your notebook away neatly',
    ],
  },
  {
    id: 'backpack',
    title: 'Pack School Backpack',
    timerMinutes: 5,
    steps: [
      'Open your backpack on a clear spot',
      'Put homework folder and books inside',
      'Check pencil case and refill water bottle',
      'Zip the bag and place it by the door',
    ],
  },
  {
    id: 'tidy_desk',
    title: 'Tidy Study Desk',
    timerMinutes: 5,
    steps: [
      'Place pencils and markers back into their cup',
      'Stack books and papers into one neat pile',
      'Throw away any scrap paper',
      'Wipe the desk clear so it feels calm and ready',
    ],
  },
  {
    id: 'reading',
    title: 'Short Reading Practice',
    timerMinutes: 8,
    steps: [
      'Choose a comfortable, quiet spot to sit',
      'Read two pages slowly at your own pace',
      'Think of one interesting thing from the story',
      'Place a bookmark inside when you finish',
    ],
  },
];

export function generateStepBreakdown(rawTaskTitle) {
  const cleaned = String(rawTaskTitle || '').trim();
  const lower = cleaned.toLowerCase();

  if (!cleaned) {
    return [];
  }

  // If the user explicitly wrote steps separated by commas, semicolons, or "then"
  const splitParts = cleaned
    .split(/,|;|\bthen\b/i)
    .map((part) => part.trim())
    .filter((part) => part.length > 2);

  if (splitParts.length >= 2) {
    return splitParts.slice(0, 6).map((part) => {
      const formatted = part[0].toUpperCase() + part.slice(1);
      return formatted;
    });
  }

  if (lower.includes('homework') || lower.includes('worksheet') || lower.includes('math') || lower.includes('study')) {
    return [
      `Gather what you need for "${cleaned}"`,
      'Do the very first small section calmly',
      'Take a 20-second stretch break and check the next part',
      'Finish the last part and put materials away neatly',
    ];
  }

  if (lower.includes('clean') || lower.includes('tidy') || lower.includes('room') || lower.includes('desk')) {
    return [
      'Pick up the 5 biggest items first',
      'Put books, toys, or clothes in their home spot',
      'Clear away any trash or wrappers',
      'Take a look around and celebrate your tidy space',
    ];
  }

  if (lower.includes('read') || lower.includes('book') || lower.includes('story')) {
    return [
      `Open your book for "${cleaned}"`,
      'Read the first short section slowly',
      'Pause and picture what happened in the story',
      'Read one more short part and place your bookmark',
    ];
  }

  if (lower.includes('pack') || lower.includes('bag') || lower.includes('school')) {
    return [
      'Set your bag open where you can see inside',
      'Pack books and folders first',
      'Add stationery and water bottle',
      'Zip it up and place it ready for tomorrow',
    ];
  }

  // Generic supportive breakdown for any custom task
  return [
    `Get your supplies ready for "${cleaned}"`,
    `Start with the easiest first step of "${cleaned}"`,
    'Keep going one small piece at a time',
    `Check that "${cleaned}" is finished and celebrate!`,
  ];
}
