// Same localStorage entry as the old dashboard, so existing data carries over.
const STORAGE_KEY = "notaAppState";

export function saveProfile(name: string, email: string) {
  let state: { profile?: object } = {};
  try {
    state = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch {
    state = {};
  }
  // An empty name (short sign-in form) must not erase the stored one.
  state.profile = { ...state.profile, email, ...(name && { name }) };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
