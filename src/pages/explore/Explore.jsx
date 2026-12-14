import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useSearchParams, Navigate } from "react-router-dom";
import InfiniteScroll from "react-infinite-scroll-component";
import Select from "react-select";

import "./style.scss";

import useFetch from "../../hooks/useFetch";
import { fetchDataFromApi } from "../../utils/api";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import MovieCard from "../../components/movieCard/MovieCard";
import Spinner from "../../components/spinner/Spinner";
import ErrorMessage from "../../components/errorMessage/ErrorMessage";

// TMDB discover sort keys differ per media type: movies use
// primary_release_date/original_title, TV uses
// first_air_date/original_name. Sending movie keys for TV made
// release-date/title sorting silently broken there.
const sortbyDataFor = (mediaType) => [
    { value: "popularity.desc", label: "Popularity Descending" },
    { value: "popularity.asc", label: "Popularity Ascending" },
    { value: "vote_average.desc", label: "Rating Descending" },
    { value: "vote_average.asc", label: "Rating Ascending" },
    {
        value:
            mediaType === "tv"
                ? "first_air_date.desc"
                : "primary_release_date.desc",
        label: "Release Date Descending",
    },
    {
        value:
            mediaType === "tv"
                ? "first_air_date.asc"
                : "primary_release_date.asc",
        label: "Release Date Ascending",
    },
    {
        value: mediaType === "tv" ? "original_name.asc" : "original_title.asc",
        label: "Title (A-Z)",
    },
];

const Explore = () => {
    const [data, setData] = useState(null);
    const [pageNum, setPageNum] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [genre, setGenre] = useState(null);
    const [sortby, setSortby] = useState(null);
    const { mediaType } = useParams();
    const [searchParams] = useSearchParams();
    // Deep link from the home genre chips: /explore/movie?genre=28
    const genreParam = searchParams.get("genre");

    const { data: genresData } = useFetch(`/genre/${mediaType}/list`);
    const filtersRef = useRef({});
    const requestRef = useRef(0);
    const nextPageInFlight = useRef(false);
    const [nextPageError, setNextPageError] = useState(false);

    const fetchInitialData = useCallback(() => {
        const requestId = ++requestRef.current;
        nextPageInFlight.current = false;
        setNextPageError(false);
        setLoading(true);
        setError(false);
        fetchDataFromApi(`/discover/${mediaType}`, { ...filtersRef.current })
            .then((res) => {
                if (requestRef.current !== requestId) return;
                setData(res);
                setPageNum(2);
                setLoading(false);
            })
            .catch(() => {
                if (requestRef.current !== requestId) return;
                setError(true);
                setLoading(false);
            });
    }, [mediaType]);

    const fetchNextPageData = () => {
        if (nextPageInFlight.current || nextPageError) return;
        nextPageInFlight.current = true;
        const requestId = requestRef.current;
        const pageToFetch = pageNum;
        fetchDataFromApi(`/discover/${mediaType}`, {
            ...filtersRef.current,
            page: pageToFetch,
        })
            .then((res) => {
                if (requestRef.current !== requestId) return;
                setData((prev) => {
                    if (!prev?.results) return res;
                    const seen = new Set(prev.results.map((i) => i.id));
                    const fresh = (res.results || []).filter(
                        (i) => !seen.has(i.id)
                    );
                    return { ...prev, results: [...prev.results, ...fresh] };
                });
                setPageNum(pageToFetch + 1);
            })
            .catch(() => {
                if (requestRef.current === requestId) setNextPageError(true);
            })
            .finally(() => {
                nextPageInFlight.current = false;
            });
    };

    useEffect(() => {
        filtersRef.current = {};
        if (genreParam && /^\d+$/.test(genreParam)) {
            filtersRef.current.with_genres = genreParam;
        }
        setData(null);
        setPageNum(1);
        setSortby(null);
        setGenre(null);
        fetchInitialData();
    }, [mediaType, genreParam, fetchInitialData]);

    // Once the genre list loads, reflect the deep-linked genre in the
    // filter dropdown so it matches the applied filter.
    useEffect(() => {
        if (genreParam && genresData?.genres) {
            const matched = genresData.genres.filter(
                (g) => String(g.id) === genreParam
            );
            if (matched.length > 0) {
                setGenre(matched);
            }
        }
    }, [genreParam, genresData]);

    const onChange = (selectedItems, action) => {
        if (action.name === "sortby") {
            setSortby(selectedItems);
            if (action.action !== "clear") {
                filtersRef.current.sort_by = selectedItems.value;
            } else {
                delete filtersRef.current.sort_by;
            }
        }

        if (action.name === "genres") {
            setGenre(selectedItems);
            if (selectedItems?.length) {
                filtersRef.current.with_genres = selectedItems
                    .map((g) => g.id)
                    .join(",");
            } else {
                delete filtersRef.current.with_genres;
            }
        }

        setPageNum(1);
        fetchInitialData();
    };

    if (mediaType !== "movie" && mediaType !== "tv") {
        return <Navigate to="/404" replace />;
    }

    return (
        <div className="explorePage">
            <ContentWrapper>
                <div className="pageHeader">
                    <div className="pageTitle">
                        {mediaType === "tv"
                            ? "Explore TV Shows"
                            : "Explore Movies"}
                    </div>
                    <div className="filters">
                        <Select
                            isMulti
                            name="genres"
                            value={genre}
                            closeMenuOnSelect={false}
                            options={genresData?.genres}
                            getOptionLabel={(option) => option.name}
                            getOptionValue={(option) => option.id}
                            onChange={onChange}
                            placeholder="Select genres"
                            className="react-select-container genresDD"
                            classNamePrefix="react-select"
                        />
                        <Select
                            name="sortby"
                            value={sortby}
                            options={sortbyDataFor(mediaType)}
                            onChange={onChange}
                            isClearable={true}
                            placeholder="Sort by"
                            className="react-select-container sortbyDD"
                            classNamePrefix="react-select"
                        />
                    </div>
                </div>
                {loading && <Spinner initial={true} />}
                {!loading && error && <ErrorMessage />}
                {!loading && !error && (
                    <>
                        {data?.results?.length > 0 ? (
                            <InfiniteScroll
                                className="content"
                                dataLength={data?.results?.length || []}
                                next={fetchNextPageData}
                                hasMore={!nextPageError && pageNum <= (data?.total_pages || 0)}
                                loader={<Spinner />}
                            >
                                {data?.results?.map((item) => {
                                    if (item.media_type === "person") return null;
                                    return (
                                        <MovieCard
                                            key={`${mediaType}-${item.id}`}
                                            data={item}
                                            mediaType={mediaType}
                                        />
                                    );
                                })}
                            </InfiniteScroll>
                        ) : (
                            <span className="resultNotFound">
                                Sorry, Results not found!
                            </span>
                        )}
                    </>
                )}
            </ContentWrapper>
        </div>
    );
};

export default Explore;
