import React from "react";

const primaryFill = (opacity) => ({ fill: `hsl(var(--primary) / ${opacity})` });

const WOOD = "#b7793f";
const WOOD_LIGHT = "#d9a062";
const ROCK = "#8f94b8";
const ROCK_LIGHT = "#c4c8e2";
const PETAL = "#ffffff";
const PETAL_EDGE = "#dfe3d0";
const CENTER = "#f8c62b";
const GRASS_DARK = "#2f7a3a";

const Hill = ({ d, opacity }) => <path d={d} style={primaryFill(opacity)} />;

const Tree = ({ x, y, scale = 1, opacity = 0.7 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x="-4" y="-6" width="8" height="34" rx="3" fill={WOOD} />
    <circle cx="0" cy="-26" r="28" style={primaryFill(opacity)} />
    <circle cx="-14" cy="-16" r="18" style={primaryFill(opacity)} />
    <circle cx="14" cy="-18" r="16" style={primaryFill(opacity)} />
  </g>
);

const Bush = ({ x, y, scale = 1, opacity = 0.55 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="0" rx="34" ry="22" style={primaryFill(opacity)} />
    <ellipse cx="-16" cy="-4" rx="14" ry="12" style={primaryFill(opacity)} />
    <ellipse cx="18" cy="-2" rx="12" ry="10" style={primaryFill(opacity)} />
  </g>
);

const Fence = ({ x, y, width, scale = 1 }) => {
  const postCount = Math.max(2, Math.floor(width / 40));
  const posts = Array.from({ length: postCount }, (_, index) => x + index * (width / (postCount - 1)));
  return (
    <g transform={`translate(0 ${y}) scale(${scale})`}>
      <rect x={x - 4} y="14" width={width + 8} height="9" rx="3" fill={WOOD} />
      <rect x={x - 4} y="34" width={width + 8} height="9" rx="3" fill={WOOD} />
      {posts.map((postX) => (
        <g key={postX}>
          <path
            d={`M${postX - 9} 0 L${postX} -12 L${postX + 9} 0 V56 H${postX - 9}Z`}
            fill={WOOD}
          />
          <path d={`M${postX - 3} 4 V52`} stroke={WOOD_LIGHT} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

const Rock = ({ x, y, rx, ry }) => (
  <g>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={ROCK} />
    <ellipse cx={x - rx * 0.35} cy={y - ry * 0.45} rx={rx * 0.35} ry={ry * 0.25} fill={ROCK_LIGHT} opacity="0.7" />
  </g>
);

const Flower = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 0 V16" stroke={GRASS_DARK} strokeWidth="2.5" strokeLinecap="round" />
    {[0, 72, 144, 216, 288].map((angle) => (
      <ellipse
        key={angle}
        cx="0"
        cy="-7"
        rx="5.5"
        ry="8"
        fill={PETAL}
        stroke={PETAL_EDGE}
        strokeWidth="0.8"
        transform={`rotate(${angle})`}
      />
    ))}
    <circle r="4.5" fill={CENTER} />
  </g>
);

const GrassTuft = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" stroke={GRASS_DARK} strokeWidth="2.5" strokeLinecap="round">
    <path d="M0 0 C -2 -10 -2 -20 0 -28" />
    <path d="M0 0 C -8 -6 -12 -14 -12 -22" />
    <path d="M0 0 C 8 -6 12 -14 12 -22" />
  </g>
);

export function AuthScene() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-1/2 top-[-6%] h-[55%] w-[70%] -translate-x-1/2 rounded-full bg-primary/20 blur-[7rem]" />
      <svg
        viewBox="0 0 1600 340"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 block h-[clamp(11rem,28vw,22rem)] w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <Hill d="M0 150 C 200 100 400 170 620 140 S 1000 90 1200 130 S 1500 100 1600 120 V340 H0Z" opacity={0.2} />
        <Hill d="M0 200 C 260 160 480 220 720 195 S 1100 170 1320 210 S 1550 190 1600 200 V340 H0Z" opacity={0.35} />
        <Tree x={1500} y={170} scale={1.1} opacity={0.45} />
        <Tree x={1420} y={200} scale={0.8} opacity={0.5} />
        <Tree x={110} y={150} scale={0.9} opacity={0.45} />
        <Hill d="M0 240 C 300 210 560 265 820 248 S 1280 228 1600 252 V340 H0Z" opacity={0.6} />
        <Fence x={0} y={150} width={300} scale={0.9} />
        <Bush x={1095} y={238} scale={1.2} opacity={0.5} />
        <Bush x={330} y={246} scale={0.9} opacity={0.6} />
        <Rock x={60} y={300} rx={96} ry={44} />
        <Rock x={1545} y={305} rx={72} ry={38} />
        <Rock x={1440} y={322} rx={36} ry={20} />
        <GrassTuft x={240} y={280} scale={1.1} />
        <GrassTuft x={690} y={286} scale={0.9} />
        <GrassTuft x={1010} y={292} scale={1.2} />
        <GrassTuft x={1260} y={274} scale={0.9} />
        <Flower x={150} y={292} scale={1.1} />
        <Flower x={470} y={296} scale={0.9} />
        <Flower x={880} y={280} scale={1} />
        <Flower x={1185} y={300} scale={1.05} />
        <Flower x={1330} y={268} scale={0.8} />
        <Flower x={770} y={318} scale={0.85} />
      </svg>
    </div>
  );
}

export default AuthScene;
