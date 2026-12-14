import React from 'react';

// Flat drawings used as cover pictures. Colours come from the surrounding CSS:
// currentColor is the line colour, --art-fill the highlight.
const box = (x, y, label, on, w = 52, h = 40) => (
  <g key={`${x}-${y}`}>
    <rect x={x} y={y} width={w} height={h} rx="7" className={on ? 'on' : ''} />
    <text x={x + w / 2} y={y + h / 2 + 6}>{label}</text>
  </g>
);
const Svg = ({ children, viewBox = '0 0 320 180' }) => (
  <svg className="art" viewBox={viewBox} aria-hidden="true" focusable="false">{children}</svg>
);

export const TreeArt = () => (
  <Svg viewBox="0 0 320 240">
    <path d="M160 46 88 112M160 46l72 66M88 112l-44 72M88 112l40 72M232 112l-40 72M232 112l44 72" />
    <path className="path" d="M160 46l72 66-40 72" />
    {box(134, 18, '50', true)}{box(62, 90, '30')}{box(206, 90, '70', true)}
    {box(18, 172, '20')}{box(102, 172, '40')}{box(166, 172, '60', true)}{box(250, 172, '80')}
  </Svg>
);

const trace = () => (
  <Svg>
    <rect x="36" y="22" width="248" height="136" rx="12" />
    <rect className="on flat" x="52" y="76" width="216" height="28" rx="5" />
    <path d="M62 52h70M82 90h116M82 126h88M62 140h24" />
    <path className="path" d="M14 76l22 14-22 14" />
  </Svg>
);
const lists = () => (
  <Svg>
    <path d="M76 90h38M166 90h38M256 90h34m-12-10 12 10-12 10M102 80l12 10-12 10M192 80l12 10-12 10" />
    {box(24, 70, '7', false)}{box(114, 70, '3', true)}{box(204, 70, '9', false)}
  </Svg>
);
const graph = () => (
  <Svg>
    <path d="M62 52l98-22 96 40-42 82-116-6zM160 30l54 122M62 52l152 100" />
    <path className="path" d="M62 52l98-22 54 122" />
    {[[62, 52], [160, 30, 1], [256, 70], [214, 152, 1], [98, 146]].map(([x, y, on]) => (
      <circle key={x} cx={x} cy={y} r="17" className={on ? 'on' : ''} />
    ))}
  </Svg>
);
const sorting = () => (
  <Svg>
    {[38, 62, 84, 138, 112].map((h, i) => (
      <rect key={i} x={44 + i * 50} y={158 - h} width="34" height={h} rx="5" className={i > 2 ? 'on' : ''} />
    ))}
    <path className="path" d="M197 16c10-14 40-14 50 0m0-12v12h-12" />
  </Svg>
);
const debug = () => (
  <Svg>
    <path d="M160 48V30m-18 24-14-18m50 18 14-18M118 82H84m34 30H80m42 30-30 18M202 82h34m-34 30h38m-42 30 30 18" />
    <ellipse className="on" cx="160" cy="104" rx="42" ry="58" />
    <path d="M122 82h76M160 82v80" />
  </Svg>
);

export const PAPER_ART = [trace, lists, graph, sorting, debug];
