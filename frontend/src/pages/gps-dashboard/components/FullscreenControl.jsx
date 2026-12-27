import { useEffect, useState } from "react";
import { FiMaximize2, FiMinimize2 } from "react-icons/fi";
import { useMap } from "react-leaflet";
import useGpsTranslation from "@/pages/gps-dashboard/useGpsTranslation";

export default function FullscreenControl() {
  const map = useMap();
  const t = useGpsTranslation();
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const container = map.getContainer();
    const properties = [
      "height",
      "width",
      "max-height",
      "max-width",
      "border-radius",
    ];
    const originalStyles = new Map(
      properties.map((property) => [
        property,
        [
          container.style.getPropertyValue(property),
          container.style.getPropertyPriority(property),
        ],
      ]),
    );
    const activeElement = () =>
      document.fullscreenElement ?? document.webkitFullscreenElement ?? null;
    const syncFullscreen = () => {
      const active = activeElement() === container;
      setIsFullscreen(active);
      if (active) {
        container.style.setProperty("height", "100vh", "important");
        container.style.setProperty("width", "100vw", "important");
        container.style.setProperty("max-height", "100vh", "important");
        container.style.setProperty("max-width", "100vw", "important");
        container.style.setProperty("border-radius", "0", "important");
      } else {
        for (const [property, [value, priority]] of originalStyles) {
          if (value) container.style.setProperty(property, value, priority);
          else container.style.removeProperty(property);
        }
      }
      requestAnimationFrame(() => map.invalidateSize());
    };
    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("webkitfullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("webkitfullscreenchange", syncFullscreen);
      for (const [property, [value, priority]] of originalStyles) {
        if (value) container.style.setProperty(property, value, priority);
        else container.style.removeProperty(property);
      }
    };
  }, [map]);

  const toggleFullscreen = async (event) => {
    event.stopPropagation();
    const container = map.getContainer();
    try {
      if (
        (document.fullscreenElement ?? document.webkitFullscreenElement) ===
        container
      ) {
        const exit = document.exitFullscreen ?? document.webkitExitFullscreen;
        await exit?.call(document);
      } else {
        const request =
          container.requestFullscreen ?? container.webkitRequestFullscreen;
        await request?.call(container);
      }
    } catch {
      // Keep the map in its current size if the browser denies fullscreen.
    }
  };

  const label = isFullscreen ? "Exit map fullscreen" : "View map fullscreen";
  const translatedLabel = t(label);
  return (
    <button
      type="button"
      onClick={toggleFullscreen}
      aria-label={translatedLabel}
      aria-pressed={isFullscreen}
      title={isFullscreen ? translatedLabel + " (Esc)" : translatedLabel}
      className="absolute right-2 top-2 z-[1000] flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white/95 text-slate-700 shadow-md transition hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100 dark:hover:bg-emerald-950"
    >
      {isFullscreen ? (
        <FiMinimize2 size={19} aria-hidden="true" />
      ) : (
        <FiMaximize2 size={19} aria-hidden="true" />
      )}
    </button>
  );
}
