import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import LoginForm from "./common/login-form";
import useDarkMode from "@/hooks/useDarkMode";
import LogoLight from "@/assets/images/logo/logoW.jpg";
import LogoDark from "@/assets/images/logo/logoB.jpg";
import TransportAnimation from "@/assets/images/auth/sLogoWa.gif";
import "./login.css";

const highlights = [
  {
    icon: "heroicons-outline:map",
    title: "Live operations",
    description: "Trips, vehicles and routes in one clear workspace.",
  },
  {
    icon: "heroicons-outline:chart-bar",
    title: "Smarter decisions",
    description: "Turn daily transport activity into useful insights.",
  },
  {
    icon: "heroicons-outline:shield-check",
    title: "Secure access",
    description: "Role-based access keeps operational data protected.",
  },
];

const Login = () => {
  const [isDark] = useDarkMode();

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f4f8f3] text-slate-900 dark:bg-[#07140f] dark:text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="login-orb login-orb-green absolute -left-28 -top-28 h-80 w-80 rounded-full bg-emerald-400/25 blur-3xl dark:bg-emerald-500/20" />
        <div className="login-orb login-orb-red absolute -bottom-32 right-[28%] h-96 w-96 rounded-full bg-red-400/20 blur-3xl dark:bg-red-500/20" />
        <div className="absolute right-0 top-0 h-full w-full bg-[radial-gradient(circle_at_80%_15%,rgba(255,255,255,0.9),transparent_34%)] dark:bg-[radial-gradient(circle_at_80%_15%,rgba(16,185,129,0.08),transparent_34%)]" />
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden overflow-hidden border-r border-emerald-900/10 bg-[linear-gradient(150deg,#043f32_0%,#075d46_52%,#06372f_100%)] px-10 py-9 text-white lg:flex lg:flex-col xl:px-16 xl:py-12">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
            <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full border border-red-200/10" />
            <div className="absolute -bottom-40 -left-28 h-[430px] w-[430px] rounded-full bg-red-500/25 blur-3xl" />
            <div className="absolute left-[42%] top-[28%] h-72 w-72 rounded-full bg-emerald-300/10 blur-3xl" />
            <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:42px_42px]" />
          </div>

          <Link
            to="/"
            className="relative z-10 inline-flex w-fit items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 shadow-lg shadow-emerald-950/10 backdrop-blur-md"
          >
            <img
              src={isDark ? LogoDark : LogoLight}
              alt="PPHL"
              className="h-10 w-auto rounded-lg object-contain"
            />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-emerald-100/80">
                Peoples Poultry
              </p>
              <p className="text-sm font-semibold text-white">Transport Management</p>
            </div>
          </Link>

          <div className="relative z-10 my-auto py-8">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-200/15 bg-red-400/10 px-4 py-2 text-xs font-medium text-red-50 backdrop-blur">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-300 shadow-[0_0_12px_rgba(252,165,165,0.8)]" />
                Built for dependable transport operations
              </div>

              <h1 className="max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight xl:text-5xl 2xl:text-6xl">
                Move every operation
                <span className="mt-2 block bg-gradient-to-r from-emerald-200 via-white to-red-200 bg-clip-text text-transparent">
                  with clarity and control.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-6 text-emerald-50/70 xl:text-base xl:leading-7">
                One connected workspace for trips, vehicles, maintenance and the
                teams that keep your transport network moving.
              </p>
            </div>

            <div className="relative mt-7 overflow-hidden rounded-[28px] border border-white/15 bg-white/[0.08] p-4 shadow-[0_24px_70px_-30px_rgba(0,0,0,0.65)] backdrop-blur-md xl:p-5">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-200/70 to-transparent" />
              <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-red-400/15 blur-3xl" />

              <div className="relative grid min-h-[250px] items-center gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="relative flex min-h-[230px] items-center justify-center overflow-hidden rounded-2xl bg-emerald-950/20">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(167,243,208,0.15),transparent_62%)]" />
                  <img
                    src={TransportAnimation}
                    alt="PPHL transport animation"
                    className="relative max-h-[270px] w-full scale-110 object-contain drop-shadow-[0_24px_35px_rgba(0,0,0,0.28)]"
                  />
                </div>

                <div className="hidden space-y-3 xl:block">
                  {highlights.map((item) => (
                    <div
                      key={item.title}
                      className="login-feature flex items-center gap-3 rounded-2xl border border-white/10 bg-emerald-950/20 p-3 transition hover:border-red-200/20 hover:bg-white/10"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-300/20 to-red-300/10 text-emerald-100">
                        <Icon icon={item.icon} className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-white">{item.title}</h2>
                        <p className="mt-0.5 text-[11px] leading-4 text-emerald-50/55">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-[11px] text-emerald-50/55">
            <span>PPHL Transport Management System</span>
            <span className="inline-flex items-center gap-2">
              <Icon icon="heroicons-outline:lock-closed" className="h-4 w-4 text-emerald-200" />
              Secure operational workspace
            </span>
          </div>
        </section>

        <section className="relative flex min-h-screen items-center justify-center px-5 py-8 sm:px-8 lg:px-12 xl:px-20">
          <div className="w-full max-w-[480px]">
            <Link to="/" className="mb-8 flex items-center justify-center gap-3 lg:hidden">
              <img
                src={isDark ? LogoDark : LogoLight}
                alt="PPHL"
                className="h-12 w-auto rounded-xl object-contain shadow-sm"
              />
              <div className="text-left">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">
                  PPHL
                </p>
                <p className="font-semibold text-slate-800 dark:text-white">
                  Transport Management
                </p>
              </div>
            </Link>

            <div className="login-card rounded-[28px] border border-red-100/80 bg-[linear-gradient(145deg,rgba(255,255,255,0.97)_0%,rgba(254,242,242,0.92)_44%,rgba(240,253,244,0.95)_100%)] p-6 shadow-[0_30px_80px_-35px_rgba(6,78,59,0.45)] backdrop-blur-xl sm:p-9 dark:border-red-400/15 dark:bg-[linear-gradient(145deg,rgba(15,23,42,0.96)_0%,rgba(69,10,10,0.42)_46%,rgba(6,78,59,0.52)_100%)] dark:shadow-[0_30px_80px_-35px_rgba(0,0,0,0.9)]">
              <div className="mb-8">
                <div className="login-truck mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 via-emerald-600 to-emerald-800 text-white shadow-lg shadow-emerald-600/25">
                  <Icon icon="heroicons-outline:truck" className="h-6 w-6" />
                </div>
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-300">
                  Welcome back
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Sign in to continue
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Enter your account details to access the transport workspace.
                </p>
              </div>

              <LoginForm />

              <div className="mt-8 flex items-center justify-center gap-2 border-t border-slate-200/80 pt-6 text-xs text-slate-400 dark:border-slate-700">
                <Icon icon="heroicons-outline:shield-check" className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Your session is encrypted and securely protected
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
              © {new Date().getFullYear()} Peoples IT Solution. All rights reserved.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Login;