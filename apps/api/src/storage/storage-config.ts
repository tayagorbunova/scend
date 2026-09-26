function getRequiredValue(name: "R2_BUCKET" | "R2_ACCESS_KEY_ID" | "R2_SECRET_ACCESS_KEY") {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
}

function getEndpoint() {
  const value = process.env.R2_ENDPOINT;

  if (!value) {
    throw new Error("R2_ENDPOINT is required");
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error("R2_ENDPOINT must be a valid HTTPS URL");
  }

  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "R2_ENDPOINT must be an HTTPS origin without credentials, path, query, or fragment",
    );
  }

  return url.origin;
}

export function getStorageConfig() {
  return {
    endpoint: getEndpoint(),
    bucket: getRequiredValue("R2_BUCKET"),
    accessKeyId: getRequiredValue("R2_ACCESS_KEY_ID"),
    secretAccessKey: getRequiredValue("R2_SECRET_ACCESS_KEY"),
  };
}
