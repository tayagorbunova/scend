export const OCCASIONS = [
  "at-home",
  "casual",
  "work",
  "date",
  "night-out",
  "special-occasion",
  "travel",
  "sport",
] as const;

export const MOODS = [
  "happy",
  "calm",
  "pensive",
  "sad",
  "energetic",
  "tired",
  "confident",
  "romantic",
] as const;

export const WEATHER = ["sunny", "cloudy", "rainy", "snowy", "windy", "foggy", "humid"] as const;

export const TEMPERATURES = ["freezing", "cold", "cool", "mild", "warm", "hot"] as const;

export const TIMES_OF_DAY = ["morning", "afternoon", "evening", "night"] as const;

export const WEAR_NOTE_MAX_LENGTH = 5000;

export const WEAR_STAMPS_MAX = 20;

export const WEARS_PAGE_SIZE = 30;

export type Occasion = (typeof OCCASIONS)[number];

export type Mood = (typeof MOODS)[number];

export type Weather = (typeof WEATHER)[number];

export type Temperature = (typeof TEMPERATURES)[number];

export type TimeOfDay = (typeof TIMES_OF_DAY)[number];
