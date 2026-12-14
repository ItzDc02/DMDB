import React, { useRef } from "react";
import { useSelector } from "react-redux";

import "./style.scss";

import ContentWrapper from "../../../components/contentWrapper/ContentWrapper";
import Img from "../../../components/lazyLoadImage/Img";
import avatar from "../../../assets/avatar.png";
import RowArrows from "../../../components/rowArrows/RowArrows";

const Cast = ({ data, loading }) => {
    const { url } = useSelector((state) => state.home);
    const rowRef = useRef(null);

    const skeleton = () => {
        return (
            <div className="skItem">
                <div className="circle skeleton"></div>
                <div className="row skeleton"></div>
                <div className="row2 skeleton"></div>
            </div>
        );
    };
    if (!loading && !data?.length) return null;
    return (
        <div className="castSection">
            <ContentWrapper>
                {!loading && <div className="sectionHeading">Top Cast</div>}
                {!loading ? (
                    <div className="castRowWrap">
                        <RowArrows targetRef={rowRef} />
                        <div className="listItems" ref={rowRef}>
                        {data?.map((item) => {
                            let imgUrl = item.profile_path
                                ? url.profile + item.profile_path
                                : avatar;
                            return (
                                <div key={item.credit_id || item.id} className="listItem">
                                    <div className="profileImg">
                                        <Img src={imgUrl} />
                                    </div>
                                    <div className="name">{item.name}</div>
                                    <div className="character">
                                        {item.character}
                                    </div>
                                </div>
                            );
                        })}
                        </div>
                    </div>
                ) : (
                    <div className="castSkeleton">
                        {skeleton()}
                        {skeleton()}
                        {skeleton()}
                        {skeleton()}
                        {skeleton()}
                        {skeleton()}
                    </div>
                )}
            </ContentWrapper>
        </div>
    );
};

export default Cast;
