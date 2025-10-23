import React, { useMemo } from "react";
import { Label } from "@/components/ui/label";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Check, ChevronDown } from "lucide-react";
import {Language, LanguagesByCode} from "@bulbazar/libs";

const BASE_LANGUAGES: Language[] = Object.values(LanguagesByCode);

export interface LanguageSelectorProps {
    value: string;                                      // current language code
    onChange: (code: string, lang: Language) => void;   // notify parent
    includeAuto?: boolean;                              // adds "Auto (detect)"
    label?: string;                                     // optional label text
    disabled?: boolean;
    className?: string;
    languages?: Language[];                             // override list if needed
}

export default function LanguageSelector({
                                     value,
                                     onChange,
                                     includeAuto = false,
                                     label = "Assistant default language",
                                     disabled = false,
                                     className = "",
                                     languages,
                                 }: LanguageSelectorProps) {
    const selected = BASE_LANGUAGES.find(l => l.code === value) ?? BASE_LANGUAGES[0];

    return (
        <div className={`grid gap-2 ${className}`}>
            <Label>{label}</Label>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="outline"
                        type="button"
                        className="w-full justify-between"
                        disabled={disabled}
                    >
            <span className="flex items-center gap-2">
              {/*<span className="text-lg">{selected.code}</span>*/}
              <span>{selected.name}</span>
            </span>
                        <ChevronDown className="w-4 h-4 opacity-60" />
                    </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="start" className="w-[260px]">
                    {BASE_LANGUAGES.map((lang) => (
                        <DropdownMenuItem
                            key={lang.code}
                            onClick={() => onChange(lang.code, lang)}
                            className="flex items-center gap-2"
                            disabled={disabled}
                        >
                            {/*<span className="text-lg">{lang.flag}</span>*/}
                            <span className="flex-1">{lang.name}</span>
                            {selected.code === lang.code && <Check className="w-4 h-4 text-primary" />}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>

            <p className="text-xs text-muted-foreground">
                Used when greeting or when language is ambiguous.
            </p>
        </div>
    );
}
