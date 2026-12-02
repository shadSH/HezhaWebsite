import { SerializedEditorState } from "lexical";

export const getEmptyEditorState = (): SerializedEditorState =>
    ({
        root: {
            type: "root",
            children: [
                {
                    type: "paragraph",
                    children: [
                        {
                            type: "text",
                            text: "",
                            format: 0,
                            detail: 0,
                            mode: "normal",
                            style: "",
                            version: 1,
                        },
                    ],
                    direction: null,
                    format: "",
                    indent: 0,
                    version: 1,
                },
            ],
            direction: null,
            format: "",
            indent: 0,
            version: 1,
        },
    }) as unknown as SerializedEditorState;
