"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { usePage, router } from "@inertiajs/react";
import { route } from "ziggy-js";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { SharedData } from "@/types";
import { useDirection } from "@/hooks/use-direction";
import { useTranslation } from "react-i18next";

export default function LanguageSwitcher() {
    const { props } = usePage<SharedData>();
    const currentLang: string = props.lang ?? "en";
    const { updateDirection } = useDirection();
    const { i18n } = useTranslation();

    const [lang, setLang] = useState<string>(currentLang);

    const languages: { value: string; label: string }[] = [
        { value: "en", label: "English" },
        { value: "ar", label: "العربية" },
        { value: "ku", label: "کوردی" },
    ];

    const changeLanguage = (newLang: string) => {
        if (newLang === lang) return;
        setLang(newLang);

        // Update i18next language
        i18n.changeLanguage(newLang);

        // Update the direction based on the new language
        updateDirection(newLang);

        // Sync with backend (it redirects back, which refreshes the shared "lang" prop)
        router.post(
            route("language.switch"),
            { lang: newLang },
            { preserveScroll: true },
        );
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-xs font-medium rounded-xl"
                >
                    {lang.toUpperCase()}{" "}
                    <ChevronDown className="ml-1 h-3 w-3" />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-32">
                {languages.map((language) => (
                    <DropdownMenuItem
                        key={language.value}
                        onClick={() => changeLanguage(language.value)}
                        className={lang === language.value ? "bg-muted" : ""}
                    >
                        {language.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
