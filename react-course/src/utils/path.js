export function resolvePublicPath(path, baseUrl = import.meta.env.BASE_URL || "/") {
  const safePath = String(path || "").replace(/^\/+/, "");

  if (!safePath) {
    return baseUrl || "/";
  }

  if (!baseUrl || baseUrl === "/") {
    return `/${safePath}`;
  }

  return `${baseUrl.replace(/\/$/, "")}/${safePath}`;
}
