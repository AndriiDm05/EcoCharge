import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import LanguageSwitcher from "../components/LanguageSwitcher";
import i18n from "../i18n";

describe("LanguageSwitcher", () => {
    it("renders English and Polish language options", () => {
        render(<LanguageSwitcher />);

        expect(
            screen.getByRole("button", { name: "EN" })
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: "PL" })
        ).toBeInTheDocument();
    });

    it("selects English by default", () => {
        render(<LanguageSwitcher />);

        expect(
            screen.getByRole("button", { name: "EN" })
        ).toHaveAttribute("aria-pressed", "true");

        expect(i18n.resolvedLanguage).toBe("en");
    });

    it("switches language to Polish", async () => {
        const user = userEvent.setup();

        render(<LanguageSwitcher />);

        await user.click(
            screen.getByRole("button", { name: "PL" })
        );

        expect(i18n.resolvedLanguage).toBe("pl");

        expect(
            screen.getByRole("button", { name: "PL" })
        ).toHaveAttribute("aria-pressed", "true");
    });

    it("switches back to English", async () => {
        const user = userEvent.setup();

        render(<LanguageSwitcher />);

        await user.click(
            screen.getByRole("button", { name: "PL" })
        );

        await user.click(
            screen.getByRole("button", { name: "EN" })
        );

        expect(i18n.resolvedLanguage).toBe("en");
    });

    it("persists the selected language in localStorage", async () => {
        const user = userEvent.setup();

        render(<LanguageSwitcher />);

        await user.click(
            screen.getByRole("button", { name: "PL" })
        );

        expect(
            localStorage.getItem("ecocharge-language")
        ).toBe("pl");
    });

    it("updates the document language", async () => {
        const user = userEvent.setup();

        render(<LanguageSwitcher />);

        await user.click(
            screen.getByRole("button", { name: "PL" })
        );

        expect(document.documentElement.lang).toBe("pl");
    });
});