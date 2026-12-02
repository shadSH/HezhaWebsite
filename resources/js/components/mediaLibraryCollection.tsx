import React, { useRef, useState } from "react";
import { ImageIcon, UploadIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MediaFile } from "@/types/mediaFile";

type Props = {
    name: string;
    initialValue?: MediaFile[];
    maxItems?: number;
    validationRules?: {
        accept?: string[];
        maxSizeInKB?: number;
    };
    validationErrors?: {
        errors?: string[];
    };
    onChange?: (files: MediaFile[]) => void;
};

export default function MediaLibraryCollection({
    name,
    initialValue = [],
    maxItems = 6,
    validationRules = {
        accept: ["image/png", "image/jpeg"],
        maxSizeInKB: 5120,
    },
    validationErrors,
    onChange,
}: Props) {
    const [files, setFiles] = useState<MediaFile[]>(initialValue);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFiles = (inputFiles: FileList | null) => {
        if (!inputFiles) return;

        const acceptedTypes = validationRules.accept ?? [];
        const maxKB = validationRules.maxSizeInKB ?? Infinity;
        const newFiles: MediaFile[] = [];

        Array.from(inputFiles).forEach((file) => {
            if (
                acceptedTypes.includes(file.type) &&
                file.size / 1024 <= maxKB
            ) {
                newFiles.push({
                    file,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    previewUrl: URL.createObjectURL(file),
                });
            }
        });

        if (maxItems === 1) {
            const updated = newFiles.slice(0, 1);
            setFiles(updated);
            onChange?.(updated);
        } else if (files.length + newFiles.length <= maxItems) {
            const updated = [...files, ...newFiles];
            setFiles(updated);
            onChange?.(updated);
        }
    };

    const removeFile = (index: number) => {
        const updated = [...files];
        updated.splice(index, 1);
        setFiles(updated);
        onChange?.(updated);
    };

    const clearFiles = () => {
        setFiles([]);
        onChange?.([]);
    };

    return (
        <div className="flex flex-col gap-2">
            <div
                className="border-input relative flex min-h-52 flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed p-4 text-center transition-colors cursor-pointer"
                onClick={() => inputRef.current?.click()}
            >
                <div className="flex flex-col items-center">
                    <div className="mb-2 flex size-11 items-center justify-center rounded-full border">
                        <ImageIcon className="size-4 opacity-60" />
                    </div>
                    <p className="text-sm font-medium">
                        {files.length >= maxItems
                            ? `Max ${maxItems} files reached`
                            : "Click or drop to upload PNG/JPEG"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Max size {validationRules.maxSizeInKB}KB
                    </p>
                    <Button type="button" variant="outline" className="mt-4">
                        <UploadIcon className="-ms-1 opacity-60" /> Select image
                    </Button>
                </div>
                <input
                    type="file"
                    accept={validationRules.accept?.join(",")}
                    className="hidden"
                    multiple
                    ref={inputRef}
                    onChange={(e) => handleFiles(e.target.files)}
                />
            </div>

            {validationErrors?.errors?.length ? (
                <div className="text-destructive mt-2 space-y-1 text-sm">
                    {validationErrors.errors.map((err, i) => (
                        <p key={i}>{err}</p>
                    ))}
                </div>
            ) : null}

            {files.length > 0 && (
                <div className="space-y-2">
                    {files.map((file, index) => (
                        <div
                            key={index}
                            className="bg-background flex items-center justify-between gap-2 rounded-lg border p-2"
                        >
                            <div className="flex items-center gap-3 overflow-hidden">
                                <img
                                    src={file.previewUrl}
                                    alt={file.name}
                                    className="size-10 rounded object-cover"
                                />
                                <div>
                                    <p className="text-sm">{file.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {(file.size / 1024).toFixed(2)} KB
                                    </p>
                                </div>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="hover:text-destructive"
                                onClick={() => removeFile(index)}
                            >
                                <XIcon className="size-4" />
                            </Button>
                        </div>
                    ))}

                    {/* Remove all files button */}
                    {files.length > 1 && (
                        <div>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={clearFiles}
                            >
                                Remove all files
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
