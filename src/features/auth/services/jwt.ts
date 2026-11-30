/** True when the JWT is expired, or expires within `margeSecondes` (unreadable = expired). */
export function isTokenExpired(token: string, margeSecondes = 0, maintenant = Date.now()): boolean {
  try {
    const payload = token.split(".")[1];
    if (!payload) return true;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const decoded = JSON.parse(atob(padded));
    return (
      typeof decoded.exp !== "number" || decoded.exp * 1000 <= maintenant + margeSecondes * 1000
    );
  } catch {
    return true;
  }
}
