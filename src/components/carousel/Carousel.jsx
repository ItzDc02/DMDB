import React, { useRef, useState, useEffect, useCallback } from "react";
import {
    BsFillArrowLeftCircleFill,
    BsFillArrowRightCircleFill,
} from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { yearOf } from "../../utils/format";

import ContentWrapper from "../contentWrapper/ContentWrapper";
import Img from "../lazyLoadImage/Img";
import PosterFallback from "../../assets/no-poster.png";
import ErrorMessage from "../errorMessage/ErrorMessage";
import WatchlistButton from "../watchlistButton/WatchlistButton";
import { BsStarFill } from "react-icons/bs";

import "./style.scss";

const Carousel = ({ data, loading, endpoint, title, error, onRetry }) => {
    const carouselContainer = useRef();
    const { url } = useSelector((state) => state.home);
    const navigate = useNavigate();

    const [canLeft, setCanLeft] = useState(false);
    const [canRight, setCanRight] = useState(false);
    const updateArrows = useCallback(() => {
        const el = carouselContainer.current;
        if (!el) return;
        setCanLeft(el.scrollLeft > 4);
        setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    }, []);
    useEffect(() => {
        const el = carouselContainer.current;
        if (!el) return undefined;
        updateArrows();
        el.addEventListener("scroll", updateArrows, { passive: true });
        window.addEventListener("resize", updateArrows);
        const timer = setTimeout(updateArrows, 500);
        return () => {
            el.removeEventListener("scroll", updateArrows);
            window.removeEventListener("resize", updateArrows);
            clearTimeout(timer);
        };
    }, [data, updateArrows]);

    const navigation = (dir) => {
        const container = carouselContainer.current;

        const scrollAmount =
            dir === "left"
                ? container.scrollLeft - (container.offsetWidth + 20)
                : container.scrollLeft + (container.offsetWidth + 20);

        container.scrollTo({
            left: scrollAmount,
            behavior: "smooth",
        });
    };

    if (!loading && !error && !data?.length) return null;

    const skItem = () => {
        return (
            <div className="skeletonItem">
                <div className="posterBlock skeleton"></div>
                <div className="textBlock">
                    <div className="title skeleton"></div>
                    <div className="date skeleton"></div>
                </div>
            </div>
        );
    };

    return (
        <div className="carousel">
            <ContentWrapper>
                {title && <div className="carouselTitle">{title}</div>}
                {canLeft && (
                    <button type="button" className="carouselLeftNav arrow" aria-label="Scroll left" onClick={() => navigation("left")}>
                        <BsFillArrowLeftCircleFill />
                    </button>
                )}
                {canRight && (
                    <button type="button" className="carouselRighttNav arrow" aria-label="Scroll right" onClick={() => navigation("right")}>
                        <BsFillArrowRightCircleFill />
                    </button>
                )}
                {!loading ? (
                    error ? (
                        <ErrorMessage onRetry={onRetry} />
                    ) : (
                        <div
                            className="carouselItems"
                            ref={carouselContainer}
                        >
                        {data?.map((item) => {
                            const posterUrl = item.poster_path
                                ? url.poster + item.poster_path
                                : PosterFallback;
                            const watchlistItem = {
                                id: item.id,
                                media_type:
                                    item.media_type || endpoint,
                                title: item.title || item.name,
                                poster_path: item.poster_path,
                                release_date:
                                    item.release_date ||
                                    item.first_air_date,
                                vote_average: item.vote_average,
                                genre_ids: item.genre_ids,
                                overview: item.overview,
                            };
                            return (
                                <div
                                    key={`${item.media_type || endpoint}-${item.id}`}
                                    className="carouselItem"
                                    role="link"
                                    tabIndex={0}
                                    aria-label={item.title || item.name}
                                    onClick={() =>
                                        navigate(
                                            `/${item.media_type || endpoint}/${
                                                item.id
                                            }`
                                        )
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            navigate(`/${item.media_type || endpoint}/${item.id}`);
                                        }
                                    }}
                                >
                                    <div className="posterBlock">
                                        <Img src={posterUrl} />
                                        <div className="watchlistWrap">
                                            <WatchlistButton
                                                item={watchlistItem}
                                            />
                                        </div>
                                        {item.overview && (
                                            <div className="overviewOverlay">
                                                {item.overview}
                                            </div>
                                        )}
                                    </div>
                                    <div className="textBlock">
                                        <span className="title">
                                            {item.title || item.name}
                                        </span>
                                        <span className="meta">
                                            {item.vote_average > 0 && (
                                                <span className="rating">
                                                    <BsStarFill />
                                                    {item.vote_average.toFixed(
                                                        1
                                                    )}
                                                </span>
                                            )}
                                            {yearOf(item.release_date || item.first_air_date) && (
                                                <span className="year">
                                                    {yearOf(item.release_date || item.first_air_date)}
                                                </span>
                                            )}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                        </div>
                    )
                ) : (
                    <div className="loadingSkeleton">
                        {skItem()}
                        {skItem()}
                        {skItem()}
                        {skItem()}
                        {skItem()}
                    </div>
                )}
            </ContentWrapper>
        </div>
    );
};

export default Carousel;
