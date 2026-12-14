import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { BsStarFill, BsPlayFill } from "react-icons/bs";
import "./style.scss";

import useFetch from "../../../hooks/useFetch";
import useSearchSuggestions from "../../../hooks/useSearchSuggestions";
import { fetchDataFromApi } from "../../../utils/api";

import ContentWrapper from "../../../components/contentWrapper/ContentWrapper";
import ErrorMessage from "../../../components/errorMessage/ErrorMessage";
import SearchSuggestions from "../../../components/searchSuggestions/SearchSuggestions";
import VideoPopup from "../../../components/videoPopup/VideoPopup";
import WatchlistButton from "../../../components/watchlistButton/WatchlistButton";
import Genres from "../../../components/genres/Genres";

const HeroBanner = () => {
  const [background, setBackground] = useState("");
  const [featured, setFeatured] = useState(null);
  const [trailerKey, setTrailerKey] = useState(null);
  const [videoId, setVideoId] = useState(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useFetch("/movie/upcoming");
  const { results: suggestions } = useSearchSuggestions(query);

  const pickedRef = useRef(false);
  useEffect(() => {
    if (!data?.results?.length || pickedRef.current) return;
    pickedRef.current = true;
    const pool = data.results.filter((item) => item.backdrop_path);
    const pick =
      pool[Math.floor(Math.random() * pool.length)] ||
      data.results[0] ||
      null;
    setFeatured(pick);
    // Backdrop size: TMDB "original" on every viewport.
    // The hero box is wide on desktop (~1920px) and a full-screen-height
    // portrait box on phones (~720x1560 device px), both showing a 16:9
    // still with object-fit: cover, so the image is upscaled to fill the
    // box: w1280 was ~1.5x on desktop and visibly soft, w500 was ~5.5x
    // and w780 still ~3.5x on phones. "original" is typically a
    // 1920x1080 still, upscaled only ~1.4x on phones and ~1x on
    // desktop, which reads properly sharp on both.
    // url.backdrop is "<base>w1280", so swap the size token.
    // Don't wait for the /configuration call either: if url.backdrop
    // hasn't loaded yet, use TMDB's standard image base (the same base
    // the config returns) so the download starts the moment
    // /movie/upcoming responds instead of after a second API round-trip.
    let next = "";
    if (pick?.backdrop_path) {
      next = "https://image.tmdb.org/t/p/original" + pick.backdrop_path;
    }
    setBackground(next);
    // Pre-warm the photo the moment its URL is known, so the download
    // starts before the <img> below even mounts.
    if (next) {
      const pre = new Image();
      pre.src = next;
    }
  }, [data]);

  // Load the featured title's trailer key so "Watch Trailer" can play it.
  useEffect(() => {
    if (!featured?.id) {
      setTrailerKey(null);
      return;
    }
    let cancelled = false;
    fetchDataFromApi(`/movie/${featured.id}/videos`)
      .then((res) => {
        if (cancelled) return;
        const youtube = (res.results || []).filter(
          (v) => v.site === "YouTube" && v.key
        );
        const trailer =
          youtube.find((v) => v.type === "Trailer") ||
          youtube.find((v) => v.type === "Teaser") ||
          youtube[0];
        setTrailerKey(trailer?.key || null);
      })
      .catch(() => {
        if (!cancelled) setTrailerKey(null);
      });
    return () => {
      cancelled = true;
    };
  }, [featured?.id]);

  const searchQueryHandler = (event) => {
    if (event.key === "Enter" && query.trim().length > 0) {
      setShowSuggestions(false);
      navigate(`/search/${encodeURIComponent(query.trim())}`);
    }
    if (event.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  const runSearch = () => {
    if (query.trim().length > 0) {
      setShowSuggestions(false);
      navigate(`/search/${encodeURIComponent(query.trim())}`);
    }
  };

  const onSuggestionSelect = (item) => {
    setShowSuggestions(false);
    navigate(`/${item.media_type}/${item.id}`);
  };

  return (
    <div className={`heroBanner ${!featured && !loading ? "heroCompact" : ""}`}>
      {/* The backdrop container always renders (over the #262626
          fallback colour), so the hero never reads as a black screen
          while the data loads. The photo itself is a plain eager
          <img> — not a lazy loader — with fetchpriority="high"
          (lowercase: React 18 passes it through as the attribute). */}
      <div className="backdrop-img">
        {background && (
          <img
            src={background}
            alt=""
            fetchpriority="high"
            decoding="async"
          />
        )}
      </div>

      <div className="opacity-layer"></div>
      <ContentWrapper>
        <div className="heroBannerContent">
          {featured && (
            <div className="featured">
              <span className="eyebrow">Featured Movie</span>
              <h1 className="title">{featured.title || featured.name}</h1>
              <div className="metaRow">
                {featured.vote_average >= 7 && (
                  <span className="match">
                    {Math.round(featured.vote_average * 10)}% Match
                  </span>
                )}
                {featured.vote_average > 0 && (
                  <span className="rating">
                    <BsStarFill />
                    {featured.vote_average.toFixed(1)}
                  </span>
                )}
                {featured.release_date && (
                  <span className="year">
                    {dayjs(featured.release_date).format("YYYY")}
                  </span>
                )}
                <Genres data={featured.genre_ids?.slice(0, 3)} />
              </div>
              {featured.overview && (
                <p className="overview">
                  {featured.overview.length > 220
                    ? `${featured.overview
                        .slice(0, 220)
                        .replace(/\s+\S*$/, "")}…`
                    : featured.overview}
                </p>
              )}
              <div className="actions">
                <button
                  type="button"
                  className={`trailerBtn ${
                    trailerKey ? "isReady" : "isUnavailable"
                  }`}
                  disabled={!trailerKey}
                  aria-disabled={!trailerKey}
                  title={trailerKey ? undefined : "Trailer unavailable"}
                  onClick={() => {
                    setVideoId(trailerKey);
                    setShowTrailer(true);
                  }}
                >
                  <BsPlayFill />
                  Watch Trailer
                </button>
                <button
                  type="button"
                  className="detailsBtn"
                  onClick={() => navigate(`/movie/${featured.id}`)}
                >
                  Details
                </button>
                <WatchlistButton
                  withLabel
                  item={{
                    id: featured.id,
                    media_type: "movie",
                    title: featured.title || featured.name,
                    poster_path: featured.poster_path,
                    release_date: featured.release_date,
                    vote_average: featured.vote_average,
                    genre_ids: featured.genre_ids,
                    overview: featured.overview,
                  }}
                />
              </div>
            </div>
          )}
          {!featured && (
            <>
              <span className="title">Welcome</span>
              <span className="subTitle">
                What Are We Watching Today?! Let's Explore!!
              </span>
            </>
          )}
          <div className="searchInput">
            <input
              type="text"
              placeholder="Search movies & TV shows"
              aria-label="Search movies and TV shows"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onKeyUp={searchQueryHandler}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() =>
                setTimeout(() => setShowSuggestions(false), 150)
              }
            />
            <button type="button" onClick={runSearch}>Search</button>
            {showSuggestions && suggestions.length > 0 && (
              <SearchSuggestions
                results={suggestions}
                onSelect={onSuggestionSelect}
              />
            )}
          </div>
          {!loading && error && <ErrorMessage onRetry={refetch} />}
        </div>
      </ContentWrapper>
      <VideoPopup
        show={showTrailer}
        setShow={setShowTrailer}
        videoId={videoId}
        setVideoId={setVideoId}
      />
    </div>
  );
};

export default HeroBanner;
