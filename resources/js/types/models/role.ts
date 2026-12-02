export type Role = {
    id: number;
    name: string;
    /** The super admin role: cannot be renamed, deleted or have its permissions edited. */
    is_protected?: boolean;
};
