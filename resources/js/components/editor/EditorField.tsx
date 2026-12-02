"use client";

import { useEffect, useRef, useState } from "react";
import { SerializedEditorState } from "lexical";
import { Editor as BaseEditor } from "@/components/blocks/editor-x/editor";
import { getEmptyEditorState } from "@/utils/editor";

type Props = {
    value?: string;
    onChange?: (value: SerializedEditorState) => void;
    setData: (key: string, value: string) => void;
    name: string;
    error?: string;
    maxLength?: number;
};

const getEmptyState = getEmptyEditorState;

export function EditorField({
    value,
    setData,
    name,
    error,
    onChange,
    maxLength,
}: Props) {
    const initialized = useRef(false);
    const [editorState, setEditorState] = useState<SerializedEditorState>(
        () => {
            try {
                return value ? JSON.parse(value) : getEmptyState();
            } catch {
                return getEmptyState();
            }
        },
    );

    useEffect(() => {
        // Avoid reinitializing editor state after mount
        if (!initialized.current) {
            initialized.current = true;
        }
    }, []);

    const handleEditorChange = (state: SerializedEditorState) => {
        const serialized = JSON.stringify(state);
        setEditorState(state);
        setData(name, serialized);
        onChange?.(state);
    };

    return (
        <div>
            <BaseEditor
                editorSerializedState={editorState}
                onSerializedChange={handleEditorChange}
                maxLength={maxLength}
            />
            {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
        </div>
    );
}
