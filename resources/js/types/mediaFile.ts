export interface MediaFile {
    file: File | null;
    name: string;
    size: number;
    type: string;
    previewUrl: string;
    initialValue?: MediaFile[];
}
