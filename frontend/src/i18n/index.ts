import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import pl from "./locales/pl.json";

const LANGUAGE_KEY = "ecocharge-language";

const savedLanguage = localStorage.getItem(LANGUAGE_KEY);

const initialLanguage =
    savedLanguage === "pl" ? "pl" : "en";

i18n.use(initReactI18next).init({
    resources: {
        en: {
            translation: en,
        },
        pl: {
            translation: pl,
        },
    },

    lng: initialLanguage,
    fallbackLng: "en",
    supportedLngs: ["en", "pl"],

    interpolation: {
        escapeValue: false,
    },
});

document.documentElement.lang = initialLanguage;

i18n.on("languageChanged", (language) => {
    localStorage.setItem(LANGUAGE_KEY, language);
    document.documentElement.lang = language;
});

export default i18n;