import { Fragment } from "react";
import { Listbox, Transition } from "@headlessui/react";
import { useTranslation } from "react-i18next";
import Icon from "@/components/ui/Icon";

import Usa from "@/assets/images/flags/usa.png";
import Bn from "@/assets/images/flags/BN.png";

const languages = [
  { name: "English", shortName: "EN", code: "en", image: Usa },
  { name: "বাংলা", shortName: "বাং", code: "bn", image: Bn },
];

const Language = () => {
  const { t, i18n } = useTranslation();
  const selected = languages.find((lang) =>
    (i18n.resolvedLanguage || i18n.language)?.startsWith(lang.code),
  ) || languages[0];

  const selectLanguage = (language) => {
    localStorage.setItem("language", language.code);
    i18n.changeLanguage(language.code);
  };

  return (
    <div>
      <Listbox value={selected} onChange={selectLanguage}>
        <div className="relative z-[22]">
          <Listbox.Button aria-label={t("language")} className="relative flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/70 px-2 py-1.5 transition hover:border-emerald-300 hover:bg-white dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-emerald-500/60">
            <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full ring-1 ring-slate-200 dark:ring-slate-600">
              <img
                src={selected.image}
                alt={selected.name}
                className="h-full w-full rounded-full object-cover"
              />
            </span>
            <span className="hidden text-xs font-semibold text-slate-700 dark:text-slate-200 md:block">
              {selected.shortName}
            </span>
            <Icon icon="heroicons-outline:chevron-down" className="text-sm text-slate-400" />
          </Listbox.Button>

          <Transition
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Listbox.Options className="absolute top-full z-[9999] mt-2 w-[160px] overflow-hidden rounded-xl border border-slate-200/80 bg-white/95 p-1.5 shadow-xl shadow-slate-900/10 backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-800/95 dark:shadow-black/30 ltr:right-0 rtl:left-0">
              {languages.map((item, i) => (
                <Listbox.Option key={i} value={item} as={Fragment}>
                  {({ active }) => (
                    <li
                      className={`w-full cursor-pointer rounded-lg px-2 py-2 transition-colors ${
                        active
                          ? "bg-slate-100 bg-opacity-50 dark:bg-slate-700 dark:bg-opacity-70 dark:text-white"
                          : "text-slate-600 dark:text-slate-300"
                      } `}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 flex-none items-center justify-center overflow-hidden rounded-full ring-1 ring-slate-200 dark:ring-slate-600">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full rounded-full object-cover"
                            />
                        </span>
                        <span className="flex-1 text-sm font-medium">
                          {item.name}
                        </span>
                        {selected.code === item.code && (
                          <Icon icon="heroicons-outline:check" className="text-base text-emerald-600 dark:text-emerald-400" />
                        )}
                      </div>
                    </li>
                  )}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </Transition>
        </div>
      </Listbox>
    </div>
  );
};

export default Language;
