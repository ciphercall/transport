// useWidth.js

import { useState, useEffect } from "react";

export default function useWidth() {
  const MOBILE_BREAKPOINT = 1020;

  const [width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 0,
  );

  const breakpoints = {
    sm: 640,
    md: 768,
    lg: 1020,
    xl: 1280,
  };

  useEffect(() => {
    const handleResize = () => {
      setWidth(window.innerWidth);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return {
    width,
    breakpoints,
    isMobile: width <= MOBILE_BREAKPOINT,
    isDesktop: width > MOBILE_BREAKPOINT,
  };
}
