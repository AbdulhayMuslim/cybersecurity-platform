const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function api(path, { method = "GET", data, ...options } = {}) {
  const result = await fetch(`${baseUrl}/api${path}`, {
    ...options,
    method,
    credentials: "include",
    headers: { ...(data === undefined ? {} : { "Content-Type": "application/json" }), ...options.headers },
    body: data === undefined ? undefined : JSON.stringify(data),
    cache: "no-store",
  });
  const payload = await result.json().catch(() => ({}));
  if (!result.ok) throw new Error(payload.error || `Request failed (${result.status}).`);
  return payload;
}

export const authApi = {
  me: () => api("/auth/me"),
  google: () => api("/auth/google/start"),
  login: (data) => api("/auth/login", { method: "POST", data }),
  signup: (data) => api("/auth/signup", { method: "POST", data }),
  logout: () => api("/auth/logout", { method: "POST" }),
  changePassword: (data) => api("/auth/password", { method: "POST", data }),
  requestReset: (data) => api("/auth/request-reset", { method: "POST", data }),
  reset: (data) => api("/auth/reset", { method: "POST", data }),
};
export const recordsApi = {
  list: (kind) => api(`/admin/records/${kind}`),
  create: (kind, data) => api(`/admin/records/${kind}`, { method: "POST", data }),
  update: (kind, id, data) => api(`/admin/records/${kind}/${id}`, { method: "PUT", data }),
  remove: (kind, id) => api(`/admin/records/${kind}/${id}`, { method: "DELETE" }),
  studentProgress: (id) => api(`/admin/students/${id}/progress`),
  setStudentPassword: (id, password) => api(`/admin/students/${id}/password`, { method: "PUT", data: { password } }),
  setAdminPassword: (id, password) => api(`/admin/admins/${id}/password`, { method: "PUT", data: { password } }),
  quizzes: (id, quizzes) => api(`/admin/lessons/${id}/quizzes`, { method: "PUT", data: { quizzes } }),
};
export const studentApi = {
  catalog: () => api("/student/catalog"),
  progress: () => api("/student/progress"),
  steps: (data) => api("/student/steps", { method: "POST", data }),
  attempt: (data) => api("/student/attempts", { method: "POST", data }),
};
export const profileApi = {
  get: () => api("/profile"),
  update: (data) => api("/profile", { method: "PUT", data }),
  requestVerification: () => api("/profile/verification", { method: "POST" }),
};
export const mediaApi = {
  list: () => api("/admin/media"),
  add: (data) => api("/admin/media", { method: "POST", data }),
  remove: (ids) => api("/admin/media", { method: "DELETE", data: { ids } }),
};
