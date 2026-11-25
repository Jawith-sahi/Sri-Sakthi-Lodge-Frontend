import { apiRequest, setAccessToken, clearAccessToken } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

/** @returns {Promise<{id:string,name:string,username:string,role:"owner"|"staff"}>} */
export async function login({ username, password }) {
  const result = await apiRequest(endpoints.auth.login, { method: "POST", body: { username, password } });
  if (result?.accessToken || result?.token) {
    setAccessToken(result.accessToken || result.token);
  }
  return result;
}

export async function logout() {
  clearAccessToken();
  return apiRequest(endpoints.auth.logout, { method: "POST" });
}

export async function getCurrentUser(signal) {
  return apiRequest(endpoints.auth.me, { signal });
}

export async function refreshSession() {
  const result = await apiRequest(endpoints.auth.refresh, { method: "POST" });
  if (result?.accessToken || result?.token) {
    setAccessToken(result.accessToken || result.token);
  }
  return result;
}

export async function changePassword({ currentPassword, newPassword }) {
  return apiRequest(endpoints.auth.changePassword, { method: "POST", body: { currentPassword, newPassword } });
}
