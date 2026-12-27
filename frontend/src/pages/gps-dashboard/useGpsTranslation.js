import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";

// Stable keys let API labels share translations with dashboard controls.
export default function useGpsTranslation() {
  const { t, i18n } = useTranslation();
  const translator = useRef(t);
  translator.current = t;
  const language = i18n.resolvedLanguage || i18n.language;
  return useCallback(
    (label, values = {}) => {
      if (!label) return label;
      const key = label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");
      return translator.current(`gpsDashboard.${key}`, {
        defaultValue: label,
        ...values,
      });
    },
    [language],
  );
}
