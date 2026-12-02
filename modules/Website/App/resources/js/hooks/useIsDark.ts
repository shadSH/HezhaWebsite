import { useEffect, useState } from "react";

/** True while the site is shown in dark mode (follows the <html class="dark"> switch). */
export function useIsDark() {
    const [dark, setDark] = useState(false);

    useEffect(() => {
        const root = document.documentElement;
        const update = () => setDark(root.classList.contains("dark"));
        update();

        const observer = new MutationObserver(update);
        observer.observe(root, {
            attributes: true,
            attributeFilter: ["class"],
        });

        return () => observer.disconnect();
    }, []);

    return dark;
}
