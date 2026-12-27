// AuthService.js

import { jwtDecode } from "jwt-decode";
import ServiceBase from "./ServiceBase";
import dayjs from "dayjs";

class AuthService extends ServiceBase {
  constructor() {
    super();
    this.activityEvents = ["mousemove", "keydown", "click"]; // Track these events for user activity
    this.inactivityLimit = 60 * 60 * 1000; // 60 minutes in milliseconds
    this.activityCleanup = null;
  }

  async login(payload) {
    // Let the caller classify the real failure; a network outage is not
    // "invalid credentials".
    const url = `${this.baseURL}/api/v2/a/login`;
    const res = await this.axios.post(url, payload, this.multipartConfig);
    return res?.data;
  }

  async register(payload) {
    try {
      const url = `${this.baseURL}/api/v2/register`;
      const res = await this.axios.post(url, payload);
      return res?.data;
    } catch (err) {
      throw err;
    }
  }

  async getCurrentUser() {
    try {
      const url = `${this.baseURL}/api/v2/get-my-info`;
      const res = await this.axios.get(url);
      return res?.data?.user;
    } catch (err) {
      throw err;
    }
  }

  // Track user activity and reset last activity time
  setupActivityListeners() {
    if (this.activityCleanup) return this.activityCleanup;

    let lastStoredAt = 0;
    const resetActivityTime = () => {
      const currentTime = new Date().getTime();

      // Mousemove can fire dozens of times per second. Persist activity at
      // most once every 30 seconds to avoid blocking the main thread.
      if (currentTime - lastStoredAt < 30 * 1000) return;

      lastStoredAt = currentTime;
      localStorage.setItem("lastActivityTime", currentTime.toString());
    };

    resetActivityTime();
    this.activityEvents.forEach((event) => {
      window.addEventListener(event, resetActivityTime, { passive: true });
    });

    this.activityCleanup = () => {
      this.activityEvents.forEach((event) => {
        window.removeEventListener(event, resetActivityTime);
      });
      this.activityCleanup = null;
    };

    return this.activityCleanup;
  }

  // Validate the token and check for user inactivity.
  // Returns { valid, reason } so the app can explain WHY it is signing the
  // user out instead of silently bouncing them to the login page.
  validateToken() {
    try {
      const token = localStorage.getItem("token");
      const loginTime = localStorage.getItem("loginTime");
      const lastActivityTime = parseInt(
        localStorage.getItem("lastActivityTime") || "0",
        10,
      );

      if (!token || !loginTime) return { valid: false, reason: "missing" };

      const currentTime = new Date().getTime();
      const timeSinceLastActivity = currentTime - lastActivityTime;

      if (timeSinceLastActivity > this.inactivityLimit) {
        localStorage.removeItem("user");
        localStorage.removeItem("loginTime");
        return { valid: false, reason: "inactive" };
      }

      let data;
      try {
        data = jwtDecode(token);
      } catch {
        return { valid: false, reason: "malformed" };
      }

      const expirationTime = dayjs(data?.exp * 1000);
      const isTokenStillValid = dayjs().isBefore(expirationTime);
      return { valid: isTokenStillValid, reason: isTokenStillValid ? null : "expired" };
    } catch {
      return { valid: false, reason: "storage_unavailable" };
    }
  }

  static signOutMessage(reason) {
    switch (reason) {
      case "inactive":
        return "You were signed out after a period of inactivity.";
      case "expired":
        return "Your session has expired. Please sign in again.";
      case "malformed":
        return "Your saved session was invalid. Please sign in again.";
      case "storage_unavailable":
        return "Your browser blocked local storage, so the session could not be checked.";
      default:
        return "Please sign in to continue.";
    }
  }

  //syncScmTransportMaster
  async syncScmTransportMaster() {
    try {
      const token = localStorage.getItem("token");

      const url = `${this.baseURL}/api/v2/integrations/scm/transport-master/sync`;

      const response = await this.axios.post(
        url,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      return response?.data;
    } catch (error) {
      throw error;
    }
  }
}

export default AuthService;
