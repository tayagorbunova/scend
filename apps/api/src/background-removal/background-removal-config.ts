export function getBackgroundRemovalConfig() {
  const apiKey = process.env.PHOTOROOM_API_KEY;

  if (!apiKey) {
    throw new Error("PHOTOROOM_API_KEY is required");
  }

  return { apiKey };
}
