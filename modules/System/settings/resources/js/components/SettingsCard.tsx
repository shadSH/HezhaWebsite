import type { TFunction } from "i18next";
import { CheckCircle2, Loader2, Save, Undo2 } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
    title: string;
    description: string;
    t: TFunction;
    dirty: boolean;
    processing: boolean;
    recentlySuccessful: boolean;
    onSave: () => void;
    onDiscard: () => void;
    children: ReactNode;
}

/**
 * One settings section: its fields, and a footer with that section's own
 * Save / Discard buttons (each section is saved on its own).
 */
export function SettingsCard({
    title,
    description,
    t,
    dirty,
    processing,
    recentlySuccessful,
    onSave,
    onDiscard,
    children,
}: Props) {
    return (
        <Card className="@container gap-0 overflow-hidden py-0">
            <div className="border-b px-6 py-5">
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </div>

            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    onSave();
                }}
            >
                <div className="divide-y px-6">{children}</div>

                <div
                    className={cn(
                        "flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4 transition-colors",
                        dirty ? "bg-amber-500/5" : "bg-muted/30",
                    )}
                >
                    <p className="flex items-center gap-2 text-sm" aria-live="polite">
                        {dirty ? (
                            <>
                                <span className="size-2 rounded-full bg-amber-500" />
                                <span className="font-medium">
                                    {t("settings.page.unsaved", "You have unsaved changes")}
                                </span>
                            </>
                        ) : recentlySuccessful ? (
                            <>
                                <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                                <span className="text-muted-foreground">
                                    {t("settings.page.saved", "Saved")}
                                </span>
                            </>
                        ) : (
                            <span className="text-muted-foreground">
                                {t("settings.page.no_changes", "No unsaved changes")}
                            </span>
                        )}
                    </p>

                    <div className="flex items-center gap-2">
                        {dirty && (
                            <Button type="button" variant="ghost" onClick={onDiscard} disabled={processing}>
                                <Undo2 />
                                {t("settings.page.discard", "Discard")}
                            </Button>
                        )}
                        <Button type="submit" disabled={!dirty || processing}>
                            {processing ? <Loader2 className="animate-spin" /> : <Save />}
                            {t("settings.page.save", "Save changes")}
                        </Button>
                    </div>
                </div>
            </form>
        </Card>
    );
}

/**
 * A field: label and help text on the left, the input on the right.
 */
export function FieldRow({
    label,
    help,
    htmlFor,
    children,
}: {
    label: string;
    help?: ReactNode;
    htmlFor?: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-3 py-6 @2xl:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] @2xl:gap-8">
            <div className="space-y-1">
                <label htmlFor={htmlFor} className="text-sm font-medium">
                    {label}
                </label>
                {help && <p className="text-sm text-muted-foreground">{help}</p>}
            </div>
            <div className="min-w-0">{children}</div>
        </div>
    );
}
