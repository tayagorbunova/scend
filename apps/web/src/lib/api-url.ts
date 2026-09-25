const apiURL = process.env.NEXT_PUBLIC_API_URL;

if (!apiURL) {
  throw new Error("NEXT_PUBLIC_API_URL is required. See apps/web/.env.example.");
}

export const API_URL = apiURL;
