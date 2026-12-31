export default function Hero() {
  return (
    <svg
      className="art"
      viewBox="0 0 530 320"
      aria-hidden="true"
      direction="ltr"
    >
      <defs>
        <pattern id="mesh" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".9" fill="#858eac" />
        </pattern>
        <pattern
          id="ink"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(30)"
        >
          <path d="M0 0v6" stroke="#101629" strokeWidth="3" />
        </pattern>
      </defs>
      <path fill="url(#mesh)" opacity=".48" d="M0 15H530V305H0Z" />
      <g stroke="currentColor" opacity=".45" strokeWidth=".8" fill="none">
        <path strokeDasharray="4 5" d="M14 160H516M265 5V315" />
        <circle cx="265" cy="160" r="146" />
        {[38, 492].map((x) => (
          <g key={x} transform={"translate(" + x + " 160)"}>
            <circle r="8" />
            <path d="M-14 0H14M0 -14V14" />
          </g>
        ))}
      </g>
      {["#ffe22e", "#ff3982", "#14c6eb", "#f9f9f7"].map((c, i) => (
        <g
          className="plate"
          key={c}
          transform={
            "translate(" +
            (129 + 40 * i) +
            " " +
            (175 - i * 9) +
            ") rotate(" +
            (-24 + 12 * i) +
            ")"
          }
        >
          <rect
            width="185"
            height="219"
            x="-68"
            y="-110"
            fill={c}
            stroke="#14192b"
            strokeWidth="1.4"
          />
          <path
            stroke="#191e30"
            fill="none"
            d="M-58 -91v-9h10M98 -100h9v9M-58 90v9h10M98 99h9v-9"
          />
          <text x="-49" y="79" fontSize="11" fontWeight="800" fill="#101322">
            {["Y", "M", "C", "K"][i]}
          </text>
          {i < 3 ? (
            <circle cx="18" r="65" opacity=".48" fill="url(#ink)" />
          ) : (
            <g>
              <circle cx="24" r="69" fill="url(#ink)" />
              <path
                fill="#2045df"
                d="M24 -69a69 69 0 0 1 0 138V0h-69a69 69 0 0 1 69-69"
              />
              <circle cx="24" r="26" fill="#f9f9f7" />
              <circle cx="24" r="12" fill="#111729" />
              <text
                fill="#111729"
                x="-45"
                y="-81"
                fontWeight="800"
                fontSize="10"
              >
                SAIF STUDIO
              </text>
              <text fill="#111729" x="43" y="88" fontSize="9">
                01 / CMYK
              </text>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
