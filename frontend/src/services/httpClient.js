import axios from "axios";

// Production defaults to same-origin requests; the hosting proxy forwards
// /api/v2 to Laravel, so an HTTPS frontend never calls the HTTP IP directly.
import { resolveApiBase } from "./apiBase";
import { annotateError, AUTH_UNAUTHORIZED_EVENT } from "@/lib/errorEnvelope";
import { notifyError } from "@/lib/toast";

export const API_BASE_URL = resolveApiBase(
  import.meta.env.VITE_API_BASE_URL,
  import.meta.env.PROD,
);

const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    Accept: "application/json",
  },
});

httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = String(error?.config?.url || "");
    const isLoginCall = /\/a\/login|\/login/i.test(url);

    // A 401 on anything but the login call means the session is gone. Handle
    // it once here with a message, instead of letting App.jsx silently reset
    // the user mid-form.
    if (status === 401 && !isLoginCall) {
      notifyError("Your session has expired. Please sign in again.", { id: "session-expired" });
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
      }
    }

    return Promise.reject(annotateError(error));
  },
);

export default httpClient;
