import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";

import "../styles/language-switcher.css";

const LANGUAGES = ["en", "pl"] as const;

export default function LanguageSwitcher() {
    const { t, i18n } = useTranslation();

    return (
        <div
            className="language-switcher"
            role="group"
            aria-label={t("common.language")}
        >
            <Globe size={18} aria-hidden="true" />

            <div className="language-options">
                {LANGUAGES.map((language) => (
                    <button
                        key={language}
                        type="button"
                        aria-pressed={
                            i18n.resolvedLanguage === language
                        }
                        className={`language-option ${
                            i18n.resolvedLanguage === language
                                ? "active"
                                : ""
                        }`}
                        onClick={() => {
                            void i18n.changeLanguage(language);
                        }}
                    >
                        {language.toUpperCase()}
                    </button>
                ))}
            </div>
        </div>
    );
}