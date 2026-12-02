import type { FormDataType } from "@inertiajs/core";
import { useForm } from "@inertiajs/react";
import { useCallback, useEffect } from "react";
import { route } from "ziggy-js";
import type { SectionId } from "./sections";

/**
 * Form state for one settings section: saves to PUT /system/settings/{section},
 * reports unsaved changes to the page and saves on Ctrl/Cmd + S.
 */
export function useSectionForm<T extends FormDataType<T>>(
    section: SectionId,
    initial: T,
    {
        onDirtyChange,
        withFiles = false,
    }: {
        onDirtyChange: (dirty: boolean) => void;
        /** Send as multipart (file uploads). Starts the form over after saving. */
        withFiles?: boolean;
    },
) {
    const form = useForm<T>(initial);
    const { isDirty } = form;

    useEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange]);

    const save = useCallback(() => {
        if (!form.isDirty || form.processing) {
            return;
        }

        const url = route("system.settings.update", { section });
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                if (withFiles) {
                    // The uploaded file now shows as the current one: clear the picker.
                    form.reset();
                } else {
                    // What was just saved is the new starting point.
                    form.setDefaults();
                }

                form.clearErrors();
            },
        };

        if (withFiles) {
            // PHP only reads multipart bodies on POST, so the PUT is spoofed.
            form.transform((data) => ({ ...data, _method: "put" }));
            form.post(url, { ...options, forceFormData: true });
        } else {
            form.put(url, options);
        }
    }, [form, section, withFiles]);

    const discard = useCallback(() => {
        form.reset();
        form.clearErrors();
    }, [form]);

    // Ctrl/Cmd + S saves the open section.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
                event.preventDefault();
                save();
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [save]);

    return { form, save, discard, errors: form.errors as Record<string, string | undefined> };
}
