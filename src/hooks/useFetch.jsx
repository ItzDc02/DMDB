import { useEffect, useState, useCallback } from "react";
import { fetchDataFromApi } from "../utils/api";
const useFetch = (url) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(null);
    const [error, setError] = useState(null);
    const [reloadCount, setReloadCount] = useState(0);
    const refetch = useCallback(() => setReloadCount((c) => c + 1), []);

    useEffect(() => {
        if (!url) {
            setLoading(false);
            return undefined;
        }
        let cancelled = false;
        setLoading("loading...");
        setData(null);
        setError(null);

        fetchDataFromApi(url)
            .then((res) => {
                if (cancelled) return;
                setLoading(false);
                setData(res);
            })
            .catch((err) => {
                if (cancelled) return;
                setLoading(false);
                setError(
                    err?.response?.status === 404
                        ? "not-found"
                        : "Something went wrong!"
                );
            });
        return () => { cancelled = true; };
    }, [url, reloadCount]);

    return { data, loading, error, refetch };
};

export default useFetch;
