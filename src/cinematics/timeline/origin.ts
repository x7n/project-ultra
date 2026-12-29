import { MathUtils } from "three";
export const duration = 288;
export const ease = (t: number, a: number, b: number) =>
  MathUtils.smoothstep(t, a, b);
export const titleOpacity = (t: number) =>
  ease(t, 23, 24) * (1 - ease(t, 27, 28));

// Absolute cut points are shared by camera, action, transitions and subtitles.
export const shots = [
  [0, "void", ""],
  [7, "birth", "From the collision came the Nameless One."],
  [14, "creation", "He opened his arms, and the universe began."],
  [21, "sleep", "With Earth turning below him, he slept."],
  [28, "wake", "Centuries later, the fires of Earth woke him."],
  [35, "war", "He walked among the ruins of a world at war."],
  [42, "tear", "A crystal fell from his body."],
  [49, "find", "A penniless young scientist found it in the rubble."],
  [57, "cure", "He built the Ultra Capsule to save his dying brother."],
  [65, "recover", "His brother breathed again."],
  [72, "found", "Together they founded Ultra Corp."],
  [79, "revenge", "The war took their home. Dr. Ultra wanted revenge."],
  [
    86,
    "force",
    "His brother refused to build a weapon. Ultra forced him into the test.",
  ],
  [95, "loss", "The field collapsed. His brother vanished."],
  [102, "weapon", "Ultra armed headquarters with the same field."],
  [110, "rift", "The weapon folded the front into headquarters."],
  [118, "endWar", "The two places locked together. The war ended there."],
  [125, "peace", "Year 15. The Nameless One saw a world at peace."],
  [132, "leave", "He left to explore the stars."],
  [140, "years", "Nearly three centuries passed. Dr. Ultra never aged."],
  [149, "city", "Year 300. Dark Rift City thrived on Ultra power."],
  [157, "ad", "“Dr. Ultra saved us. Trust him with tomorrow.”"],
  [164, "grid", "Every home depended on the grid. Ultra held the switch."],
  [171, "harvest", "Below the streets, the grid drew its power from people."],
  [178, "accident", "In Sector 6, a conduit ruptured."],
  [185, "abandon", "Ultra sealed the sector and left one worker behind."],
  [
    192,
    "mutation",
    "A mutation kept him alive. Antimatter took root in his arm.",
  ],
  [200, "return", "That same year, the Nameless One returned."],
  [
    206,
    "vision",
    "He glimpsed one possible future. A city consumed by revenge.",
  ],
  [213, "revive", "He found the worker still breathing and woke him."],
  [221, "teach", "“Shadow Dude, let the anger pass. Guide the energy.”"],
  [230, "learn", "For the first time, Shadow Dude let the charge go."],
  [
    237,
    "discovery",
    "They traced the flow to the harvesters. Ultra saw them coming.",
  ],
  [244, "inversion", "Energy Inversion turned their own power against them."],
  [
    252,
    "propaganda",
    "“Our hero Dr. Ultra has captured the enemies of the city.”",
  ],
  [259, "prison", "For years, the prison fed their energy to the grid."],
  [267, "practice", "Between extractions, Shadow Dude practiced in secret."],
  [275, "reverse", "One breath. One pulse. The current reversed."],
  [282, "awaken", "Shadow Dude opened his eyes."],
] as const;
export function shotAt(t: number) {
  let i = 0;
  while (i + 1 < shots.length && shots[i + 1][0] <= t) i++;
  const [start, id, caption] = shots[i];
  const end: number = shots[i + 1]?.[0] ?? duration;
  const u = (t - start) / (end - start);
  return {
    id,
    caption,
    start,
    end,
    u,
    fade: Math.min(
      ease(t, start, start + 0.48),
      end === duration ? 1 : 1 - ease(t, end - 0.38, end),
    ),
  };
}
