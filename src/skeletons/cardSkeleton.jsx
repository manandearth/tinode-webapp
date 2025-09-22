import Skeleton from "react-loading-skeleton";
import React from "react";

const CardSkeleton = ({ amount }) => {
  const loadCards = Array(amount).fill(1);
  return loadCards.map((_, i) => (
    <div className="card-skeleton" key={i}>
      <div>
        <Skeleton circle width={120} height={120} />
      </div>
      <div>
        <Skeleton count={4}/>
      </div>
    </div>
  ));
};

export default CardSkeleton;
