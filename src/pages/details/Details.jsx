import React, { useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import "./style.scss";

import useFetch from "../../hooks/useFetch";
import DetailsBanner from "./detailsBanner/DetailsBanner";
import Cast from "./cast/Cast";
import VideosSection from "./videosSection/VideosSection";
import Similar from "./carousels/Similar";
import Recommendation from "./carousels/Recommendation";

const Details = () => {
    const { mediaType, id } = useParams();
    const [bannerError, setBannerError] = useState(false);
    const valid =
        (mediaType === "movie" || mediaType === "tv") && /^\d+$/.test(id || "");
    const { data, loading } = useFetch(
        valid ? `/${mediaType}/${id}/videos` : null
    );
    const { data: credits, loading: creditsLoading } = useFetch(
        valid ? `/${mediaType}/${id}/credits` : null
    );

    if (!valid) return <Navigate to="/404" replace />;

    const youtube = (data?.results || []).filter(
        (v) => v.site === "YouTube" && v.key
    );
    const trailer =
        youtube.find((v) => v.type === "Trailer") ||
        youtube.find((v) => v.type === "Teaser") ||
        youtube[0];

    return (
        <div>
            <DetailsBanner video={trailer} crew={credits?.crew} onLoadError={setBannerError} />
            {!bannerError && (
                <>
                    <Cast data={credits?.cast} loading={creditsLoading} />
                    <VideosSection data={data} loading={loading} />
                    <Similar mediaType={mediaType} id={id} />
                    <Recommendation mediaType={mediaType} id={id} />
                </>
            )}
        </div>
    );
};

export default Details;
