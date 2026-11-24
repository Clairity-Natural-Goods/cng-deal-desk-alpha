export function sanitizeReturnTo(path) {
  if (!path || typeof path !== "string") return "/";
  let cleaned = path.trim().replace(/[\])>'"\s]+$/g, "");
  if (!cleaned.startsWith("/")) return "/";
  if (cleaned === "/login" || cleaned === "/register" || cleaned === "/logout") return "/";
  const validPrefixes = ["/", "/transactions", "/matrix", "/walkthrough", "/capture", "/registry", "/deals", "/intelligence", "/products", "/review", "/data", "/settings"];
  const isKnown = validPrefixes.some(p => cleaned === p || (p !== "/" && cleaned.startsWith(p + "/")));
  return isKnown ? cleaned : "/";
}

import { fetchCurrentSessionUser, getCurrentUser } from "./authContext.js";

export async function requireAuthenticatedUser() {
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
  return user;
}
