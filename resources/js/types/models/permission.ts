export type Permission = {
    id: number;
    name: string;
    /** Used by the code: cannot be renamed or deleted. */
    is_built_in?: boolean;
};
