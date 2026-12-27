// Calls to the Worker's /admin routes, which only accept the signed-in owner.
import { API_URL } from "./chatbotService";
import { AuthError, getAccessToken } from "./authService";

async function request(path, { method = "GET", body } = {}) {
  const token = await getAccessToken();
  let res;
  try {
    res = await fetch(`${API_URL}/admin/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body && { "Content-Type": "application/json" }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new AuthError("network");
  }
  if (res.status === 401 || res.status === 403) throw new AuthError("signed_out");
  if (!res.ok) throw new Error(`admin ${res.status}`);
  return res.json();
}

export const fetchQuestions = () => request("questions");
export const updateQuestion = (id, status) => request(`questions/${id}`, { method: "PATCH", body: { status } });
export const removeQuestion = (id) => request(`questions/${id}`, { method: "DELETE" });
