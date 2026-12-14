import dayjs from "dayjs";

// Year label for a TMDB date string, or "" when missing/invalid —
// dayjs(undefined).format("YYYY") is the literal text "Invalid Date",
// which used to render on cards with no release date.
export const yearOf = (date) => {
    if (!date) return "";
    const parsed = dayjs(date);
    return parsed.isValid() ? parsed.format("YYYY") : "";
};
