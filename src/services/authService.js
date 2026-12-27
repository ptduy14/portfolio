// Owner sign-in: GitHub through Supabase Auth (PKCE), kept in sessionStorage so closing the tab ends it.
const AUTH_URL = "https://jsxqulmlicvqsugsarxo.supabase.co/auth/v1";
const PUBLISHABLE_KEY = "sb_publishable_S_OnDIGSbmM1qOPekP4sYQ_Hybqq4JY"; // made to be public; data stays behind the Worker
const SESSION_KEY = "portfolio-os-session";
const VERIFIER_KEY = "portfolio-os-login";
const REFRESH_BEFORE_S = 60;

export class AuthError extends Error {
  // kind: signed_out | network
  constructor(kind) {
    super(kind);
    this.kind = kind;
  }
}

const readSession = () => {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
};
const clearSession = () => sessionStorage.removeItem(SESSION_KEY);
export const hasSession = () => Boolean(readSession());

const base64Url = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

async function requestSession(grantType, body) {
  let res;
  try {
    res = await fetch(`${AUTH_URL}/token?grant_type=${grantType}`, {
      method: "POST",
      headers: { apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new AuthError("network");
  }
  if (res.status >= 500 || res.status === 429) throw new AuthError("network");
  if (!res.ok) throw new AuthError("signed_out");

  const { access_token, refresh_token, expires_in } = await res.json();
  const session = { access_token, refresh_token, expires_at: Date.now() / 1000 + expires_in };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

// Leaves the page for GitHub; finishLogin() picks up when it comes back.
export async function startLogin() {
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  const params = new URLSearchParams({
    provider: "github",
    redirect_to: `${window.location.origin}/`,
    code_challenge: base64Url(new Uint8Array(hash)),
    code_challenge_method: "s256",
  });
  window.location.assign(`${AUTH_URL}/authorize?${params}`);
}

// Resolves to "signed_in", "failed", or null when this page load is not a return from sign-in.
export async function finishLogin() {
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.slice(1));
  const code = params.get("code");
  const refused = params.has("error") || hashParams.has("error");
  // Without a sign-in started in this tab, a code in the address is not ours to use.
  if (!verifier || (!code && !refused)) return null;

  sessionStorage.removeItem(VERIFIER_KEY);
  window.history.replaceState(null, "", window.location.pathname);
  if (refused) return "failed";
  try {
    await requestSession("pkce", { auth_code: code, code_verifier: verifier });
    return "signed_in";
  } catch {
    return "failed";
  }
}

let refreshing = null; // a refresh token works once, so parallel calls share one refresh

export async function getAccessToken() {
  const session = readSession();
  if (!session) throw new AuthError("signed_out");
  if (session.expires_at - Date.now() / 1000 > REFRESH_BEFORE_S) return session.access_token;

  refreshing ??= requestSession("refresh_token", { refresh_token: session.refresh_token }).finally(() => {
    refreshing = null;
  });
  return (await refreshing).access_token;
}

export function logout() {
  const session = readSession();
  clearSession();
  if (!session) return;
  // Best effort: this browser is already signed out even if the request fails.
  fetch(`${AUTH_URL}/logout?scope=local`, {
    method: "POST",
    headers: { apikey: PUBLISHABLE_KEY, Authorization: `Bearer ${session.access_token}` },
  }).catch(() => {});
}
