import React, { useState, useRef } from "react";

import "./style.scss";

import ContentWrapper from "../../../components/contentWrapper/ContentWrapper";
import VideoPopup from "../../../components/videoPopup/VideoPopup";
import Img from "../../../components/lazyLoadImage/Img";
import { PlayIcon } from "../Playbtn";
import RowArrows from "../../../components/rowArrows/RowArrows";

const VideosSection = ({ data, loading }) => {
    const [show, setShow] = useState(false);
    const [videoId, setVideoId] = useState(null);
    const rowRef = useRef(null);

    const loadingSkeleton = () => {
        return (
            <div className="skItem">
                <div className="thumb skeleton"></div>
                <div className="row skeleton"></div>
                <div className="row2 skeleton"></div>
            </div>
        );
    };

    const seenKeys = new Set();
    const youtubeVideos = (data?.results || [])
        .filter((v) => {
            if (v.site !== "YouTube" || !v.key || seenKeys.has(v.key))
                return false;
            seenKeys.add(v.key);
            return true;
        })
        .sort((a, b) => {
            const rank = (v) =>
                v.type === "Trailer" ? 0 : v.type === "Teaser" ? 1 : 2;
            return rank(a) - rank(b);
        })
        .slice(0, 20);
    if (!loading && youtubeVideos.length === 0) return null;
    return (
        <div className="videosSection">
            <ContentWrapper>
                {!loading && <div className="sectionHeading">Official Videos</div>}
                {!loading ? (
                    <div className="videosRowWrap">
                        <RowArrows targetRef={rowRef} />
                        <div className="videos" ref={rowRef}>
                        {youtubeVideos.map((video) => (
                            <div
                                key={video.id}
                                className="videoItem"
                                role="button"
                                tabIndex={0}
                                aria-label={`Play ${video.name}`}
                                onClick={() => {
                                    setVideoId(video.key);
                                    setShow(true);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        setVideoId(video.key);
                                        setShow(true);
                                    }
                                }}
                            >
                                <div className="videoThumbnail">
                                    <Img
                                        src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                                    />
                                    <PlayIcon />
                                </div>
                                <div className="videoTitle">{video.name}</div>
                            </div>
                        ))}
                        </div>
                    </div>
                ) : (
                    <div className="videoSkeleton">
                        {loadingSkeleton()}
                        {loadingSkeleton()}
                        {loadingSkeleton()}
                        {loadingSkeleton()}
                    </div>
                )}
            </ContentWrapper>
            <VideoPopup
                show={show}
                setShow={setShow}
                videoId={videoId}
                setVideoId={setVideoId}
            />
        </div>
    );
};

export default VideosSection;
