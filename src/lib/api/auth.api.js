import {
  apiRequest,
  setAccessToken,
  clearAccessToken,
  setRefreshToken,
  clearRefreshToken,
  getRefreshToken,
} from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

/** @returns {Promise<{id:string,name:string,username:string,role:"owner"|"staff"}>} */
export async function login({ username, password }) {
  const result = await apiRequest(endpoints.auth.login, { method: "POST", body: { username, password } });
  if (result?.accessToken || result?.token) {
    setAccessToken(result.accessToken || result.token);
  }
  if (result?.refreshToken) {
    setRefreshToken(result.refreshToken);
  }
  return result;
}

export async function logout() {
  const storedRefreshToken = getRefreshToken();
  clearAccessToken();
  clearRefreshToken();
  return apiRequest(endpoints.auth.logout, {
    method: "POST",
    headers: storedRefreshToken ? { "X-Refresh-Token": storedRefreshToken } : {},
  });
}

export async function getCurrentUser(signal) {
  return apiRequest(endpoints.auth.me, { signal });
}

export async function refreshSession() {
  const storedRefreshToken = getRefreshToken();
  const result = await apiRequest(endpoints.auth.refresh, {
    method: "POST",
    body: storedRefreshToken ? { refreshToken: storedRefreshToken } : undefined,
    headers: storedRefreshToken ? { "X-Refresh-Token": storedRefreshToken } : {},
  });
  if (result?.accessToken || result?.token) {
    setAccessToken(result.accessToken || result.token);
  }
  if (result?.refreshToken) {
    setRefreshToken(result.refreshToken);
  }
  return result;
}

export async function changePassword({ currentPassword, newPassword }) {
  return apiRequest(endpoints.auth.changePassword, { method: "POST", body: { currentPassword, newPassword } });
}
