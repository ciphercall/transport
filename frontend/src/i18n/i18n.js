import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// 🔹 Auto-import all JSON files under each language folder
const enModules = import.meta.glob("./jsonFile/en/**/*.json", { eager: true });
const bnModules = import.meta.glob("./jsonFile/bn/**/*.json", { eager: true });

// 🔹 Helper to flatten file imports into a single object
function flattenTranslations(modules) {
  const files = {};
  for (const path in modules) {
    const fileName = path.split("/").pop().replace(".json", "");
    // Vite exposes JSON as a module; only its default export contains every key.
    // Keys with spaces or punctuation are not available as named exports.
    files[fileName] = modules[path].default ?? modules[path];
  }
  return files;
}

const enTranslations = flattenTranslations(enModules);
const bnTranslations = flattenTranslations(bnModules);

// 🔹 Optional base translation files
import en from "./en.json";
import bn from "./bn.json";
import enIssueTypePage from "./jsonFile/en/maintenance/issueTypePage.json";
import bnIssueTypePage from "./jsonFile/bn/maintenance/issueTypePage.json";
import enFuelPage from "./jsonFile/en/fuel/fuelPage.json";
import bnFuelPage from "./jsonFile/bn/fuel/fuelPage.json";
import enFuelIssuePage from "./jsonFile/en/fuel/fuelIssuePage.json";
import bnFuelIssuePage from "./jsonFile/bn/fuel/fuelIssuePage.json";
import enKmplPage from "./jsonFile/en/vehicle/kmplPage.json";
import bnKmplPage from "./jsonFile/bn/vehicle/kmplPage.json";

// 🔹 Combine all translations
const resources = {
  en: {
    translation: {
      ...en,
      ...enTranslations,
      issueTypePage: enIssueTypePage,
      fuelPage: enFuelPage,
      fuelIssuePage: enFuelIssuePage,
      kmplPage: enKmplPage,
    },
  },
  bn: {
    translation: {
      ...bn,
      ...bnTranslations,
      issueTypePage: bnIssueTypePage,
      fuelPage: bnFuelPage,
      fuelIssuePage: bnFuelIssuePage,
      kmplPage: bnKmplPage,
    },
  },
};

// 🔹 Initialize i18next
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    detection: { order: ["localStorage", "navigator"], lookupLocalStorage: "language" },
    interpolation: { escapeValue: false },
  });

export default i18n;
