function normalizeBasePath(value) {
  if (!value || value === "/") {
    return "/";
  }

  const trimmed = value.replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}/` : "/";
}

export function resolveBasePath(env = process.env) {
  if (env.VITE_BASE_PATH) {
    return normalizeBasePath(env.VITE_BASE_PATH);
  }

  if (env.GITHUB_ACTIONS === "true" && env.GITHUB_REPOSITORY) {
    const repoName = env.GITHUB_REPOSITORY.split("/")[1];
    return normalizeBasePath(repoName);
  }

  return "/";
}
