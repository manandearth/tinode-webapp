import React, { useEffect, useState, useCallback } from "react";
import { useSearch } from "@elastic/react-search-ui";

const CustomPager = ({onChange}) => {
  const { results, current, totalPages } = useSearch();
  const [forceRenderKey, setForceRenderKey] = useState(0);

  // Ensure current page is valid
  const safeCurrent = Number.isInteger(current) && current > 0 ? current : 1;

  // Force rerender when results change
  useEffect(() => {
    setForceRenderKey((prev) => prev + 1);
  }, [results]);

  const handlePageChange = (page) => {
    if (page !== safeCurrent && typeof onChange === "function") {
      onChange(page);
    }
  };

  const delta = 2;

  const handleKeyPress = (e, page) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handlePageChange(page);
    } else if (e.key === "ArrowRight" && page < totalPages) {
      handlePageChange(page + 1);
    } else if (e.key === "ArrowLeft" && page > 1) {
      handlePageChange(page - 1);
    }
  };

  const goToJumpPrev = useCallback(() => {
    const target = Math.max(1, safeCurrent - delta * 2 - 1);
    handlePageChange(target);
  }, [safeCurrent]);

  const goToJumpNext = useCallback(() => {
    const target = Math.min(totalPages, safeCurrent + delta * 2 + 1);
    handlePageChange(target);
  }, [safeCurrent, totalPages]);

  const createPageArray = () => {
    const pages = [];

    const showAtStart = safeCurrent <= 4;
    const showAtEnd = safeCurrent >= totalPages - 3;

    if (showAtStart && totalPages > 6) {
      // First few pages
      for (let i = 1; i <= 5; i++) {
        pages.push({
          type: "page",
          page: i,
          beforeJumpNext: i === 5,
        });
      }
      pages.push({ type: "jump-next" });
      pages.push({ type: "page", page: totalPages });
    } else if (showAtEnd && totalPages > 6) {
      // Last few pages
      pages.push({ type: "page", page: 1 });
      pages.push({ type: "jump-prev" });
      for (let i = totalPages - 4; i <= totalPages; i++) {
        pages.push({
          type: "page",
          page: i,
          afterJumpPrev: i === totalPages - 4,
        });
      }
    } else {
      // Middle section
      pages.push({ type: "page", page: 1 });

      const left = Math.max(2, safeCurrent - delta);
      const right = Math.min(totalPages - 1, safeCurrent + delta);
      const showJumpPrev = left > 2;
      const showJumpNext = right < totalPages - 1;

      if (showJumpPrev) pages.push({ type: "jump-prev" });

      for (let i = left; i <= right; i++) {
        pages.push({
          type: "page",
          page: i,
          beforeJumpNext: showJumpNext && i === right,
          afterJumpPrev: showJumpPrev && i === left,
        });
      }

      if (showJumpNext) pages.push({ type: "jump-next" });

      pages.push({ type: "page", page: totalPages });
    }

    return pages;
  };

  const pages = createPageArray();

  if (totalPages > 1) {
    return (
      <ul key={forceRenderKey} className="rc-pagination sui-paging">
        {/* Prev Button */}
        <li
          className={`rc-pagination-prev${
            safeCurrent === 1 ? " rc-pagination-disabled" : ""
          }`}
          aria-disabled={safeCurrent === 1}
          tabIndex={safeCurrent === 1 ? -1 : 0}
          onClick={() => safeCurrent > 1 && handlePageChange(safeCurrent - 1)}
          onKeyDown={(e) =>
            safeCurrent > 1 && handleKeyPress(e, safeCurrent - 1)
          }
        >
          <button
            type="button"
            aria-label="prev page"
            className="rc-pagination-item-link"
            disabled={safeCurrent === 1}
          />
        </li>

        {/* Pages */}
        {pages.map((item, idx) => {
          if (item.type === "page") {
            return (
              <li
                key={item.page}
                title={item.page}
                className={`rc-pagination-item rc-pagination-item-${item.page}${
                  item.page === safeCurrent ? " rc-pagination-item-active" : ""
                }${item.beforeJumpNext ? " rc-pagination-item-before-jump-next" : ""}${
                  item.afterJumpPrev ? " rc-pagination-item-after-jump-prev" : ""
                }`}
                tabIndex={0}
                onClick={() => handlePageChange(item.page)}
                onKeyDown={(e) => handleKeyPress(e, item.page)}
              >
                <a rel="nofollow">{item.page}</a>
              </li>
            );
          } else if (item.type === "jump-prev") {
            return (
              <li
                key={`jump-prev-${idx}`}
                tabIndex={0}
                className="rc-pagination-jump-prev"
                onClick={goToJumpPrev}
                onKeyDown={(e) => e.key === "Enter" && goToJumpPrev()}
              >
                <button
                  type="button"
                  aria-label="prev page"
                  className="rc-pagination-item-link"
                />
              </li>
            );
          } else if (item.type === "jump-next") {
            return (
              <li
                key={`jump-next-${idx}`}
                tabIndex={0}
                className="rc-pagination-jump-next"
                onClick={goToJumpNext}
                onKeyDown={(e) => e.key === "Enter" && goToJumpNext()}
              >
                <button
                  type="button"
                  aria-label="next page"
                  className="rc-pagination-item-link"
                />
              </li>
            );
          }
          return null;
        })}

        {/* Next Button */}
        <li
          className={`rc-pagination-next${
            safeCurrent === totalPages ? " rc-pagination-disabled" : ""
          }`}
          aria-disabled={safeCurrent === totalPages}
          tabIndex={safeCurrent === totalPages ? -1 : 0}
          onClick={() => safeCurrent < totalPages && handlePageChange(safeCurrent + 1)}
          onKeyDown={(e) =>
            safeCurrent < totalPages && handleKeyPress(e, safeCurrent + 1)
          }
        >
          <button
            type="button"
            aria-label="next page"
            className="rc-pagination-item-link"
            disabled={safeCurrent === totalPages}
          />
        </li>

        <li className="rc-pagination-options" />
      </ul>
    );
  } else {
    return (<></>);
  };
};

export default CustomPager;
