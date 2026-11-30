export function isAdminOnlyPath(path) {
  if (!path || typeof path !== "string") return false;
  const normalized = path.trim().replace(/\/+$/, "") || "/";
  return normalized === "/settings" || normalized.startsWith("/settings/");
}

export function sanitizeReturnTo(path, user = null) {
  if (!path || typeof path !== "string") return "/";
  let cleaned = path.trim().replace(/[\])>'"\s]+$/g, "");
  if (!cleaned.startsWith("/")) return "/";
  if (cleaned === "/login" || cleaned === "/register" || cleaned === "/logout") return "/";
  const validPrefixes = ["/", "/transactions", "/matrix", "/walkthrough", "/capture", "/registry", "/deals", "/intelligence", "/products", "/review", "/data", "/storage", "/settings"];
  const isKnown = validPrefixes.some(p => cleaned === p || (p !== "/" && cleaned.startsWith(p + "/")));
  if (!isKnown) return "/";
  if (user && user.role !== "admin" && isAdminOnlyPath(cleaned)) return "/";
  return cleaned;
}

export function enforceAdminRoute(user, pathname = window.location.pathname) {
  if (user && user.role !== "admin" && isAdminOnlyPath(pathname)) {
    window.location.replace("/");
    return false;
  }
  return true;
}

export async function requireAuthenticatedUser() {
  const { fetchCurrentSessionUser, getCurrentUser } = await import("./authContext.js");
  let user = getCurrentUser();
  if (!user) {
    user = await fetchCurrentSessionUser();
  }
  if (!user) {
    if (window.location.pathname !== "/login" && window.location.pathname !== "/register") {
      const cleanPath = sanitizeReturnTo(window.location.pathname);
      if (cleanPath !== "/") { sessionStorage.setItem("cng_return_to", cleanPath); } else { sessionStorage.removeItem("cng_return_to"); }
      window.location.replace("/login");
    }
    return null;
  }
  if (!enforceAdminRoute(user)) {
    return null;
  }
  return user;
}
