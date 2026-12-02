import { Role } from "@/types/models/role";

export type Admin = {
    id: number;
    name: string;
    email: string;
    status: "active" | "inactive";
    role: Pick<Role, "id" | "name"> | null;
    created_at: string;
    /** The current admin may edit this admin (has all of their permissions). */
    can_manage: boolean;
    /** This row is the current admin. */
    is_self: boolean;
};
