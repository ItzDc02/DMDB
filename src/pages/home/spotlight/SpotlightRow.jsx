import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { yearOf } from "../../../utils/format";
import { BsStarFill } from "react-icons/bs";

import "./style.scss";
import ContentWrapper from "../../../components/contentWrapper/ContentWrapper";
import Img from "../../../components/lazyLoadImage/Img";
import ErrorMessage from "../../../components/errorMessage/ErrorMessage";
import RowArrows from "../../../components/rowArrows/RowArrows";

import useFetch from "../../../hooks/useFetch";

// Wide landscape spotlight cards: backdrop art with the title and rating
// overlaid, instead of another portrait-poster row.
const SpotlightRow = () => {
    const { url } = useSelector((state) => state.home);
    const rowRef = useRef(null);
    const navigate = useNavigate();

    const { data, loading, error, refetch } = useFetch("/movie/now_playing");

    const items =
        data?.results?.filter((item) => item.backdrop_path).slice(0, 10) ||
        [];

    return (
        <div className="spotlightRow">
            <ContentWrapper>
                <span className="carouselTitle">Now Playing in Cinemas</span>
                {loading ? (
                    <div className="spotlightSkeleton">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="skeletonItem">
                                <div className="spotlightCard skeleton"></div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <ErrorMessage onRetry={refetch} />
                ) : (
                    <div className="spotlightRowWrap">
                        <RowArrows targetRef={rowRef} />
                        <div className="spotlightItems" ref={rowRef}>
                        {items.map((item) => (
                            <div
                                key={item.id}
                                className="spotlightCard"
                                role="link"
                                tabIndex={0}
                                aria-label={item.title || item.name}
                                onClick={() => navigate(`/movie/${item.id}`)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        navigate(`/movie/${item.id}`);
                                    }
                                }}
                            >
                                <Img
                                    src={url.backdrop + item.backdrop_path}
                                />
                                <div className="spotlightInfo">
                                    <span className="spotlightTitle">
                                        {item.title || item.name}
                                    </span>
                                    <span className="spotlightMeta">
                                        {item.vote_average > 0 && (
                                            <span className="rating">
                                                <BsStarFill />
                                                {item.vote_average.toFixed(1)}
                                            </span>
                                        )}
                                        {yearOf(item.release_date) && (
                                            <span className="year">
                                                {yearOf(item.release_date)}
                                            </span>
                                        )}
                                    </span>
                                </div>
                            </div>
                        ))}
                        </div>
                    </div>
                )}
            </ContentWrapper>
        </div>
    );
};

export default SpotlightRow;
