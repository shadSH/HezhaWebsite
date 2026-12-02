"use client";

import { SharedData } from "@/types";
import { router, usePage } from "@inertiajs/react";
import { useEffect, useRef } from "react";
import { toast, Toaster } from "sonner";
// Toast container for use in layout
export function ToastContainer() {
    return <Toaster position="top-right" richColors closeButton />;
}

// Hook for flash messages and error handling
export function useToastNotification() {
    const { props } = usePage<SharedData>();

    // Track which field errors have already been toasted
    const shownFieldErrors = useRef<Set<string>>(new Set());
    // Show flash messages
    useEffect(() => {
        if (props.flash?.success) toast.success(props.flash.success);
        if (props.flash?.error) toast.error(props.flash.error);
        if (props.flash?.info) toast.info(props.flash.info);
    }, [props.flash]);

    // Show field validation errors (422 from props)
    useEffect(() => {
        if (props.errors && typeof props.errors === "object") {
            // Reset the set when new errors come in
            shownFieldErrors.current = new Set();

            Object.entries(props.errors).forEach(([field, message]) => {
                shownFieldErrors.current.add(field);
                toast.error(message as string);
            });
        }
    }, [props.errors]);

    // Request failures. Validation errors are not failures: they come back as
    // props.errors (handled above) and fire Inertia's "error" event, so only
    // HTTP errors and network errors are reported here.
    useEffect(() => {
        const removeHttpListener = router.on("httpException", (event) => {
            const { status, data } = event.detail.response;
            let message = "";

            try {
                // JSON errors carry a message; HTML error pages do not.
                message = String(JSON.parse(data)?.message ?? "");
            } catch {
                message = "";
            }

            if (status === 401 || status === 419) {
                toast.error("Your session has expired. Please log in again.");
            } else if (status === 403) {
                toast.error(
                    message || "You do not have permission to perform this action.",
                );
            } else if (status === 404) {
                toast.error("The requested resource was not found.");
            } else if (status === 429) {
                toast.error("Too many requests. Please try again later.");
            } else if (status >= 500) {
                toast.error("A server error occurred. Please try again later.");
            } else if (status >= 400) {
                toast.error(message || "An error occurred. Please try again.");
            }
        });

        const removeNetworkListener = router.on("networkError", () => {
            toast.error(
                "Network error. Please check your connection and try again.",
            );
        });

        return () => {
            removeHttpListener();
            removeNetworkListener();
        };
    }, []);

    useEffect(() => {
        shownFieldErrors.current = new Set(); // reset when page props change
    }, [props.component]);

    return null;
}
