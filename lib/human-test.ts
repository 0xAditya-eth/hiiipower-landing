/**
 * "Prove you're human": a reverse CAPTCHA. Ten small challenges that only
 * make sense if you've lived a human life. Scoring is a joke with rules: a
 * robotic answer (too tidy, too calm, too fast, skipped feeling) costs points.
 * Nothing the player types leaves the browser.
 */

export type TileRound = {
  kind: "tiles";
  id: string;
  prompt: string;
  hint?: string;
  tiles: string[];
  /** Fewer picks than this reads as robotic. */
  minPicks: number;
};

export type ChoiceRound = {
  kind: "choice";
  id: string;
  prompt: string;
  hint?: string;
  options: string[];
  /** Index of the answer a bot would give. */
  botIndex: number;
};

export type SliderRound = {
  kind: "slider";
  id: string;
  prompt: string;
  left: string;
  right: string;
  /** Values at or below this (0-100) read as robotic. */
  humanFrom: number;
};

export type TextRound = {
  kind: "text";
  id: string;
  prompt: string;
  hint?: string;
  placeholder: string;
  /** Answers that are too polite to be human, lower case. */
  botAnswers: string[];
};

export type Round = TileRound | ChoiceRound | SliderRound | TextRound;

export const ROUNDS: Round[] = [
  {
    kind: "tiles",
    id: "lies",
    prompt: "Select all squares that contain a lie.",
    hint: "Tap every one that applies. Be honest.",
    tiles: [
      "On my way",
      "I'm fine",
      "I read the terms",
      "5 more minutes",
      "No worries!",
      "I'll start Monday",
      "Just one episode",
      "Sounds good",
      "I'm not mad",
    ],
    minPicks: 4,
  },
  {
    kind: "slider",
    id: "sunday",
    prompt: "Drag the slider to how Sunday at 6 PM feels.",
    left: "Friday 6 PM",
    right: "Monday 9 AM",
    humanFrom: 55,
  },
  {
    kind: "choice",
    id: "battery",
    prompt: "Your phone is at 1%. What do you do?",
    options: [
      "Close every app, like that helps",
      "Turn brightness down to darkness",
      "Text everyone \"phone dying\"",
      "Calmly find a charger",
    ],
    botIndex: 3,
  },
  {
    kind: "text",
    id: "toe",
    prompt: "You stub your toe on the bed. Type the word you say.",
    hint: "Nobody sees this. It never leaves your phone.",
    placeholder: "Type it",
    botAnswers: ["ouch", "ow", "oops", "oh no", "pain"],
  },
  {
    kind: "choice",
    id: "k",
    prompt: "Someone in the group chat replies \"k.\" What happens next?",
    options: [
      "Nothing. It's just a letter",
      "I reread my message 11 times",
      "I screenshot it to another group chat",
      "I reply \"k.\" back, colder",
    ],
    botIndex: 0,
  },
  {
    kind: "tiles",
    id: "today",
    prompt: "Select every square you did this week.",
    tiles: [
      "Opened the fridge with no plan",
      "Said \"you too\" when the waiter said enjoy",
      "Felt my phone buzz. It didn't",
      "Put the phone down, picked it up again",
      "Walked into a room, forgot why",
      "Waved back at someone waving behind me",
      "Practised an argument in the shower",
      "Laughed at my own joke before the end",
      "Pretended to text to avoid someone",
    ],
    minPicks: 2,
  },
  {
    kind: "choice",
    id: "cake",
    prompt: "There's one slice of cake left at the party. You:",
    options: [
      "Take it. Life is short",
      "Cut it in half, then half again, then half again",
      "Say \"no, you have it\" and stare at it",
      "Leave it. Calorie intake is optimal",
    ],
    botIndex: 3,
  },
  {
    kind: "choice",
    id: "voice",
    prompt: "A friend sends you a 4-minute voice note. You:",
    options: [
      "Listen at 2x and still skip the middle",
      "Wait until you're \"in the right headspace\"",
      "Reply with a 6-minute voice note",
      "Listen once, start to finish, at normal speed",
    ],
    botIndex: 3,
  },
  {
    kind: "choice",
    id: "alarm",
    prompt: "Your alarm goes off on a Monday. You:",
    options: [
      "Snooze. Snooze. Snooze.",
      "Lie there and negotiate with the ceiling",
      "Check your phone for 40 minutes in bed",
      "Get up at once, fully rested",
    ],
    botIndex: 3,
  },
  {
    kind: "text",
    id: "smell",
    prompt: "Last one. Describe a smell from your childhood in three words.",
    hint: "Again, only you see this.",
    placeholder: "Three words",
    botAnswers: [],
  },
];

export type RoundAnswer = {
  /** Tile indexes, option index, slider value or typed text. */
  value: number[] | number | string;
  /** Milliseconds from the round appearing to the answer. */
  ms: number;
};

export type HumanLabel = {
  name: string;
  line: string;
};

export type HumanResult = {
  pct: number;
  label: HumanLabel;
  /** Short notes on what gave you away, for the result screen. */
  tells: string[];
};

const FAST_MS = 900;

export function scoreRound(round: Round, a: RoundAnswer): { penalty: number; tell?: string } {
  switch (round.kind) {
    case "tiles": {
      const picks = Array.isArray(a.value) ? a.value.length : 0;
      if (picks === 0) return { penalty: 9, tell: `You picked nothing on "${round.prompt}" Suspicious.` };
      if (picks < round.minPicks)
        return { penalty: 4, tell: round.id === "lies" ? "You claim you've never said \"on my way\" from bed." : undefined };
      // Every square you leave unticked is a small claim of perfection.
      return { penalty: Math.min(3, Math.floor((round.tiles.length - picks) / 2)) };
    }
    case "slider": {
      const v = typeof a.value === "number" ? a.value : 0;
      if (v === 50) return { penalty: 6, tell: "You left Sunday at 6 PM exactly in the middle. No feelings detected." };
      if (v <= round.humanFrom) return { penalty: 4, tell: "Sunday 6 PM feels fine to you. Our sensors disagree." };
      return { penalty: Math.floor((100 - v) / 15) };
    }
    case "choice": {
      if (a.value === round.botIndex) {
        const tells: Record<string, string> = {
          battery: "You calmly found a charger at 1%. That's not a person, that's a manual.",
          k: "\"k.\" did nothing to you. Fascinating.",
          voice: "You listened to a whole voice note at normal speed. No human has ever done this.",
          alarm: "You got up at once, fully rested. On a Monday.",
          cake: "You optimised your calorie intake at a party.",
        };
        return { penalty: 7, tell: tells[round.id] };
      }
      return { penalty: 0 };
    }
    case "text": {
      const t = typeof a.value === "string" ? a.value.trim().toLowerCase() : "";
      if (!t) return { penalty: 8, tell: "You left a feeling blank." };
      if (round.botAnswers.includes(t.replace(/[.!]+$/, "")))
        return { penalty: 5, tell: `You said "${t.replace(/[.!]+$/, "")}" after stubbing your toe. Nobody believes you.` };
      return { penalty: 0 };
    }
  }
}

export const LABELS: Array<{ min: number; label: HumanLabel }> = [
  { min: 95, label: { name: "Certified Human", line: "Messy, late, alive. You'd fail a robot's test." } },
  { min: 85, label: { name: "Mostly Human", line: "A little firmware showing around the edges." } },
  { min: 70, label: { name: "Suspiciously Efficient", line: "You answer like a LinkedIn post. Please describe a feeling." } },
  { min: 50, label: { name: "Uncanny Valley", line: "Close. Your smile has slightly too many teeth." } },
  { min: 0, label: { name: "Probably a Bot", line: "Beep. We'd love to meet your owner." } },
];

export function labelFor(pct: number): HumanLabel {
  return (LABELS.find((l) => pct >= l.min) ?? LABELS[LABELS.length - 1]).label;
}

export function computeHuman(answers: RoundAnswer[]): HumanResult {
  let penalty = 0;
  const tells: string[] = [];
  ROUNDS.forEach((round, i) => {
    const a = answers[i];
    if (!a) {
      penalty += 8;
      return;
    }
    const r = scoreRound(round, a);
    penalty += r.penalty;
    if (r.tell) tells.push(r.tell);
  });
  const fast = answers.filter((a) => a && a.ms < FAST_MS).length;
  // Quick but not robotic answers cost a point each: humans dither.
  penalty += answers.filter((a) => a && a.ms >= FAST_MS && a.ms < 2500).length;
  if (fast >= 3) {
    penalty += fast * 3;
    tells.push(`You answered ${fast} questions in under a second. Humans hesitate.`);
  }
  // Nobody is fully human. We checked.
  const pct = Math.max(1, Math.min(99, 99 - penalty));
  return { pct, label: labelFor(pct), tells: tells.slice(0, 3) };
}

export const MAX_SHARE_PCT = 99;

export function sharePath(pct: number): string {
  return `/human-test/s/${Math.max(0, Math.min(MAX_SHARE_PCT, Math.round(pct)))}`;
}

export function shareTitle(pct: number): string {
  return `I'm ${pct}% human. Prove you are.`;
}

export function shareText(r: HumanResult): string {
  return `I took the reverse CAPTCHA. I'm ${r.pct}% human: ${r.label.name}.\n\nProve you are:`;
}

export const HUMAN_SOURCES = [
  {
    label:
      "Bots made up 51% of all web traffic in 2024, more than people for the first time. Imperva 2025 Bad Bot Report (Thales press release)",
    href: "https://cpl.thalesgroup.com/about-us/newsroom/2025-imperva-bad-bot-report-ai-internet-traffic",
  },
];
