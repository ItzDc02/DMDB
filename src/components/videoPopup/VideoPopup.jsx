import React, { useEffect } from "react";
import ReactPlayer from "react-player/youtube";

import "./style.scss";

const VideoPopup = ({ show, setShow, videoId, setVideoId }) => {
    const hidePopup = () => {
        setShow(false);
        setVideoId(null);
    };

    useEffect(() => {
        if (!show) return undefined;
        const onKey = (e) => {
            if (e.key === "Escape") hidePopup();
        };
        document.addEventListener("keydown", onKey);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prevOverflow;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show]);

    if (!show || !videoId) return null;

    return (
        <div className="videoPopup visible" role="dialog" aria-modal="true" aria-label="Video player">
            <div className="opacityLayer" onClick={hidePopup}></div>
            <div className="videoPlayer">
                <button type="button" className="closeBtn" onClick={hidePopup} aria-label="Close video">
                    Close
                </button>
                <ReactPlayer
                    url={`https://www.youtube.com/watch?v=${videoId}`}
                    controls
                    playing
                    width="100%"
                    height="100%"
                />
            </div>
        </div>
    );
};

export default VideoPopup;
