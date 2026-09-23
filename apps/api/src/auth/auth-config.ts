function getOrigin(name: "BETTER_AUTH_URL" | "WEB_ORIGIN") {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required`);
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid HTTP or HTTPS origin`);
  }

  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(`${name} must be an origin without credentials, path, query, or fragment`);
  }

  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") {
    throw new Error(`${name} must use HTTPS in production`);
  }

  return url.origin;
}

export function getAuthConfig() {
  const secret = process.env.BETTER_AUTH_SECRET;

  if (!secret || secret.trim().length < 32) {
    throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters");
  }

  return {
    secret,
    baseURL: getOrigin("BETTER_AUTH_URL"),
    webOrigin: getOrigin("WEB_ORIGIN"),
  };
}
