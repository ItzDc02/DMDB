import React, { useState, useEffect } from "react";
import { BsArrowUp } from "react-icons/bs";

import "./style.scss";

const BackToTop = () => {
    const [visible, setVisible] = useState(false);
    const [footerVisible, setFooterVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > 600);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        const footer = document.querySelector(".footer");
        let observer;
        if (footer && "IntersectionObserver" in window) {
            observer = new IntersectionObserver(
                ([entry]) => setFooterVisible(entry.isIntersecting),
                { threshold: 0.05 }
            );
            observer.observe(footer);
        }
        return () => {
            window.removeEventListener("scroll", onScroll);
            observer?.disconnect();
        };
    }, []);

    if (!visible || footerVisible) return null;

    return (
        <button
            type="button"
            className="backToTop"
            aria-label="Back to top"
            title="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
            <BsArrowUp />
        </button>
    );
};

export default BackToTop;
