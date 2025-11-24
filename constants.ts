export const BELT_LENGTH_CM = 80;
export const INSPECTION_POINT = 50; // Percentage (middle)
export const SORT_POINT = 90; // Percentage (end)
export const SORT_DELAY_MS = 1000;

export const SAMPLE_CABBAGES = [
  {
    traits: "Vibrant green, crisp leaves, tight packing, no blemishes.",
    quality: "GOOD" as const,
  },
  {
    traits: "Bright green color, firm texture, slight morning dew.",
    quality: "GOOD" as const,
  },
  {
    traits: "Pale green, minor outer leaf damage but solid core.",
    quality: "GOOD" as const,
  },
  {
    traits: "Yellowing leaves, brown spots visible on surface.",
    quality: "BAD" as const,
  },
  {
    traits: "Wilted outer leaves, mushy texture, earthy smell.",
    quality: "BAD" as const,
  },
  {
    traits: "Large black rot spot on side, loose structure.",
    quality: "BAD" as const,
  },
];
