import { ImageIcon, Trash2, Upload, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FieldRow, SettingsCard } from "../SettingsCard";
import { useSectionForm } from "../useSectionForm";
import type { SectionProps } from "./GeneralSection";

const ACCEPTED = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;

type BrandingForm = {
    logo: File | null;
    remove_logo: boolean;
};

function formatSize(bytes: number): string {
    return bytes >= 1024 * 1024
        ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
        : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function BrandingSection({ settings, title, description, t, onDirtyChange }: SectionProps) {
    const { form, save, discard, errors } = useSectionForm<BrandingForm>(
        "branding",
        { logo: null, remove_logo: false },
        { onDirtyChange, withFiles: true },
    );

    const input = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const [clientError, setClientError] = useState<string | null>(null);

    // Preview of a newly chosen file.
    const newPreview = useMemo(
        () => (form.data.logo ? URL.createObjectURL(form.data.logo) : null),
        [form.data.logo],
    );
    useEffect(() => () => {
        if (newPreview) URL.revokeObjectURL(newPreview);
    }, [newPreview]);

    const current = settings.logo_preview;
    const shown = newPreview
        ? { url: newPreview, name: form.data.logo!.name, size: form.data.logo!.size }
        : current && !form.data.remove_logo
          ? { url: current.url, name: current.name, size: current.size }
          : null;

    const choose = (file: File | undefined) => {
        if (!file) {
            return;
        }

        if (!ACCEPTED.includes(file.type)) {
            setClientError(t("settings.branding.wrong_type", "Choose a PNG, JPG or WebP image."));
            return;
        }

        if (file.size > MAX_BYTES) {
            setClientError(t("settings.branding.too_big", "The image must be 2 MB or smaller."));
            return;
        }

        setClientError(null);
        form.setData({ logo: file, remove_logo: false });
    };

    const error = clientError ?? errors.logo;

    return (
        <SettingsCard
            title={title}
            description={description}
            t={t}
            dirty={form.isDirty}
            processing={form.processing}
            recentlySuccessful={form.recentlySuccessful}
            onSave={() => {
                save();
                if (input.current) input.current.value = "";
            }}
            onDiscard={() => {
                discard();
                setClientError(null);
                if (input.current) input.current.value = "";
            }}
        >
            <FieldRow
                label={t("settings.branding.logo", "Logo")}
                help={t(
                    "settings.branding.logo_help",
                    "Shown in the admin sidebar, on the login page and as the browser tab icon. A square image of about 300 × 300 pixels looks best.",
                )}
            >
                <div
                    onDragOver={(event) => {
                        event.preventDefault();
                        setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(event) => {
                        event.preventDefault();
                        setDragging(false);
                        choose(event.dataTransfer.files[0]);
                    }}
                    className={cn(
                        "flex flex-col gap-4 rounded-xl border border-dashed p-4 transition-colors sm:flex-row sm:items-center",
                        dragging ? "border-primary bg-primary/5" : "border-border",
                        error && "border-destructive",
                    )}
                >
                    <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-[repeating-conic-gradient(var(--color-muted)_0%_25%,transparent_0%_50%)] bg-[length:16px_16px]">
                        {shown ? (
                            <img src={shown.url} alt="" className="size-full object-contain" />
                        ) : (
                            <ImageIcon className="size-8 text-muted-foreground" />
                        )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-3">
                        <div className="text-sm">
                            {shown ? (
                                <>
                                    <p className="truncate font-medium">{shown.name}</p>
                                    <p className="text-muted-foreground">
                                        {formatSize(shown.size)}
                                        {newPreview && ` · ${t("settings.branding.not_saved", "not saved yet")}`}
                                    </p>
                                </>
                            ) : (
                                <>
                                    <p className="font-medium">
                                        {form.data.remove_logo
                                            ? t("settings.branding.will_remove", "The logo will be removed when you save.")
                                            : t("settings.branding.no_logo", "No logo yet")}
                                    </p>
                                    <p className="text-muted-foreground">
                                        {t("settings.branding.drop", "Drag an image here, or choose a file.")}
                                    </p>
                                </>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()}>
                                <Upload />
                                {current || newPreview
                                    ? t("settings.branding.replace", "Upload a new logo")
                                    : t("settings.branding.upload", "Upload logo")}
                            </Button>
                            {newPreview && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        form.setData("logo", null);
                                        if (input.current) input.current.value = "";
                                    }}
                                >
                                    <X />
                                    {t("settings.branding.cancel_new", "Keep the current logo")}
                                </Button>
                            )}
                            {current && !newPreview && !form.data.remove_logo && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="text-destructive hover:text-destructive"
                                    onClick={() => form.setData("remove_logo", true)}
                                >
                                    <Trash2 />
                                    {t("settings.branding.remove", "Remove logo")}
                                </Button>
                            )}
                        </div>

                        <input
                            ref={input}
                            type="file"
                            accept={ACCEPTED.join(",")}
                            className="sr-only"
                            tabIndex={-1}
                            onChange={(event) => choose(event.target.files?.[0])}
                        />
                    </div>
                </div>

                <p className={cn("mt-2 text-xs", error ? "text-destructive" : "text-muted-foreground")}>
                    {error ?? t("settings.branding.formats", "PNG, JPG or WebP, up to 2 MB.")}
                </p>
            </FieldRow>
        </SettingsCard>
    );
}
