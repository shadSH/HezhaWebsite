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
import { ChevronDown, Globe } from "lucide-react";
import { SharedData } from "@/types";
import { useDirection } from "@/hooks/use-direction";
import { useTranslation } from "react-i18next";

export default function AuthLanguageSwitcher() {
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

        // Update direction
        updateDirection(newLang);

        // Sync with backend (it redirects back, which refreshes the shared "lang" prop)
        router.post(
            route("language.switch"),
            { lang: newLang },
            { preserveScroll: true },
        );
    };

    const currentLanguage = languages.find(
        (language) => language.value === lang,
    );

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 text-sm font-medium"
                >
                    <Globe className="h-4 w-4" />
                    {currentLanguage?.label || "Language"}
                    <ChevronDown className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="w-[200px] ltr:text-left rtl:text-right"
            >
                {languages.map((language) => (
                    <DropdownMenuItem
                        key={language.value}
                        onClick={() => changeLanguage(language.value)}
                        className={`cursor-pointer ${
                            language.value === lang
                                ? "bg-primary/10 text-primary"
                                : ""
                        }`}
                    >
                        <div className="flex items-center gap-2">
                            <span className="font-medium">
                                {language.label}
                            </span>
                            {language.value === lang && (
                                <div className="ltr:ml-auto rtl:mr-auto w-2 h-2 bg-primary rounded-full"></div>
                            )}
                        </div>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
