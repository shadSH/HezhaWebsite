import { ArrowDown, ArrowUp, Link2, Plus, Trash2 } from "lucide-react";
import type { IconType } from "react-icons";
import {
    FaFacebook,
    FaInstagram,
    FaLinkedin,
    FaSnapchat,
    FaTelegram,
    FaTiktok,
    FaWhatsapp,
    FaXTwitter,
    FaYoutube,
} from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { PlatformOption } from "@/types/models/settings";
import { SettingsCard } from "../SettingsCard";
import { useSectionForm } from "../useSectionForm";
import type { SectionProps } from "./GeneralSection";

const ICONS: Record<string, IconType> = {
    facebook: FaFacebook,
    instagram: FaInstagram,
    twitter: FaXTwitter,
    youtube: FaYoutube,
    linkedin: FaLinkedin,
    telegram: FaTelegram,
    whatsapp: FaWhatsapp,
    tiktok: FaTiktok,
    snapchat: FaSnapchat,
};

const PLACEHOLDERS: Record<string, string> = {
    facebook: "https://facebook.com/your-page",
    instagram: "https://instagram.com/your-account",
    twitter: "https://x.com/your-account",
    youtube: "https://youtube.com/@your-channel",
    linkedin: "https://linkedin.com/company/your-company",
    telegram: "https://t.me/your-channel",
    whatsapp: "https://wa.me/9647500000000",
    tiktok: "https://tiktok.com/@your-account",
    snapchat: "https://snapchat.com/add/your-account",
};

type Link = {
    id: number | null;
    platform: string;
    url: string;
    is_active: boolean;
};

type SocialForm = {
    social_media: Link[];
};

export function SocialSection({
    settings,
    platforms,
    title,
    description,
    t,
    onDirtyChange,
}: SectionProps & { platforms: PlatformOption[] }) {
    const { form, save, discard, errors } = useSectionForm<SocialForm>(
        "social",
        {
            social_media: settings.social_media.map((link) => ({
                id: link.id,
                platform: link.platform,
                url: link.url,
                is_active: link.is_active,
            })),
        },
        { onDirtyChange },
    );

    const links = form.data.social_media;
    const setLinks = (next: Link[]) => form.setData("social_media", next);

    const update = (index: number, changes: Partial<Link>) =>
        setLinks(links.map((link, i) => (i === index ? { ...link, ...changes } : link)));

    const move = (index: number, offset: number) => {
        const next = [...links];
        const [link] = next.splice(index, 1);
        next.splice(index + offset, 0, link);
        setLinks(next);
    };

    // Suggest the first platform that is not used yet.
    const add = () => {
        const used = new Set(links.map((link) => link.platform));
        const platform = platforms.find((option) => !used.has(option.value))?.value ?? platforms[0]?.value ?? "facebook";
        setLinks([...links, { id: null, platform, url: "", is_active: true }]);
    };

    return (
        <SettingsCard
            title={title}
            description={description}
            t={t}
            dirty={form.isDirty}
            processing={form.processing}
            recentlySuccessful={form.recentlySuccessful}
            onSave={save}
            onDiscard={discard}
        >
            <div className="space-y-3 py-6">
                {links.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-10 text-center">
                        <Link2 className="size-8 text-muted-foreground" />
                        <p className="font-medium">{t("settings.social.empty", "No social media links yet")}</p>
                        <p className="max-w-sm text-sm text-muted-foreground">
                            {t("settings.social.empty_hint", "Add links to your pages so visitors can follow you.")}
                        </p>
                    </div>
                ) : (
                    <ul className="space-y-2">
                        {links.map((link, index) => {
                            const Icon = ICONS[link.platform] ?? Link2;
                            const urlError = errors[`social_media.${index}.url`];

                            return (
                                <li
                                    key={link.id ?? `new-${index}`}
                                    className={cn(
                                        "rounded-xl border p-3 transition-opacity",
                                        !link.is_active && "bg-muted/40",
                                    )}
                                >
                                    <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-start">
                                        <div className="flex items-center gap-2 @2xl:w-48 @2xl:shrink-0">
                                            <span
                                                className={cn(
                                                    "flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted",
                                                    !link.is_active && "opacity-50",
                                                )}
                                            >
                                                <Icon className="size-4" />
                                            </span>
                                            <Select
                                                value={link.platform}
                                                onValueChange={(platform) => update(index, { platform })}
                                            >
                                                <SelectTrigger
                                                    className="w-full"
                                                    aria-label={t("settings.social.platform", "Platform")}
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {platforms.map((option) => {
                                                        const OptionIcon = ICONS[option.value] ?? Link2;

                                                        return (
                                                            <SelectItem key={option.value} value={option.value}>
                                                                <OptionIcon className="size-4" />
                                                                {option.label}
                                                            </SelectItem>
                                                        );
                                                    })}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="min-w-0 flex-1 space-y-1">
                                            <Input
                                                dir="ltr"
                                                type="url"
                                                value={link.url}
                                                onChange={(event) => update(index, { url: event.target.value })}
                                                placeholder={PLACEHOLDERS[link.platform] ?? "https://"}
                                                aria-label={t("settings.social.url", "Link")}
                                                aria-invalid={Boolean(urlError) || undefined}
                                            />
                                            {urlError && <p className="text-xs text-destructive">{urlError}</p>}
                                        </div>

                                        <div className="flex items-center justify-between gap-1 @2xl:justify-end">
                                            <label className="me-2 flex items-center gap-2 text-sm text-muted-foreground">
                                                <Switch
                                                    checked={link.is_active}
                                                    onCheckedChange={(is_active) => update(index, { is_active })}
                                                />
                                                {t("settings.social.visible", "Visible")}
                                            </label>
                                            <div className="flex items-center">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8"
                                                    disabled={index === 0}
                                                    onClick={() => move(index, -1)}
                                                    aria-label={t("settings.social.move_up", "Move up")}
                                                >
                                                    <ArrowUp />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8"
                                                    disabled={index === links.length - 1}
                                                    onClick={() => move(index, 1)}
                                                    aria-label={t("settings.social.move_down", "Move down")}
                                                >
                                                    <ArrowDown />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() => setLinks(links.filter((_, i) => i !== index))}
                                                    aria-label={t("settings.social.remove", "Remove")}
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}

                <Button type="button" variant="outline" onClick={add} disabled={links.length >= 20}>
                    <Plus />
                    {t("settings.social.add", "Add a link")}
                </Button>

                {errors.social_media && <p className="text-sm text-destructive">{errors.social_media}</p>}
            </div>
        </SettingsCard>
    );
}
