import React, { useEffect, useState } from "react";
import Textinput from "@/components/ui/Textinput";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Checkbox from "@/components/ui/Checkbox";
import { useNavigate } from "react-router-dom";
import Button from "@/components/ui/Button";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useLoginMutation } from "@/store/api/auth/authApiSlice";
import { setUser } from "@/store/api/auth/authSlice";
import { toast } from "react-toastify";
import AuthService from "@/services/AuthService";
import { getErrorMessage, describeError } from "@/lib/errorEnvelope";

const LoginForm = () => {
  // const [login, { isLoading, isError, error, isSuccess }] = useLoginMutation();
  const [isLoading, setIsLoading] = useState(false);

  // Explain why the session ended, if the app recorded a reason.
  useEffect(() => {
    const reason = sessionStorage.getItem("signOutReason");
    if (reason) {
      sessionStorage.removeItem("signOutReason");
      toast.info(reason);
    }
  }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    setIsLoading(true);
    try {
      const data = {
        email,
        password,
      };

      const svc = new AuthService();

      // Step 1 — authenticate. Only credential/network failures belong here.
      let token;
      try {
        ({ token } = await svc.login(data));
      } catch (error) {
        toast.error(getErrorMessage(error, "Sign-in failed. Please try again."));
        setIsLoading(false);
        return;
      }

      if (!token) {
        toast.error("Sign-in did not return a session. Please try again.");
        setIsLoading(false);
        return;
      }

      // Save token and login time in localStorage
      const loginTime = new Date().getTime();
      localStorage.setItem("token", token);
      localStorage.setItem("loginTime", loginTime);

      // Update Authorization header for future requests
      svc.axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      // Step 2 — load the profile. A failure here is not a failed login: the
      // token is valid, so say so instead of leaving a half-signed-in user.
      let loggedInUserInfo = null;
      try {
        loggedInUserInfo = await svc.getCurrentUser();
      } catch (error) {
        const described = describeError(error, { action: "load your profile" });
        if (described.kind === "auth") {
          localStorage.removeItem("token");
          localStorage.removeItem("loginTime");
          delete svc.axios.defaults.headers.common["Authorization"];
          toast.error("Your session could not be verified. Please sign in again.");
          setIsLoading(false);
          return;
        }
        toast.warn(`Signed in, but your profile could not be loaded: ${described.message}`);
      }

      if (loggedInUserInfo) {
        localStorage.setItem("user", JSON.stringify(loggedInUserInfo));
        dispatch(setUser(loggedInUserInfo));
      }

      toast.success("Login Successful");

      // Navigate to dashboard
      //navigate('/dashboard');

      //
      /*
    |--------------------------------------------------------------------------
    | After Login-silent/background SCM sync
    |--------------------------------------------------------------------------
    */
      void svc.syncScmTransportMaster().catch((syncError) => {
        console.error(
          "Automatic SCM sync failed:",
          syncError?.response?.data || syncError?.message || syncError,
        );
      });

      navigate("/dashboard", {
        replace: true,
      });
      //
    } catch (error) {
      // toast.error(getErrorMessage(error, "The request failed. Please try again."));
      toast.error(
        error?.response?.data?.message || error?.message || "Login failed",
      );
    } finally {
      setIsLoading(false);
    }
  }

  const [checked, setChecked] = useState(false);

  return (
    <form onSubmit={handleSubmit} className="space-y-5" autoComplete="on">
      <Textinput
        label="Email or username"
        type="text"
        placeholder="Enter your email or username"
        autoComplete="username"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="h-12 rounded-xl border-slate-200 bg-slate-50/70 px-4 font-medium transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 dark:border-slate-700 dark:bg-slate-800/80"
      />
      <Textinput
        label="Password"
        type={showPassword ? "text" : "password"}
        placeholder="Enter your password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="h-12 rounded-xl border-slate-200 bg-slate-50/70 px-4 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 dark:border-slate-700 dark:bg-slate-800/80"
      />

      <Checkbox
        value={showPassword}
        label="Show password"
        onChange={() => setShowPassword(!showPassword)}
      />
      <Button
        type="submit"
        text="Sign in securely"
        className="h-12 w-full rounded-xl bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 text-base font-semibold text-white shadow-lg shadow-emerald-700/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-emerald-700 hover:via-green-700 hover:to-emerald-800 hover:shadow-xl hover:shadow-emerald-700/25"
        isLoading={isLoading}
      />
    </form>
  );
};

export default LoginForm;
