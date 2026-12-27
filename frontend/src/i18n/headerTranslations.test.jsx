import React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { useTranslation } from "react-i18next";
import i18n from "./i18n";
import bn from "./jsonFile/bn/mainHeader.json";
import en from "./jsonFile/en/mainHeader.json";
import { menuItems } from "@/constant/data";

function HeaderLabels() {
  const { t } = useTranslation();
  return <>{Object.keys(en).map((key) => <span key={key} data-testid={key}>{t(`mainHeader.${key}`)}</span>)}</>;
}

afterEach(cleanup);

it("loads every header label through the app's Vite imports and updates on language changes", async () => {
  await i18n.changeLanguage("en");
  render(<HeaderLabels />);
  for (const language of ["en", "bn", "en"]) {
    await act(() => i18n.changeLanguage(language));
    const translations = language === "bn" ? bn : en;
    for (const [key, value] of Object.entries(translations)) {
      expect(screen.getByTestId(key).textContent, `${language}: ${key}`).toBe(value);
    }
  }
});

it("has Bengali translations for all main navigation menu labels", () => {
  const labels = menuItems.filter((menu) => !menu.isHeadr).flatMap((menu) => [
    menu.title,
    ...(menu.child || []).flatMap((child) => [child.childtitle, ...(child.multi_menu || []).map((nested) => nested.title)]),
  ]).filter(Boolean);
  for (const label of labels) {
    expect(bn[label], label).toMatch(/[\u0980-\u09FF]/);
  }
});
