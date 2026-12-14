import axios from "axios";

const BASE_URL = "https://api.themoviedb.org/3";
const TMDB_TOKEN = process.env.REACT_APP_TMDB_TOKEN;

const headers = {
    Authorization: "bearer " + TMDB_TOKEN,
};

// The phone network intermittently aborts connections
// (net::ERR_CONNECTION_ABORTED) even though the API host is
// reachable, and the home page fires many parallel calls at
// once — they surface as errors even though an immediate
// retry succeeds. So retry GETs automatically on network
// errors / timeouts (axios error with no response) with a
// short backoff. HTTP error responses (4xx/5xx) are real
// answers from the server and are never retried.
const RETRY_DELAYS_MS = [500, 1500];

const isRetryable = (err) => {
    if (!err || err.response) return false;
    // Never retry a deliberate cancellation.
    if (err.code === "ERR_CANCELED" || err.name === "CanceledError") {
        return false;
    }
    return true;
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const fetchDataFromApi = async (url, params) => {
    let lastErr;
    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
        try {
            const { data } = await axios.get(BASE_URL + url, {
                headers,
                params,
                timeout: 10000,
            });
            return data;
        } catch (err) {
            lastErr = err;
            if (attempt === RETRY_DELAYS_MS.length || !isRetryable(err)) {
                throw err;
            }
            await wait(RETRY_DELAYS_MS[attempt]);
        }
    }
    // Unreachable (the loop either returns or throws), but keeps
    // the control flow explicit. Callers always attach .catch
    // (e.g. useFetch's cancelled-flag guard), so a rejection
    // after unmount is handled, never unhandled.
    throw lastErr;
};
