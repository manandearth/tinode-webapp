import Skeleton from "react-loading-skeleton";
import React from "react";


const ProfileSkeleton = ({ amount }) => {
  const loadCards = Array(amount).fill(1);
  return loadCards.map((_, i) => (
    <div className="modal-profile modal-profile-skeleton" key={i}>
      <div className="modal-profile__left">
        <div className="text-center mb-4 mt-15">
          <Skeleton circle width={182} height={182} />
        </div>
        <div className="mb-7 text-center">
          <Skeleton count={1} width={300} height={40}/>
        </div>
        <div className="button-skeleton text-center">
          <Skeleton count={1}/>
        </div>

      </div>
      <div className="modal-profile__right lg:pl-5 mt-4">
        <Skeleton count={1} width={250} height={30} />
        <div className="info mt-4">
          <div className="skeleton-col"><Skeleton count={12} /></div>
          <div className="skeleton-col"><Skeleton count={12} /></div>
        </div>
      </div>
    </div>
  ));
};

export default ProfileSkeleton;
