import { router } from "@inertiajs/react";
import { useEffect, useRef } from "react";

/**
 * Asks for confirmation before leaving the page (link, back button, closing
 * the tab) while `dirty` is true. Form submissions are not affected.
 */
export function useUnsavedChangesWarning(dirty: boolean, message: string) {
    const dirtyRef = useRef(dirty);
    dirtyRef.current = dirty;

    useEffect(() => {
        const removeListener = router.on("before", (event) => {
            if (
                dirtyRef.current &&
                event.detail.visit.method === "get" &&
                !window.confirm(message)
            ) {
                event.preventDefault();
            }
        });

        const onBeforeUnload = (event: BeforeUnloadEvent) => {
            if (dirtyRef.current) {
                event.preventDefault();
            }
        };

        window.addEventListener("beforeunload", onBeforeUnload);

        return () => {
            removeListener();
            window.removeEventListener("beforeunload", onBeforeUnload);
        };
    }, [message]);
}
