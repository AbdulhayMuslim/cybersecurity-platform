const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const authChangeEvent = "am-security-auth-change";
let authChannel;

function channel() {
  if (typeof window === "undefined" || !("BroadcastChannel" in window))
    return null;
  authChannel ??= new BroadcastChannel(authChangeEvent);
  return authChannel;
}

function announceAuthChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(authChangeEvent));
  channel()?.postMessage("changed");
}

function requestAuthRecheck() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event(authChangeEvent));
}

export function subscribeToAuthChanges(listener) {
  window.addEventListener(authChangeEvent, listener);
  const auth = channel();
  auth?.addEventListener("message", listener);
  return () => {
    window.removeEventListener(authChangeEvent, listener);
    auth?.removeEventListener("message", listener);
  };
}

export async function api(path, { method = "GET", data, ...options } = {}) {
  const result = await fetch(`${baseUrl}/api${path}`, {
    ...options,
    method,
    credentials: "include",
    headers: {
      ...(data === undefined ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
    body: data === undefined ? options.body : JSON.stringify(data),
    cache: "no-store",
  });
  const payload = await result.json().catch(() => ({}));
  if (!result.ok) {
    const error = new Error(
      payload.error || `Request failed (${result.status}).`,
    );
    error.status = result.status;
    error.code = payload.code;
    error.verificationSent = payload.verificationSent;
    if (
      (result.status === 401 || result.status === 403) &&
      !path.startsWith("/auth/")
    )
      requestAuthRecheck();
    throw error;
  }
  return payload;
}

export const authApi = {
  me: () => api("/auth/me"),
  login: async (data) => {
    const result = await api("/auth/login", { method: "POST", data });
    announceAuthChange();
    return result;
  },
  signup: async (data) => {
    return api("/auth/signup", { method: "POST", data });
  },
  resendVerification: (data) =>
    api("/auth/resend-verification", { method: "POST", data }),
  logout: async () => {
    const result = await api("/auth/logout", { method: "POST" });
    announceAuthChange();
    return result;
  },
  changePassword: (data) => api("/auth/password", { method: "POST", data }),
  requestReset: (data) => api("/auth/request-reset", { method: "POST", data }),
  reset: (data) => api("/auth/reset", { method: "POST", data }),
};
export const recordsApi = {
  list: (kind) => api(`/admin/records/${kind}`),
  create: (kind, data) =>
    api(`/admin/records/${kind}`, { method: "POST", data }),
  update: (kind, id, data) =>
    api(`/admin/records/${kind}/${id}`, { method: "PUT", data }),
  remove: (kind, id) =>
    api(`/admin/records/${kind}/${id}`, { method: "DELETE" }),
  studentProgress: (id) => api(`/admin/students/${id}/progress`),
  setStudentPassword: (id, password, currentPassword) =>
    api(`/admin/students/${id}/password`, {
      method: "PUT",
      data: { password, currentPassword },
    }),
  setAdminPassword: (id, password, currentPassword) =>
    api(`/admin/admins/${id}/password`, {
      method: "PUT",
      data: { password, currentPassword },
    }),
  quizzes: (id, quizzes) =>
    api(`/admin/lessons/${id}/quizzes`, { method: "PUT", data: { quizzes } }),
};
export const studentApi = {
  catalog: () => api("/student/catalog"),
  catalogVersion: () => api("/student/catalog/version"),
  progress: () => api("/student/progress"),
  steps: (data) => api("/student/steps", { method: "POST", data }),
  attempt: (data) => api("/student/attempts", { method: "POST", data }),
};
export const profileApi = {
  get: () => api("/profile"),
  update: (data) => api("/profile", { method: "PUT", data }),
  remove: async (userId, password) => {
    const result = await api("/profile", {
      method: "DELETE",
      data: { userId, password },
    });
    announceAuthChange();
    return result;
  },
  requestVerification: () => api("/profile/verification", { method: "POST" }),
};
export const mediaApi = {
  list: () => api("/admin/media"),
  add: (data) => api("/admin/media", { method: "POST", data }),
  upload: (file) =>
    api(`/admin/media/upload?name=${encodeURIComponent(file.name)}`, {
      method: "POST",
      body: file,
      headers: { "Content-Type": file.type },
    }),
  remove: (ids) => api("/admin/media", { method: "DELETE", data: { ids } }),
};
