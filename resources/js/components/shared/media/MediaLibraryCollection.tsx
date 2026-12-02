import React, { useRef, useState } from "react";
import { MediaFile } from "@/types/mediaFile";
import { cn } from "@/lib/utils";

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
    onChange?: (files: MediaFile[]) => void; // ✅ for passing back to parent
};

export const MediaLibraryCollection: React.FC<Props> = ({
    name,
    initialValue = [],
    maxItems = 3,
    validationRules = {
        accept: ["image/png", "image/jpeg"],
        maxSizeInKB: 1024,
    },
    validationErrors,
    onChange,
}) => {
    const [files, setFiles] = useState<MediaFile[]>(initialValue);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFiles = (inputFiles: FileList | null) => {
        if (!inputFiles) return;

        const newFiles: MediaFile[] = [];

        Array.from(inputFiles).forEach((file) => {
            if (
                validationRules.accept?.includes(file.type) &&
                file.size / 1024 <= (validationRules.maxSizeInKB ?? Infinity)
            ) {
                const url = URL.createObjectURL(file);
                newFiles.push({
                    file,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    previewUrl: url,
                });
            }
        });

        if (files.length + newFiles.length <= maxItems) {
            const updatedFiles = [...files, ...newFiles];
            setFiles(updatedFiles);
            onChange?.(updatedFiles); // ✅ send to parent
        }
    };

    const removeFile = (index: number) => {
        const updated = [...files];
        updated.splice(index, 1);
        setFiles(updated);
        onChange?.(updated); // ✅ update form data
    };

    return (
        <div className="w-full space-y-4">
            <div className="space-y-3">
                {files.map((file, index) => (
                    <div
                        key={index}
                        className="flex flex-col sm:flex-row items-center gap-3 p-3 border rounded-xl bg-muted"
                    >
                        <img
                            src={
                                file.type.includes("image")
                                    ? file.previewUrl
                                    : "/file-icons/pdf-icon.svg"
                            }
                            alt={file.name}
                            className="w-16 h-16 object-cover rounded-md"
                        />

                        <div className="w-full flex-1">
                            <input
                                type="text"
                                value={file.name}
                                onChange={(e) => {
                                    const updated = [...files];
                                    updated[index].name = e.target.value;
                                    setFiles(updated);
                                    onChange?.(updated);
                                }}
                                className="w-full px-3 py-1.5 text-sm border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                                {(file.size / 1024).toFixed(2)} KB
                            </p>
                        </div>

                        <button
                            onClick={() => removeFile(index)}
                            className="text-muted-foreground hover:text-destructive text-lg"
                        >
                            &times;
                        </button>
                    </div>
                ))}
            </div>

            <div
                onClick={() => inputRef.current?.click()}
                className={cn(
                    "w-full text-center cursor-pointer border-2 border-dashed border-border p-4 rounded-lg text-sm text-muted-foreground transition hover:bg-accent",
                    files.length >= maxItems &&
                        "opacity-50 pointer-events-none",
                )}
            >
                {files.length >= maxItems
                    ? `Max ${maxItems} files reached`
                    : "Click or drag to upload PNG/JPEG"}
            </div>

            <input
                type="file"
                multiple
                accept={validationRules.accept?.join(",")}
                className="hidden"
                ref={inputRef}
                onChange={(e) => handleFiles(e.target.files)}
            />

            {validationErrors?.errors?.length ? (
                <div className="mt-2 text-sm text-destructive space-y-1">
                    {validationErrors.errors.map((err, i) => (
                        <p key={i}>{err}</p>
                    ))}
                </div>
            ) : null}
        </div>
    );
};
