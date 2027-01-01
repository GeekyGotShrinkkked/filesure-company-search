import React from "react";

// Draw both faces of a tower with floor lines converging toward the horizon.
function tower(x, y, left, right, step, style = 0) {
  return (
    <g key={x}>
      {[-left, right].map((width) => {
        const slope = width < 0 ? 0.36 : 0.27;
        const rise = Math.abs(width) * slope;
        const path = (a, b, c, d) =>
          "M" +
          (x + a * width) +
          " " +
          (y + b + a * rise * (1 - b / 385)) +
          " L" +
          (x + c * width) +
          " " +
          (y + d + c * rise * (1 - d / 385));
        const lines = [];
        for (let i = 0; i < 300 - y; i += step) {
          lines.push(path(0, i, 1, i));
          if (style === 1) lines.push(path(0, i + 2, 1, i + 2));
        }
        const count = Math.round(Math.abs(width) / (style === 2 ? 5 : 9));
        for (let i = 1; i < count; i++)
          lines.push(path(i / count, 0, i / count, 320));
        return (
          <g key={width}>
            <path
              d={path(0, 0, 1, 0) + " V310 H" + x + "Z"}
              fill={width < 0 ? "#ebfaf6" : "#bde4df"}
            />
            <path
              d={lines.join(" ")}
              strokeWidth={style === 2 ? 1.1 : 0.65}
              fill="none"
            />
            {style === 2 && (
              <path
                d={
                  path(0.18, 0, 0.18, 310) +
                  path(0.56, 0, 0.56, 310) +
                  path(0.9, 0, 0.9, 310)
                }
                strokeWidth="3"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

export default React.memo(function Skyline() {
  return (
    <svg
      className="sky"
      preserveAspectRatio="none"
      viewBox="0 0 630 280"
      fill="none"
      stroke="#529e99"
      aria-hidden="true"
    >
      <circle
        cx="380"
        cy="206"
        r="172"
        fill="#c3ebe3"
        stroke="none"
        opacity=".64"
      />
      <g opacity=".42">
        {Array.from({ length: 18 }, (_, i) =>
          tower(20 + i * 37, 148 + Math.sin(i * 17) * 48, 20, 30, 7),
        )}
      </g>
      {tower(176, 133, 41, 57, 11, 1)}
      {tower(260, 86, 60, 55, 9)}
      {tower(388, 15, 83, 62, 14, 2)}
      {tower(542, 77, 87, 77, 12, 1)}
      {tower(300, 178, 88, 54, 12, 1)}
      {tower(483, 151, 96, 67, 11)}
      {tower(614, 192, 74, 55, 14, 2)}
      {tower(127, 199, 64, 77, 10)}
      <g strokeWidth="1.6" strokeLinecap="round">
        <path d="M140 74q6 0 10 5q1-6 8-8M181 46q6 0 10 5q3-5 9-5M211 68q4 0 7 4q2-5 7-6M484 45q6-2 11 3q2-6 8-7" />
      </g>
    </svg>
  );
});
