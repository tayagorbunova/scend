export const OCCASIONS = ["at home", "casual", "work", "date", "night out", "special occasion", "travel", "sport"] as const;
export const MOODS = ["happy", "calm", "pensive", "sad", "energetic", "tired", "confident", "romantic"] as const;
export const WEATHER = ["sunny", "cloudy", "rainy", "snowy", "windy", "foggy", "humid"] as const;
export const TEMPERATURES = ["freezing", "cold", "cool", "mild", "warm", "hot"] as const;
export const TIMES_OF_DAY = ["morning", "afternoon", "evening", "night"] as const;

export type Occasion = (typeof OCCASIONS)[number];
export type Mood = (typeof MOODS)[number];
export type Weather = (typeof WEATHER)[number];
export type Temperature = (typeof TEMPERATURES)[number];
export type TimeOfDay = (typeof TIMES_OF_DAY)[number];

export const EMOJI: Record<string, string> = {
  "at home": "🏠",
  casual: "👟",
  work: "💼",
  date: "🌹",
  "night out": "🪩",
  "special occasion": "🎀",
  travel: "✈️",
  sport: "🏃‍♀️",
  happy: "😊",
  calm: "🌿",
  pensive: "💭",
  sad: "🌧",
  energetic: "⚡️",
  tired: "😴",
  confident: "💅",
  romantic: "💗",
  sunny: "☀️",
  cloudy: "☁️",
  rainy: "🌧️",
  snowy: "❄️",
  windy: "🌬️",
  foggy: "🌫️",
  humid: "💧",
  freezing: "🥶",
  cold: "🧣",
  cool: "🍃",
  mild: "🌤️",
  warm: "🌞",
  hot: "🔥",
  morning: "🌅",
  afternoon: "🕑",
  evening: "🌆",
  night: "🌙",
};

export function capitalise(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
