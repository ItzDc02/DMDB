import React, { useState } from "react";

import "./style.scss";

const SwitchTabs = ({ data, onTabChange }) => {
    const [selectedTab, setSelectedTab] = useState(0);
    const [left, setLeft] = useState(0);

    const activeTab = (tab, index) => {
        if (index === selectedTab) return;
        setLeft(index * 100);
        setSelectedTab(index);
        onTabChange(tab, index);
    };

    return (
        <div className="switchingTabs">
            <div className="tabItems" role="tablist">
                {data.map((tab, index) => (
                    <button
                        type="button"
                        role="tab"
                        aria-selected={selectedTab === index}
                        key={tab}
                        className={`tabItem ${
                            selectedTab === index ? "active" : ""
                        }`}
                        onClick={() => activeTab(tab, index)}
                    >
                        {tab}
                    </button>
                ))}
                <span className="movingBg" style={{ left }} />
            </div>
        </div>
    );
};

export default SwitchTabs;
