import React, { useState, useEffect, useCallback } from "react";
import {
    BsFillArrowLeftCircleFill,
    BsFillArrowRightCircleFill,
} from "react-icons/bs";

import "./style.scss";

// Desktop scroll arrows for horizontal rows. Hidden on touch devices
// (rows are swiped there) and at the row ends (no left arrow at the
// start overlapping the first poster, no right arrow at the end).
const RowArrows = ({ targetRef }) => {
    const [canLeft, setCanLeft] = useState(false);
    const [canRight, setCanRight] = useState(false);

    const update = useCallback(() => {
        const el = targetRef.current;
        if (!el) return;
        setCanLeft(el.scrollLeft > 4);
        setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    }, [targetRef]);

    useEffect(() => {
        const el = targetRef.current;
        if (!el) return undefined;
        update();
        el.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        const timer = setTimeout(update, 500);
        return () => {
            el.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
            clearTimeout(timer);
        };
    }, [targetRef, update]);

    const scroll = (dir) => {
        const el = targetRef.current;
        if (!el) return;
        el.scrollTo({
            left:
                dir === "left"
                    ? el.scrollLeft - (el.clientWidth + 20)
                    : el.scrollLeft + (el.clientWidth + 20),
            behavior: "smooth",
        });
    };

    return (
        <>
            {canLeft && (
                <button
                    type="button"
                    className="rowArrow rowArrowLeft"
                    aria-label="Scroll left"
                    onClick={() => scroll("left")}
                >
                    <BsFillArrowLeftCircleFill />
                </button>
            )}
            {canRight && (
                <button
                    type="button"
                    className="rowArrow rowArrowRight"
                    aria-label="Scroll right"
                    onClick={() => scroll("right")}
                >
                    <BsFillArrowRightCircleFill />
                </button>
            )}
        </>
    );
};

export default RowArrows;
