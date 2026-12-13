import { useCallback, useEffect, useRef, useState } from "react";
import API, { errorMessage } from "../services/api";

// Loads a GET endpoint and reloads when the URL or parameters change
export default function useFetch(url, params) {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const latest = useRef(0);
    const key = JSON.stringify(params || {});

    const reload = useCallback(async () => {
        const request = ++latest.current;
        setLoading(true);
        setError("");
        try {
            const response = await API.get(url, { params: JSON.parse(key) });
            // A slow, outdated search result must not replace a newer one
            if (request === latest.current) setData(response.data);
        } catch (err) {
            if (request === latest.current) setError(errorMessage(err, "Unable to load data."));
        } finally {
            if (request === latest.current) setLoading(false);
        }
    }, [url, key]);

    useEffect(() => {
        reload();
    }, [reload]);

    return { data, error, loading, reload };
}
