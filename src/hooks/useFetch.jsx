import { useEffect, useState } from "react";
import { fetchDataFromApi } from "../utils/api";
const useFetch = (url) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(null);
    const [error, setError] = useState(null);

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
            .catch(() => {
                if (cancelled) return;
                setLoading(false);
                setError("Something went wrong!");
            });
        return () => { cancelled = true; };
    }, [url]);

    return { data, loading, error };
};

export default useFetch;
