import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import InfiniteScroll from "react-infinite-scroll-component";

import "./style.scss";

import { fetchDataFromApi } from "../../utils/api";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import MovieCard from "../../components/movieCard/MovieCard";
import Spinner from "../../components/spinner/Spinner";
import ErrorMessage from "../../components/errorMessage/ErrorMessage";
import useDocumentTitle from "../../utils/useDocumentTitle";

const SearchResult = () => {
    const [data, setData] = useState(null);
    const [pageNum, setPageNum] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const { query } = useParams();
    useDocumentTitle(query ? `Search: ${query}` : "Search");
    const requestRef = useRef(0);
    const nextPageInFlight = useRef(false);
    const [nextPageError, setNextPageError] = useState(false);
    const [reloadCount, setReloadCount] = useState(0);

    const fetchNextPageData = () => {
        if (nextPageInFlight.current || nextPageError) return;
        nextPageInFlight.current = true;
        const requestId = requestRef.current;
        const pageToFetch = pageNum;
        fetchDataFromApi("/search/multi", { query, page: pageToFetch })
            .then((res) => {
                if (requestRef.current !== requestId) return;
                setData((prev) => {
                    if (!prev?.results) return res;
                    const seen = new Set(
                        prev.results.map((i) => `${i.media_type}-${i.id}`)
                    );
                    const fresh = (res.results || []).filter(
                        (i) => !seen.has(`${i.media_type}-${i.id}`)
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
        const requestId = ++requestRef.current;
        nextPageInFlight.current = false;
        setNextPageError(false);
        setPageNum(1);
        setLoading(true);
        setError(false);
        fetchDataFromApi("/search/multi", { query, page: 1 })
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
    }, [query, reloadCount]);

    return (
        <div className="searchResultsPage">
            {loading && (<ContentWrapper><div className="content skeletonGrid" aria-hidden="true">
                        {Array.from({ length: 10 }).map((_, i) => (
                            <div key={i} className="movieCard">
                                <div className="posterBlock skeleton"></div>
                                <div className="textBlock">
                                    <span className="title skeleton">&nbsp;</span>
                                </div>
                            </div>
                        ))}
                    </div></ContentWrapper>)}
            {!loading && error && (
                <ContentWrapper>
                    <div className="pageTitle">
                        Search results for{" "}
                        <span className="query">&apos;{query}&apos;</span>
                    </div>
                    <ErrorMessage onRetry={() => setReloadCount((c) => c + 1)} />
                </ContentWrapper>
            )}
            {!loading && !error && (
                <ContentWrapper>
                    {data?.results?.some((i) => i.media_type !== "person") ? (
                        <>
                            <div className="pageTitle">
                                Search results for{" "}
                                <span className="query">&apos;{query}&apos;</span>
                            </div>
                            <InfiniteScroll
                                className="content"
                                dataLength={data?.results?.length || []}
                                next={fetchNextPageData}
                                hasMore={!nextPageError && pageNum <= (data?.total_pages || 0)}
                                loader={<Spinner />}
                            >
                                {data?.results.map((item) => {
                                    if (item.media_type === "person") return null;
                                    return (
                                        <MovieCard
                                            key={`${item.media_type}-${item.id}`}
                                            data={item}
                                            fromSearch={true}
                                        />
                                    );
                                })}
                            </InfiniteScroll>
                        </>
                    ) : (
                        <span className="resultNotFound">
                            No results for &apos;{query}&apos;. Try a
                            different title.
                        </span>
                    )}
                </ContentWrapper>
            )}
        </div>
    );
};

export default SearchResult;
