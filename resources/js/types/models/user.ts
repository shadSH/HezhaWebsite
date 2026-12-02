import { MediaMeta } from "@/types/mediaMeta";
import { Role } from "@/types/models/role";

export type User = {
    id: number;
    name: string;
    email: string;
    status: string;
    role: Role;
    visibility: string;
    format: string;
    featured_image: File[];
    featured_image_preview: MediaMeta | null;
};
