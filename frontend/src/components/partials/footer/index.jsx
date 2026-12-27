import React from "react";
import useFooterType from "@/hooks/useFooterType";

const Footer = ({ className = "custom-class" }) => {
  const [footerType] = useFooterType();
  const appVersion = import.meta.env.VITE_APP_VERSION || "1.0.0";
  const appBuild = import.meta.env.VITE_APP_BUILD || "0";
  const builtAt = import.meta.env.VITE_APP_BUILT_AT || "dev";
  const buildStamp = builtAt === "dev"
    ? "dev"
    : new Date(builtAt)
        .toLocaleString("sv-SE", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
        .replace(/[-: ]/g, (character) => (character === " " ? "." : ""));
  const footerclassName = () => {
    switch (footerType) {
      case "sticky":
        return "fixed bottom-0 left-0 right-0 z-[999]";
      case "static":
        return "static";
      case "hidden":
        return "hidden";
    }
  };
  return (
    <footer className={className + " mt-auto " + footerclassName()}>
      <div className="site-footer bg-white px-6 py-2 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
        <div className="grid md:grid-cols-2 grid-cols-1 md:gap-5">
          <div className="text-center ltr:md:text-start rtl:md:text-right text-sm">
            <div>COPYRIGHT &copy; 2026 PPHL IT, All rights Reserved</div>
            <div className="mt-1 text-xs">
              {appVersion} / build {appBuild} / {buildStamp}
            </div>
          </div>
          <div className="ltr:md:text-right rtl:md:text-end text-center text-sm">
            Devoloped by{" "}
            <a
              href="https://peoplestechpark.com/"
              target="_blank"
              className="text-primary-500 font-semibold"
            >
              Tanvir Shibli & Team
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
