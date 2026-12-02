export type Category = {
    id: number;
    name: Record<string, string>;
    slug: string;
    parent?: {
        id: number;
        name: Record<string, string>;
    };
    children?: Category[];
    created_at: string;
};
