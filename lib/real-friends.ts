/**
 * "How many of the people you follow do you actually know?"
 *
 * Every number here comes from Robin Dunbar's published work on the size of
 * human social networks (see REAL_FRIENDS_SOURCES). Nothing about the user is
 * stored or looked up: the only input is the number they type.
 */

/** Dunbar's number: stable, meaningful relationships one brain can keep up. */
export const DUNBAR = 150;

export const MAX_FOLLOWING = 100_000;

export type Layer = { size: number; name: string; note: string };

/** Dunbar's layers, each roughly three times the one inside it. */
export const LAYERS: Layer[] = [
  { size: 5, name: "Closest", note: "the people you'd call at 3 AM" },
  { size: 15, name: "Best friends", note: "you talk most weeks" },
  { size: 50, name: "Good friends", note: "you catch up every month or so" },
  { size: 150, name: "Friends", note: "a real, two-way relationship" },
  { size: 500, name: "Acquaintances", note: "you'd say hi, maybe" },
  { size: 1500, name: "Names to faces", note: "you know them, they may not know you" },
];

export const PLATFORMS = ["Instagram", "X", "TikTok", "LinkedIn"] as const;
export type Platform = (typeof PLATFORMS)[number];

export type FriendType = {
  key: "elder" | "host" | "festival" | "stadium";
  name: string;
  line: string;
};

export const TYPES: Record<FriendType["key"], FriendType> = {
  elder: {
    key: "elder",
    name: "Village Elder",
    line: "Your brain could hold everyone you follow. Rare. Slightly suspicious. Probably a good sign.",
  },
  host: {
    key: "host",
    name: "Party Host",
    line: "You know most of the room. The rest are friends of friends you nodded at once.",
  },
  festival: {
    key: "festival",
    name: "Festival Crowd",
    line: "Hundreds of faces, a few you'd hug. You'd struggle to name what most of them did this week.",
  },
  stadium: {
    key: "stadium",
    name: "Stadium",
    line: "You follow more people than your brain can put names to. They're cheering. You can't see a single face.",
  },
};

export type RealFriendsResult = {
  following: number;
  /** Share of the people you follow beyond 150, 0 to 100, rounded. */
  strangerPct: number;
  strangers: number;
  /** Highest Dunbar layer the count fits inside, or null past the last one. */
  layer: Layer | null;
  type: FriendType;
};

export function clampFollowing(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(Math.max(Math.round(n), 0), MAX_FOLLOWING);
}

export function strangerPctFor(following: number): number {
  if (following <= DUNBAR) return 0;
  return Math.min(99, Math.round(((following - DUNBAR) / following) * 100));
}

export function computeRealFriends(rawFollowing: number): RealFriendsResult {
  const following = clampFollowing(rawFollowing);
  const strangerPct = strangerPctFor(following);
  const layer = LAYERS.find((l) => following <= l.size) ?? null;
  const type =
    following <= DUNBAR
      ? TYPES.elder
      : following <= 500
        ? TYPES.host
        : following <= 1500
          ? TYPES.festival
          : TYPES.stadium;
  return {
    following,
    strangerPct,
    strangers: Math.max(0, following - DUNBAR),
    layer,
    type,
  };
}

export function fmtNum(n: number): string {
  return n.toLocaleString("en-US");
}

/** Headline line for the reveal and the share text. */
export function headline(r: RealFriendsResult): string {
  if (r.strangerPct === 0) return "Your whole feed fits in your head.";
  return `${r.strangerPct}% of your feed is people your brain can't hold.`;
}

export function shareText(r: RealFriendsResult): string {
  if (r.strangerPct === 0)
    return `My brain can keep up with 150 people. I follow ${fmtNum(r.following)}. My whole feed fits. I'm a ${r.type.name}.\n\nHow many of yours do you actually know?`;
  return `${r.strangerPct}% of my feed is strangers. My brain can keep up with 150 people and I follow ${fmtNum(r.following)}. I'm a ${r.type.name}.\n\nWhat's yours?`;
}

export function sharePath(r: RealFriendsResult): string {
  return `/real-friends/s/${r.strangerPct}`;
}

/** Dots to draw: one per account up to `cap`, then each dot stands for more. */
export function dotPlan(following: number, cap: number) {
  if (following <= 0) return { total: 0, bright: 0, perDot: 1 };
  if (following <= cap) {
    return { total: following, bright: Math.min(following, DUNBAR), perDot: 1 };
  }
  const perDot = following / cap;
  return {
    total: cap,
    bright: Math.max(1, Math.round(DUNBAR / perDot)),
    perDot,
  };
}

export const REAL_FRIENDS_SOURCES = [
  {
    label:
      "Dunbar (1992), Neocortex size as a constraint on group size in primates. Journal of Human Evolution",
    href: "https://doi.org/10.1016/0047-2484(92)90081-J",
  },
  {
    label:
      "Zhou, Sornette, Hill & Dunbar (2005), Discrete hierarchical organization of social group sizes. Proceedings of the Royal Society B",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC1634986/",
  },
  {
    label:
      "Dunbar (2016), Do online social media cut through the constraints that limit the size of offline social networks? Royal Society Open Science",
    href: "https://doi.org/10.1098/rsos.150292",
  },
  {
    label:
      "Dunbar (2020), Structure and function in human and primate social networks. Proceedings of the Royal Society A (the 500 and 1,500 layers)",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7482201/",
  },
  {
    label: "Dunbar, How many friends can you really have? IEEE Spectrum (putting names to about 1,500 faces)",
    href: "https://spectrum.ieee.org/amp/how-many-friends-can-you-really-have-2650254927",
  },
] as const;
