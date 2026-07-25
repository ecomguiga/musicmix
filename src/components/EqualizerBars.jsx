import React from "react";

export default function EqualizerBars({
  active = true,
  bars = 5,
  height = 24,
  barWidth = 3,
  gap = 2,
  className = "",
}) {
  return (
    <div
      className={`flex items-end ${className}`}
      style={{ height: `${height}px`, gap: `${gap}px` }}
    >
      {Array.from({ length: bars }).map((_, i) => (
        <div
          key={i}
          className="rounded-full bg-gradient-to-t from-cyan-500 to-cyan-300 origin-bottom"
          style={{
            width: `${barWidth}px`,
            height: "100%",
            animation: `eqbar ${0.6 + (i % 3) * 0.25}s ease-in-out ${i * 0.1}s infinite alternate`,
            animationPlayState: active ? "running" : "paused",
          }}
        />
      ))}
    </div>
  );
}