"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from "lucide-react";

export function PriceFilter({
  absoluteMin,
  absoluteMax,
  value,
  onChange,
  variant = "sidebar",
}: {
  absoluteMin: number;
  absoluteMax: number;
  value: { min: number; max: number };
  onChange: (next: { min: number; max: number }) => void;
  variant?: "sidebar" | "compact";
}) {
  const [open, setOpen] = useState(true);
  const span = Math.max(1, absoluteMax - absoluteMin);
  const minPct = Math.max(
    0,
    Math.min(100, ((value.min - absoluteMin) / span) * 100)
  );
  const maxPct = Math.max(
    0,
    Math.min(100, ((value.max - absoluteMin) / span) * 100)
  );
  const isFiltered = value.min > absoluteMin || value.max < absoluteMax;

  return (
    <div
      className={
        variant === "sidebar" ? "price-filter-sidebar" : "price-filter-sidebar"
      }
    >
      <div className="pf-header">
        <div className="pf-header-left">
          <SlidersHorizontal className="pf-icon" />
          <span className="pf-title">Price Range</span>
          {isFiltered && <span className="pf-active-dot" />}
        </div>
        <button
          type="button"
          className="pf-collapse-btn"
          aria-label={open ? "Collapse price filter" : "Expand price filter"}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      <div
        className={`pf-body ${open ? "pf-body-open" : "pf-body-collapsed"}`}
      >
        <div className="pf-price-display">
          <span className="pf-price-value">
            ₹{value.min.toLocaleString("en-IN")}
          </span>
          <span className="pf-price-dash">–</span>
          <span className="pf-price-value">
            ₹{value.max.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="pf-slider-wrap">
          <div className="pf-track">
            <div
              className="pf-track-fill"
              style={{ left: `${minPct}%`, right: `${100 - maxPct}%` }}
            />
          </div>
          <input
            type="range"
            aria-label="Minimum price"
            min={absoluteMin}
            max={absoluteMax}
            value={value.min}
            onChange={(e) => {
              const nextMin = Math.min(Number(e.target.value), value.max);
              onChange({ min: nextMin, max: value.max });
            }}
            className="pf-range pf-range-min"
          />
          <input
            type="range"
            aria-label="Maximum price"
            min={absoluteMin}
            max={absoluteMax}
            value={value.max}
            onChange={(e) => {
              const nextMax = Math.max(Number(e.target.value), value.min);
              onChange({ min: value.min, max: nextMax });
            }}
            className="pf-range pf-range-max"
          />
        </div>

        <div className="pf-bounds">
          <span>₹{absoluteMin.toLocaleString("en-IN")}</span>
          <span>₹{absoluteMax.toLocaleString("en-IN")}</span>
        </div>

        {isFiltered && (
          <div className="pf-actions pf-range-reset">
            <button
              type="button"
              className="pf-btn-reset"
              onClick={() => onChange({ min: absoluteMin, max: absoluteMax })}
            >
              <RotateCcw size={11} /> Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
