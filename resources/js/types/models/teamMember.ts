export type TeamMember = {
    id: number;
    name: {
        en: string;
        ku: string;
        ar: string;
    };
    title: {
        en: string;
        ku: string;
        ar: string;
    };
    bio?: {
        en: string;
        ku: string;
        ar: string;
    };
    team_type: "executive" | "advisors" | "scientific";
    team_type_label: string;
    status: boolean;
    image_url?: string;
    image_thumb_url?: string;
    created_at: string;
    updated_at: string;
};

export type TeamType = {
    value: string;
    label: string;
};
