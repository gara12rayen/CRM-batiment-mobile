import Constants from "expo-constants";

/**
 * Sent with every request. « X-Client: mobile » makes the API return a refresh token at
 * login / password change (long session, renewed silently). « X-Appareil » names the phone
 * in the user's session list (HTTP headers: ASCII only, accents removed).
 */
function nomAppareil(): string | undefined {
  const brut = Constants.deviceName ?? "";
  const ascii = brut
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .trim()
    .slice(0, 100);
  return ascii || undefined;
}

const appareil = nomAppareil();

export const CLIENT_HEADERS: Record<string, string> = {
  "X-Client": "mobile",
  ...(appareil ? { "X-Appareil": appareil } : {}),
};
