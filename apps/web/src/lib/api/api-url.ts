function parseApiUrl(value: string | undefined) {
  if (!value) {
    throw new Error("NEXT_PUBLIC_API_URL is required. See apps/web/.env.example.");
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error(`NEXT_PUBLIC_API_URL must be a URL, not "${value}".`);
  }

  if (!["http:", "https:"].includes(url.protocol) || url.href !== `${url.origin}/`) {
    throw new Error(
      `NEXT_PUBLIC_API_URL must be an origin like http://localhost:3001, not "${value}".`,
    );
  }

  return url.origin;
}

export const API_URL = parseApiUrl(process.env.NEXT_PUBLIC_API_URL);
