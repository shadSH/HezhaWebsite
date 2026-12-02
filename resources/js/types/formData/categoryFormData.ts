export type CategoryFormData = {
    id: number;
    name: {
        en: string;
        ar: string;
        ku: string;
    };
    parent_id: number | null;
};
