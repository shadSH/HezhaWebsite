import { MediaFile } from "@/types/mediaFile";
import { MediaMeta } from "@/types/mediaMeta";

export function generateInitialMediaFiles(
    data: MediaMeta | MediaMeta[] | null,
): MediaFile[] {
    if (!data) return [];

    const array = Array.isArray(data) ? data : [data];

    return array
        .filter((item) => !!item?.url)
        .map((item) => ({
            file: null,
            name: item.name ?? item.url.split("/").pop() ?? "image.jpg",
            size: item.size ?? 0,
            type: item.type ?? "image/*",
            previewUrl: item.url,
        }));
}
