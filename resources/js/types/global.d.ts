// global.d.ts
import "@inertiajs/react";

declare module "@inertiajs/react" {
    export interface PageProps {
        flash?: {
            success?: string | null;
            error?: string | null;
            info?: string | null;
            warning?: string | null;
        };
        auth?: {
            user?: {
                id: number;
                name: string;
                email: string;
            };
        };
    }
}
