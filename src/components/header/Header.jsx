import React, { useState, useEffect, useCallback, useRef } from "react";
import { HiOutlineSearch } from "react-icons/hi";
import { SlMenu } from "react-icons/sl";
import { VscChromeClose } from "react-icons/vsc";
import { useNavigate, useLocation, useNavigationType } from "react-router-dom";

import "./style.scss";

import ContentWrapper from "../contentWrapper/ContentWrapper";
import SearchSuggestions from "../searchSuggestions/SearchSuggestions";
import useSearchSuggestions from "../../hooks/useSearchSuggestions";

const Header = () => {
  const [show, setShow] = useState("top");
  // Scroll position lives in a ref, not state: the old state version
  // re-rendered the header (and re-subscribed the scroll listener) on
  // every scroll tick, which made scrolling visibly choppy on phones.
  const lastScrollY = useRef(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const mobileMenuRef = useRef(false);
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const showSearchRef = useRef(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
  const searchInputRef = useRef(null);
  const { results: suggestions } = useSearchSuggestions(query);

  useEffect(() => {
    // New pages start at the top; Back/Forward (POP) keeps the
    // browser's scroll position instead of jumping to the top.
    if (navigationType !== "POP") window.scrollTo(0, 0);
    setMobileMenu(false);
    setShowSearch(false);
    setShowSuggestions(false);
  }, [location, navigationType]);

  const controlNavbar = useCallback(() => {
    if (window.scrollY > 200) {
      if (window.scrollY > lastScrollY.current && !mobileMenuRef.current && !showSearchRef.current) {
        setShow("hide");
      } else {
        setShow("show");
      }
    } else {
      setShow("top");
    }
    lastScrollY.current = window.scrollY;
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", controlNavbar, { passive: true });
    return () => {
      window.removeEventListener("scroll", controlNavbar);
    };
  }, [controlNavbar]);

  // Keep the ref mirror of the mobile menu in sync for the scroll
  // handler above.
  useEffect(() => {
    mobileMenuRef.current = mobileMenu;
  }, [mobileMenu]);
  useEffect(() => {
    showSearchRef.current = showSearch;
    document.body.classList.toggle("dmdb-search-open", showSearch);
    return () => document.body.classList.remove("dmdb-search-open");
  }, [showSearch]);

  const openSearch = useCallback(() => {
    setMobileMenu(false);
    setShowSearch(true);
    setTimeout(() => searchInputRef.current?.focus(), 0);
  }, []);

  // Press "/" anywhere (except while typing) to focus the search box.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== "/") return;
      const target = event.target;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      openSearch();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openSearch]);

  const searchQueryHandler = (event) => {
    if (event.key === "Enter" && query.trim().length > 0) {
      navigate(`/search/${encodeURIComponent(query.trim())}`);
      setShowSuggestions(false);
      setTimeout(() => {
        setShowSearch(false);
      }, 1000);
    }
    if (event.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  const onSuggestionSelect = (item) => {
    navigate(`/${item.media_type}/${item.id}`);
    setShowSuggestions(false);
    setShowSearch(false);
    setQuery("");
  };

  const openMobileMenu = () => {
    setMobileMenu(true);
    setShowSearch(false);
  };

  const navigationHandler = (type) => {
    if (type === "movie") {
      navigate("/explore/movie");
    } else if (type === "tv") {
      navigate("/explore/tv");
    } else {
      navigate("/watchlist");
    }
    setMobileMenu(false);
  };

  const isActive = (type) =>
    (type === "movie" && location.pathname === "/explore/movie") ||
    (type === "tv" && location.pathname === "/explore/tv") ||
    (type === "watchlist" && location.pathname === "/watchlist");

  return (
    <header className={`header ${mobileMenu ? "mobileView" : ""} ${show}`}>
      <ContentWrapper>
        <button type="button" className="logo" onClick={() => navigate("/")} aria-label="DMDB home">
          <span className="logoText">
            DMDB<span className="logoDot">.</span>
          </span>
        </button>
        <ul className="menuItems">
          <li className={`menuItem ${isActive("movie") ? "active" : ""}`}>
            <button type="button" className="menuBtn" onClick={() => navigationHandler("movie")}>
              Movies
            </button>
          </li>
          <li className={`menuItem ${isActive("tv") ? "active" : ""}`}>
            <button type="button" className="menuBtn" onClick={() => navigationHandler("tv")}>
              TV Shows
            </button>
          </li>
          <li className={`menuItem ${isActive("watchlist") ? "active" : ""}`}>
            <button type="button" className="menuBtn" onClick={() => navigationHandler("watchlist")}>
              Watchlist
            </button>
          </li>
          <li className="menuItem searchItem">
            <button type="button" className="menuBtn" onClick={openSearch} aria-label="Search">
              <HiOutlineSearch />
            </button>
          </li>
        </ul>

        <div className="mobileMenuItems">
          <button
            type="button"
            className={`mobileSearchPill ${
              location.pathname === "/" && show === "top" ? "pillHidden" : ""
            }`}
            onClick={openSearch}
            aria-label="Search movies and TV shows"
          >
            <HiOutlineSearch />
            <span>Search movies &amp; TV</span>
          </button>
          <button
            type="button"
            className="mobileMenuBtn"
            onClick={() => (mobileMenu ? setMobileMenu(false) : openMobileMenu())}
            aria-label={mobileMenu ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? <VscChromeClose /> : <SlMenu />}
          </button>
        </div>
      </ContentWrapper>
      {showSearch && (
        <div className="searchBar">
          <ContentWrapper>
            <div className="searchInput">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search for movies and TV shows"
                aria-label="Search for movies and TV shows"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onKeyUp={searchQueryHandler}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              />
              <button type="button" className="searchCloseBtn" onClick={() => setShowSearch(false)} aria-label="Close search">
                <VscChromeClose />
              </button>
              {showSuggestions && suggestions.length > 0 && (
                <SearchSuggestions
                  results={suggestions}
                  onSelect={onSuggestionSelect}
                />
              )}
            </div>
          </ContentWrapper>
        </div>
      )}
    </header>
  );
};

export default Header;
