import React from "react";

import "./style.scss";

const ErrorMessage = ({ message, onRetry }) => {
    return (
        <div className="errorMessage" role="alert">
            <p>
                {message ||
                    "Couldn't load movies. Check your connection and try again."}
            </p>
            {onRetry && (
                <button type="button" className="retryBtn" onClick={onRetry}>
                    Retry
                </button>
            )}
        </div>
    );
};

export default ErrorMessage;
