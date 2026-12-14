import { useEffect } from "react";

const useDocumentTitle = (title) => {
    useEffect(() => {
        document.title = title
            ? `${title} — DMDB`
            : "DMDB: One place to Fulfill Your Movie needs";
    }, [title]);
};

export default useDocumentTitle;
