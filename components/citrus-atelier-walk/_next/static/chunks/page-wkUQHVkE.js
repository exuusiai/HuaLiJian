import {Fragment, jsx, jsxs, createContext, createElement, forwardRef, memo, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState} from "../../../preact.js";
// 单文件版读内嵌图像，开发时仍可直接用本地文件。
const bundle = document.getElementById("galleryAssets");
const galleryArt = bundle ? JSON.parse(bundle.textContent) : null;
const drawingURL = id => galleryArt?.drawings[id] ?? "/drawings/" + id + ".webp";
const artistURL = id => galleryArt?.artists[id - 1] ?? "/artists/" + id + ".webp";
var i = (...e) =>
    e
      .filter((e, t, n) => !!e && e.trim() !== `` && n.indexOf(e) === t)
      .join(` `)
      .trim(),
  a = (e) => e.replace(/([a-z0-9])([A-Z])/g, `$1-$2`).toLowerCase(),
  o = (e) =>
    e.replace(/^([A-Z])|[\s-_]+(\w)/g, (e, t, n) =>
      n ? n.toUpperCase() : t.toLowerCase(),
    ),
  s = (e) => {
    let t = o(e);
    return t.charAt(0).toUpperCase() + t.slice(1);
  },
  c = {
    xmlns: `http://www.w3.org/2000/svg`,
    width: 24,
    height: 24,
    viewBox: `0 0 24 24`,
    fill: `none`,
    stroke: `currentColor`,
    strokeWidth: 2,
    strokeLinecap: `round`,
    strokeLinejoin: `round`,
  },
  l = (e) => {
    for (let t in e)
      if (t.startsWith(`aria-`) || t === `role` || t === `title`) return !0;
    return !1;
  },
  d = createContext({}),
  f = () => useContext(d),
  p = forwardRef(
    (
      {
        color: e,
        size: t,
        strokeWidth: n,
        absoluteStrokeWidth: r,
        className: a = ``,
        children: o,
        iconNode: s,
        ...d
      },
      p,
    ) => {
      let {
          size: m = 24,
          strokeWidth: h = 2,
          absoluteStrokeWidth: g = !1,
          color: _ = `currentColor`,
          className: v = ``,
        } = f() ?? {},
        y = (r ?? g) ? (Number(n ?? h) * 24) / Number(t ?? m) : (n ?? h);
      return createElement(
        `svg`,
        {
          ref: p,
          ...c,
          width: t ?? m ?? c.width,
          height: t ?? m ?? c.height,
          stroke: e ?? _,
          strokeWidth: y,
          className: i(`lucide`, v, a),
          ...(!o && !l(d) && { "aria-hidden": `true` }),
          ...d,
        },
        [
          ...s.map(([e, t]) => createElement(e, t)),
          ...(Array.isArray(o) ? o : [o]),
        ],
      );
    },
  ),
  m = (e, t) => {
    let n = forwardRef(({ className: n, ...r }, o) =>
      createElement(p, {
        ref: o,
        iconNode: t,
        className: i(`lucide-${a(s(e))}`, `lucide-${e}`, n),
        ...r,
      }),
    );
    return ((n.displayName = s(e)), n);
  },
  h = m(`check`, [[`path`, { d: `M20 6 9 17l-5-5`, key: `1gmf2c` }]]),
  g = m(`copy-plus`, [
    [`line`, { x1: `15`, x2: `15`, y1: `12`, y2: `18`, key: `1p7wdc` }],
    [`line`, { x1: `12`, x2: `18`, y1: `15`, y2: `15`, key: `1nscbv` }],
    [
      `rect`,
      {
        width: `14`,
        height: `14`,
        x: `8`,
        y: `8`,
        rx: `2`,
        ry: `2`,
        key: `17jyea`,
      },
    ],
    [
      `path`,
      {
        d: `M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2`,
        key: `zix9uf`,
      },
    ],
  ]),
  _ = m(`copy`, [
    [
      `rect`,
      {
        width: `14`,
        height: `14`,
        x: `8`,
        y: `8`,
        rx: `2`,
        ry: `2`,
        key: `17jyea`,
      },
    ],
    [
      `path`,
      {
        d: `M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2`,
        key: `zix9uf`,
      },
    ],
  ]),
  v = m(`download`, [
    [`path`, { d: `M12 15V3`, key: `m9g1x1` }],
    [`path`, { d: `M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`, key: `ih7n3h` }],
    [`path`, { d: `m7 10 5 5 5-5`, key: `brsn70` }],
  ]),
  y = m(`ellipsis`, [
    [`circle`, { cx: `12`, cy: `12`, r: `1`, key: `41hilf` }],
    [`circle`, { cx: `19`, cy: `12`, r: `1`, key: `1wjl8i` }],
    [`circle`, { cx: `5`, cy: `12`, r: `1`, key: `1pcz8c` }],
  ]),
  b = m(`eye`, [
    [
      `path`,
      {
        d: `M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0`,
        key: `1nclc0`,
      },
    ],
    [`circle`, { cx: `12`, cy: `12`, r: `3`, key: `1v7zrd` }],
  ]),
  x = m(`folder-heart`, [
    [
      `path`,
      {
        d: `M10.638 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v3.417`,
        key: `10r6g4`,
      },
    ],
    [
      `path`,
      {
        d: `M14.62 18.8A2.25 2.25 0 1 1 18 15.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z`,
        key: `15cy7q`,
      },
    ],
  ]),
  S = m(`image-plus`, [
    [`path`, { d: `M16 5h6`, key: `1vod17` }],
    [`path`, { d: `M19 2v6`, key: `4bpg5p` }],
    [
      `path`,
      {
        d: `M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5`,
        key: `1ue2ih`,
      },
    ],
    [`path`, { d: `m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21`, key: `1xmnt7` }],
    [`circle`, { cx: `9`, cy: `9`, r: `2`, key: `af1f0g` }],
  ]),
  C = m(`image`, [
    [
      `rect`,
      {
        width: `18`,
        height: `18`,
        x: `3`,
        y: `3`,
        rx: `2`,
        ry: `2`,
        key: `1m3agn`,
      },
    ],
    [`circle`, { cx: `9`, cy: `9`, r: `2`, key: `af1f0g` }],
    [`path`, { d: `m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21`, key: `1xmnt7` }],
  ]),
  w = m(`images`, [
    [
      `path`,
      { d: `m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16`, key: `9kzy35` },
    ],
    [
      `path`,
      {
        d: `M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2`,
        key: `1t0f0t`,
      },
    ],
    [
      `circle`,
      { cx: `13`, cy: `7`, r: `1`, fill: `currentColor`, key: `1obus6` },
    ],
    [
      `rect`,
      { x: `8`, y: `2`, width: `14`, height: `14`, rx: `2`, key: `1gvhby` },
    ],
  ]),
  T = m(`landmark`, [
    [`path`, { d: `M10 18v-7`, key: `wt116b` }],
    [
      `path`,
      {
        d: `M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z`,
        key: `yxxwt6`,
      },
    ],
    [`path`, { d: `M14 18v-7`, key: `vav6t3` }],
    [`path`, { d: `M18 18v-7`, key: `aexdmj` }],
    [`path`, { d: `M3 22h18`, key: `8prr45` }],
    [`path`, { d: `M6 18v-7`, key: `1ivflk` }],
  ]),
  E = m(`loader-circle`, [
    [`path`, { d: `M21 12a9 9 0 1 1-6.219-8.56`, key: `13zald` }],
  ]),
  D = m(`maximize`, [
    [`path`, { d: `M8 3H5a2 2 0 0 0-2 2v3`, key: `1dcmit` }],
    [`path`, { d: `M21 8V5a2 2 0 0 0-2-2h-3`, key: `1e4gt3` }],
    [`path`, { d: `M3 16v3a2 2 0 0 0 2 2h3`, key: `wsl5sc` }],
    [`path`, { d: `M16 21h3a2 2 0 0 0 2-2v-3`, key: `18trek` }],
  ]),
  O = m(`minus`, [[`path`, { d: `M5 12h14`, key: `1ays0h` }]]),
  k = m(`paintbrush`, [
    [`path`, { d: `m14.622 17.897-10.68-2.913`, key: `vj2p1u` }],
    [
      `path`,
      {
        d: `M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z`,
        key: `18tc5c`,
      },
    ],
    [
      `path`,
      {
        d: `M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15`,
        key: `ytzfxy`,
      },
    ],
  ]),
  A = m(`palette`, [
    [
      `path`,
      {
        d: `M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z`,
        key: `e79jfc`,
      },
    ],
    [
      `circle`,
      { cx: `13.5`, cy: `6.5`, r: `.5`, fill: `currentColor`, key: `1okk4w` },
    ],
    [
      `circle`,
      { cx: `17.5`, cy: `10.5`, r: `.5`, fill: `currentColor`, key: `f64h9f` },
    ],
    [
      `circle`,
      { cx: `6.5`, cy: `12.5`, r: `.5`, fill: `currentColor`, key: `qy21gx` },
    ],
    [
      `circle`,
      { cx: `8.5`, cy: `7.5`, r: `.5`, fill: `currentColor`, key: `fotxhn` },
    ],
  ]),
  j = m(`panel-top-open`, [
    [
      `rect`,
      { width: `18`, height: `18`, x: `3`, y: `3`, rx: `2`, key: `afitv7` },
    ],
    [`path`, { d: `M3 9h18`, key: `1pudct` }],
    [`path`, { d: `m15 14-3 3-3-3`, key: `g215vf` }],
  ]),
  M = m(`plus`, [
    [`path`, { d: `M5 12h14`, key: `1ays0h` }],
    [`path`, { d: `M12 5v14`, key: `s699le` }],
  ]),
  N = m(`redo-2`, [
    [`path`, { d: `m15 14 5-5-5-5`, key: `12vg1m` }],
    [
      `path`,
      {
        d: `M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13`,
        key: `6uklza`,
      },
    ],
  ]),
  P = m(`rotate-ccw`, [
    [
      `path`,
      { d: `M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8`, key: `1357e3` },
    ],
    [`path`, { d: `M3 3v5h5`, key: `1xhq8a` }],
  ]),
  F = m(`rotate-cw`, [
    [
      `path`,
      { d: `M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8`, key: `1p45f6` },
    ],
    [`path`, { d: `M21 3v5h-5`, key: `1q7to0` }],
  ]),
  I = m(`trash-2`, [
    [`path`, { d: `M10 11v6`, key: `nco0om` }],
    [`path`, { d: `M14 11v6`, key: `outv1u` }],
    [`path`, { d: `M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6`, key: `miytrc` }],
    [`path`, { d: `M3 6h18`, key: `d0wm0j` }],
    [`path`, { d: `M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2`, key: `e791ji` }],
  ]),
  L = m(`undo-2`, [
    [`path`, { d: `M9 14 4 9l5-5`, key: `102s5s` }],
    [
      `path`,
      {
        d: `M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11`,
        key: `f3b9sd`,
      },
    ],
  ]),
  ee = m(`x`, [
    [`path`, { d: `M18 6 6 18`, key: `1bl5f8` }],
    [`path`, { d: `m6 6 12 12`, key: `d8bk6v` }],
  ]),
  {
    min: R,
    max: z,
    round: B,
    floor: V,
    ceil: H,
    abs: U,
    PI: W,
    sin: G,
    sqrt: K,
  } = Math,
  q = [
    ``,
    `faf8ef 171719 183e94 1249ab 1249ab ffc713 fbc308 df2823 e02d25 171719 f7f4e8`,
    `fff3d2 112b78 2242b1 1488c7 047b5b ffe021 ff8020 ef3c1d f2528d 3b2465 fbd98d`,
    `f4e8ca 29282a 223a83 498fa6 397c64 f5c428 e78524 c83326 9a3f62 393246 ebd7a1`,
    `123f3f 0c302e 405870 82acad 91ad78 e8c469 e1995e c4644b dfa287 b5b792 f6e8bd`,
    `d5ab52 2c3026 233c63 427f9c 326957 dfb14f d3632d a73c2f 965053 686347 f8ebc9`,
    `f8f3e8 22201c 6e8290 aac2bf 9daf84 e1c584 d69763 b85536 cc8171 9a988b f5f0df`,
  ].map((e) => e.split(` `).map((e) => `#` + e));
function te(e, t) {
  let n = document.createElement(`canvas`);
  return ((n.width = e), (n.height = t), n.getContext(`2d`));
}
function ne(e) {
  let t = e | 0;
  return () => (
    (t = (Math.imul(t, 1664525) + 1013904223) | 0),
    (t >>> 0) / 4294967296
  );
}
function J(e, t, n, r) {
  let i = z(e, t, n),
    a = R(e, t, n),
    o = i - a;
  if (
    r < 41 ||
    (a > 228 && o < 23) ||
    (a > 201 && o < 16) ||
    (o < 20 && i > 155 && r < 160)
  )
    return 0;
  if (i < 77 || (i < 157 && o < 36)) return 1;
  if (o < 29) return i < 197 ? 9 : 10;
  let s = i === e ? (t - n) / o : i === t ? 2 + (n - e) / o : 4 + (e - t) / o;
  return s < -0.38
    ? 8
    : s < 0.28
      ? 7
      : s < 0.74
        ? 6
        : s < 1.34
          ? 5
          : s < 2.88
            ? 4
            : s < 3.83
              ? 3
              : s < 4.82
                ? 2
                : 8;
}
function Y(e, t) {
  let n = R(1, 1080 / z(e.width, e.height)),
    r = z(1, B(e.width * n)),
    i = z(1, B(e.height * n)),
    a = r * i,
    o = te(r, i);
  o.drawImage(e, 0, 0, r, i);
  let s = o.getImageData(0, 0, r, i).data,
    c = new Uint8Array(a),
    l = new Uint8Array(a),
    u = 0,
    d = 0;
  for (let e = 0; e < a; e++) {
    let t = e * 4,
      n = s[t],
      r = s[t + 1],
      i = s[t + 2],
      a = s[t + 3],
      o = J(n, r, i, a);
    ((c[e] = o),
      (l[e] = 255 - ((255 - (n * 0.29 + r * 0.59 + i * 0.12)) * a) / 255),
      o && (u++, o > 1 && o <= 8 && d++));
  }
  for (let e = r + 1; e < a - r - 1; e++)
    c[e] &&
      (c[e - 1] ||
        c[e + 1] ||
        c[e - r] ||
        c[e + r] ||
        c[e - r - 1] ||
        c[e - r + 1] ||
        c[e + r - 1] ||
        c[e + r + 1] ||
        ((c[e] = 0), (l[e] = 255)));
  let f = d < z(a * 0.005, u * 0.08),
    p = ne(a + 773),
    m = [],
    h = new Int32Array(a),
    g = 0;
  function _(e) {
    c[e] === 0 && ((c[e] = 255), (h[g++] = e));
  }
  let v =
    t === 1
      ? [10, 5, 10, 7, 2, 10, 10]
      : t === 5
        ? [10, 3, 10, 4, 7, 10, 2]
        : t === 4
          ? [10, 4, 5, 3, 8, 7]
          : t === 6
            ? [10, 10, 10, 4, 10, 6, 10, 3]
            : [8, 3, 5, 7, 4, 10, 6, 2, 5, 10];
  for (let e = 0; e < a; e++) {
    if (c[e]) continue;
    ((g = 0), _(e));
    let n = !1,
      o = 0,
      s = 0;
    for (let e = 0; e < g; e++) {
      let t = h[e],
        a = t % r,
        c = V(t / r);
      ((o += a),
        (s += c),
        (a === 0 || a === r - 1 || c === 0 || c === i - 1) && (n = !0),
        a && _(t - 1),
        a + 1 < r && _(t + 1),
        c && _(t - r),
        c + 1 < i && _(t + r));
    }
    if (n || g < a * 12e-5) continue;
    let u = f || t === 2 || t === 4 || t === 1 ? v[V(p() * v.length)] : 10;
    for (let e = 0; e < g; e++) {
      let t = h[e];
      ((c[t] = u), (l[t] = 224));
    }
    g > a * 0.0018 && m.push({ x: o / g, y: s / g, r: K(g / W), hue: u });
  }
  for (let e = 0; e < a; e++) c[e] === 255 && (c[e] = 0);
  return {
    w: r,
    h: i,
    n: a,
    g: o,
    tag: c,
    shade: l,
    thin: f,
    holes: m,
    rng: p,
    D: z(r, i),
  };
}
function re(e, t) {
  let { w: n, h: r, g: i, tag: a, D: o } = e,
    s = z(1, B(o / 204)),
    c = H(n / s),
    l = H(r / s),
    u = new Uint8Array(c * l),
    d = new Uint16Array(11),
    f = new Uint32Array(c),
    p = new Uint32Array(l);
  for (let e = 0; e < l; e++)
    for (let t = 0; t < c; t++) {
      d.fill(0);
      for (let i = e * s; i < R(r, (e + 1) * s); i++)
        for (let e = t * s; e < R(n, (t + 1) * s); e++) d[a[i * n + e]]++;
      let i = 0;
      for (let e = 2; e <= 10; e++) d[e] > d[i] && (i = e);
      if (d[1] >= z(1, s * s * 0.16)) i = 1;
      else if (
        !i &&
        d[0] < s * s * 0.83 &&
        (t + 1) * s <= n &&
        (e + 1) * s <= r
      ) {
        i = 1;
        for (let e = 2; e <= 10; e++) d[e] > d[i] && (i = e);
      }
      (i && (f[t]++, p[e]++), (u[e * c + t] = i));
    }
  function m(e, t, n) {
    let r = V(e.length * t),
      i = 1 / 0;
    for (let a = r; a < e.length * n; a++) {
      let o = e[a] + U(a - e.length * (t + n) * 0.5) * 0.15;
      o < i && ((r = a), (i = o));
    }
    return r * s;
  }
  let h = m(f, 0.09, 0.25),
    g = m(f, 0.71, 0.91),
    _ = m(p, 0.08, 0.26),
    v = m(p, 0.72, 0.9),
    y = z(2, B(o * 0.009)),
    b = z(g, B(n * 0.95));
  function x(e, n, r, a, o) {
    ((i.fillStyle = t[o]), i.fillRect(e, n, r, a));
  }
  (x(0, 0, n, r, 0),
    x(0, 0, h, _, 7),
    x(g, v, n - g, r - v, 2),
    x(b, _, n - b, v - _, 5),
    x(0, v, h * 0.61, r - v, 5),
    x(h, v, n * 0.14, r - v, 10),
    x(h - y * 0.5, 0, y, r, 1),
    x(g, 0, y, r, 1),
    x(0, _, n, y, 1),
    x(0, v, n, y, 1),
    x(b, _, y * 0.72, v - _, 1),
    x(h * 0.61, v, y, r - v, 1),
    x(g, _ * 0.53, n - g, y * 0.68, 1),
    x(0, _ + (v - _) * 0.53, h, y * 0.67, 1),
    x(h + n * 0.14, v, y * 0.76, r - v, 1));
  for (let e = 0; e < u.length; e++)
    u[e] && x((e % c) * s - s, V(e / c) * s - s, s * 3, s * 3, 0);
  for (let e = 0; e < l; e++)
    for (let t = 0; t < c; ) {
      let n = t,
        r = u[e * c + t++];
      for (; t < c && u[e * c + t] === r; ) t++;
      r && x(n * s, e * s, (t - n) * s, s, r);
    }
  f.reduce((e, t) => e + t, 0) > c * l * 0.36 &&
    (i.save(),
    (i.globalAlpha = 0.78),
    x(h, 0, y * 0.54, r, 1),
    x(g, 0, y * 0.54, r, 1),
    x(0, _, n, y * 0.6, 1),
    x(0, v, n, y * 0.6, 1),
    i.restore());
}
function ie(e, t) {
  let { w: n, h: r, tag: i, g: a, holes: o, D: s, rng: c } = e,
    l = o.slice(),
    u = z(6, V(s * 0.122)),
    d = new Int32Array(11);
  for (let e = 0; e < r; e += u)
    for (let t = 0; t < n; t += u) {
      let a = 0,
        o = 0,
        f = 0;
      d.fill(0);
      for (let s = e; s < R(r, e + u); s += 2)
        for (let e = t; e < R(n, t + u); e += 2) {
          let t = i[s * n + e];
          t && (d[t]++, (a += e), (o += s), f++);
        }
      if (f < u * u * 0.005) continue;
      let p = 2;
      for (let e = 3; e <= 8; e++) d[e] > d[p] && (p = e);
      l.push({
        x: a / f,
        y: o / f,
        hue: d[p] ? p : [2, 5, 7, 3][V(c() * 4)],
        r: K(f) * 1.45 + s * 0.018,
      });
    }
  let f = [];
  for (let e of l.sort((e, t) => t.r - e.r)) {
    if (f.length === 11) break;
    f.some(
      (t) => (t.x - e.x) ** 2 + (t.y - e.y) ** 2 < z(t.r + e.r, s * 0.18) ** 2,
    ) || f.push(e);
  }
  if (f.length === 0) return;
  a.save();
  let p = f[0];
  function m(e, n, r, i, o, s = 0) {
    ((a.globalAlpha = o),
      a.beginPath(),
      a.arc(e, n, r, 0, W * 2),
      s
        ? ((a.strokeStyle = t[i]), (a.lineWidth = s), a.stroke())
        : ((a.fillStyle = t[i]), a.fill()));
  }
  (f.forEach((e, n) => {
    let r = f[(n + 1) % f.length],
      i = R(e.r, s * 0.138);
    if (
      (n % 3 == 2
        ? ((a.globalAlpha = 0.46),
          a.beginPath(),
          a.moveTo(e.x - i, e.y + i * 0.5),
          a.lineTo(e.x + i * 0.8, e.y + i),
          a.lineTo(r.x, r.y),
          a.closePath(),
          (a.fillStyle = t[e.hue]),
          a.fill())
        : (m(e.x, e.y, i * 1.24, e.hue === 10 ? 5 : e.hue, 0.33),
          m(e.x, e.y, i * 1.36, 1, 0.8, n % 4 == 1 ? s * 0.006 : s * 0.0015),
          m(
            e.x + i * 0.28,
            e.y - i * 0.17,
            i * 0.63,
            n % 2 ? 7 : 2,
            0.37,
            s * 0.013,
          ),
          m(e.x + i, e.y - i * 0.54, i * 0.23, n % 2 ? 5 : 1, 0.86)),
      n === 0 || n > 5)
    )
      return;
    let o = e.x - p.x,
      c = e.y - p.y;
    (a.save(), a.translate(p.x, p.y), a.rotate(Math.atan2(c, o)));
    let l = K(o * o + c * c);
    for (let e = 0; e < (n % 2 ? 3 : 1); e++)
      (a.beginPath(),
        a.moveTo(-l * 0.17, e * s * 0.008),
        a.lineTo(l * 1.26, e * s * 0.008),
        (a.globalAlpha = e ? 0.51 : 0.82),
        (a.strokeStyle = t[1]),
        (a.lineWidth = s * (e ? 0.0013 : 0.0027)),
        a.stroke());
    if (n === 2 || n === 3)
      for (let e = 0; e < 7; e++)
        ((a.fillStyle = t[1]),
          a.fillRect((0.43 + 0.028 * e) * l, -s * 0.016, s * 0.002, s * 0.033));
    a.restore();
  }),
    a.restore());
}
function ae(e, t) {
  let { w: n, h: r, g: i, rng: a, D: o } = e,
    s = te(n, r);
  (s.drawImage(i.canvas, 0, 0), (i.fillStyle = t[0]), i.fillRect(0, 0, n, r));
  function c(e, n, r, a, o) {
    (i.save(),
      i.translate(e, n),
      i.rotate(r),
      i.beginPath(),
      i.moveTo(0, 0),
      i.bezierCurveTo(a * 0.12, -a * 0.37, a * 0.59, -a * 0.31, a, 0),
      i.bezierCurveTo(a * 0.61, a * 0.2, a * 0.37, a * 0.41, 0, 0),
      (i.fillStyle = o),
      i.fill(),
      i.beginPath(),
      i.moveTo(0, 0),
      i.quadraticCurveTo(a * 0.5, -a * 0.095, a * 0.87, 0),
      (i.strokeStyle = t[0]),
      (i.lineWidth = z(0.6, a * 0.037)),
      i.stroke(),
      i.restore());
  }
  let l = n * 0.655,
    u = r * 0.68;
  for (let e = -1; e <= 1; e++)
    for (let t = -2; t <= 2; t++) {
      let s = n / 2 + e * l,
        d = r / 2 + u * (t + U(e) * 0.5);
      if (!(d < -0.6 * u || d > r + 0.6 * u)) {
        (i.save(), i.translate(s, d), i.scale(e ? -1 : 1, 1));
        for (let e = -1; e <= 1; e += 2) {
          (i.save(),
            i.scale(e, 1),
            (i.strokeStyle = `#9cae72`),
            (i.lineWidth = o * 0.0027),
            i.beginPath());
          for (let e = 0; e <= 56; e++) {
            let t = e / 56,
              n = (t - 0.5) * u,
              r = l * (0.42 + 0.075 * G(t * W * 2 - 0.9));
            e === 0 ? i.moveTo(r, n) : i.lineTo(r, n);
          }
          i.stroke();
          for (let e = 0; e < 14; e++) {
            let t = (e + 0.35) / 14,
              n = (t - 0.5) * u,
              r = l * (0.42 + 0.075 * G(t * W * 2 - 0.9));
            (c(
              r,
              n,
              e % 2 ? -2.4 : -0.82,
              R(l, u) * (0.092 + 0.06 * a()),
              e % 4 == 0 ? `#d1bd74` : `#649477`,
            ),
              e % 4 == 2 &&
                ((i.fillStyle = `#db895f`),
                i.beginPath(),
                i.arc(r, n, o * 0.0065, 0, W * 2),
                i.fill()));
          }
          i.restore();
        }
        i.restore();
      }
    }
  for (let e = -1; e <= 1; e++)
    for (let t = -2; t <= 2; t++) {
      let a = n / 2 + e * l,
        o = r / 2 + u * (t + U(e) * 0.5);
      o < -0.6 * u ||
        o > r + 0.6 * u ||
        (i.save(),
        i.translate(a, o),
        i.scale(e ? -1 : 1, 1),
        i.drawImage(s.canvas, -l * 0.49, -u * 0.475, l * 0.98, u * 0.95),
        i.restore());
    }
}
function oe(e, t, n) {
  let { g: r, tag: i, shade: a, w: o, h: s, rng: c, D: l } = e;
  r.clearRect(0, 0, o, s);
  let u = r.createImageData(o, s),
    d = u.data,
    f = n.map((e) => [
      parseInt(e.slice(1, 3), 16),
      parseInt(e.slice(3, 5), 16),
      parseInt(e.slice(5, 7), 16),
    ]),
    p = z(1, B(l / 585)),
    m = l / 1e3,
    h = new Float32Array(s),
    g = new Float32Array(o);
  for (let e = 0; e < s; e++)
    h[e] = G((e * 0.061) / m) * 0.91 + G((e * 0.019) / m) * 1.11;
  for (let e = 0; e < o; e++)
    g[e] = G((e * 0.048) / m) * 0.88 + G((e * 0.022) / m) * 1.22;
  let _ = z(1, l * 0.167),
    v = Array.from({ length: 64 }, () => c() * 13 - 6),
    y = t === 2 ? 2.35 : t === 3 ? 1.6 : t === 6 ? 0.58 : 1.04;
  for (let e = 0; e < s; e++)
    for (let n = 0; n < o; n++) {
      let r = e * o + n,
        l = R(o - 1, z(0, n + B((h[e] + 0.52 * g[n]) * y * m))),
        u = R(s - 1, z(0, e + B((g[n] - 0.4 * h[e]) * y * m))),
        b = u * o + l,
        x = i[b];
      if (!x && t !== 5 && t !== 6) {
        t === 2 &&
          n > p * 3 &&
          e > p * 4 &&
          i[b - 3 * p - 4 * p * o] &&
          ((d[4 * r] = 80),
          (d[4 * r + 1] = 42),
          (d[4 * r + 2] = 20),
          (d[4 * r + 3] = 48));
        continue;
      }
      let S = 4 * r,
        C = t === 6 ? z(1, B(p * (0.82 + 0.26 * g[n] + 0.15 * h[e]))) : p,
        w = l > C ? i[b - C] : x,
        T = l + C < o ? i[b + C] : x,
        E = u > C ? i[b - o * C] : x,
        D = u + C < s ? i[b + o * C] : x,
        O = w !== x || T !== x || E !== x || D !== x,
        k = x,
        A = 0,
        j = 255,
        M = (c() + c() - 1) * 12,
        N = (h[e] + g[n]) * 2;
      if (t === 2)
        (x === 1 && (k = 1),
          (A = w !== x || E !== x ? 20 : T !== x || D !== x ? -17 : N * 0.8));
      else if (t === 3)
        ((j = x === 10 ? 80 : O || x === 1 ? 243 : 187),
          O && w && E && x !== 1 && (A = -32));
      else if (t === 4)
        (x === 1
          ? (k = w === 0 || E === 0 || T === 0 || D === 0 ? 10 : 1)
          : O && (k = w === 0 || E === 0 ? 10 : 1),
          !O && (n + e) % z(4, 5 * p) === 0 && (A = -12));
      else if (t === 5)
        if (x)
          ((A = (a[b] - 157) * 0.105 + N * 1.6),
            O && x !== 1 && (k = w === 0 || E === 0 ? 1 : 9),
            x === 5 && (k = 10),
            x === 10 && O && (k = 1));
        else {
          let t = n + _ * 0.21,
            r = e + _ * 0.46;
          ((A =
            v[V(t / _) + 8 * V(r / _)] +
            N * 1.5 +
            21 * (1 - n / o) -
            (9 * e) / s +
            (t % _ < 1.1 || r % _ < 1.1 ? -12 : 0)),
            O && (A = 36));
        }
      else {
        let e = R(a[b], a[b - +!!l], a[b - (u ? o : 0)]);
        x === 1 ||
        e < 34 ||
        (O && (x === 0 || w === 0 || E === 0 || T === 0 || D === 0))
          ? ((k = 1), (A = 15 + N * 2.3 + M * 1.5 + e * 0.11))
          : O && U(a[b] - a[b - +!!l]) > 56
            ? ((k = 1), (A = 61 + N))
            : x
              ? ((A = N * 1.82 + (a[b] - 133) * 0.19),
                x !== 7 && x !== 8 && (j = x === 10 ? 40 : 154))
              : (j = 0);
      }
      let P = f[k];
      ((d[S] = P[0] + A + M),
        (d[S + 1] = P[1] + A + M),
        (d[S + 2] = P[2] + A * 0.82 + M),
        (d[S + 3] = j));
    }
  if ((r.putImageData(u, 0, 0), t === 4)) {
    ae(e, n);
    return;
  }
  t !== 5 &&
    ((r.globalCompositeOperation = `destination-over`),
    t === 3 && ie(e, n),
    (r.fillStyle = n[0]),
    r.fillRect(0, 0, o, s),
    (r.globalCompositeOperation = `source-over`));
}
function se(e, t, n) {
  if (!(e >= 1 && e <= 6) || !t.width || !t.height) return;
  let r = Y(t, e),
    i = q[e];
  (e === 1 ? re(r, i) : oe(r, e, i),
    n.save(),
    (n.imageSmoothingEnabled = e !== 1),
    n.drawImage(r.g.canvas, 0, 0, t.width, t.height),
    n.restore());
}
function ce(e, t, n) {
  let r = t.width,
    i = t.height,
    a = r * i,
    o = Math.max(r, i) / 1e3;
  if (!a) return;
  let {
      floor: s,
      min: c,
      max: l,
      abs: u,
      sin: d,
      cos: f,
      atan2: p,
      round: m,
      sqrt: h,
      PI: g,
    } = Math,
    _ = (e) => c(1, l(0, e)),
    v = (e, t) => l(0, c(i - 1, s(t))) * r + l(0, c(r - 1, s(e))),
    y = t.getContext(`2d`).getImageData(0, 0, r, i).data,
    b = n.createImageData(r, i),
    x = b.data,
    S = (4301 * e + r * 13 + i * 193) | 0;
  function C() {
    return (
      (S ^= S << 13),
      (S ^= S >>> 17),
      (S ^= S << 5),
      (S >>> 0) / 4294967296
    );
  }
  let w = new Float32Array(65536);
  for (let e = 0; e < 65536; e++) w[e] = C() - 0.5;
  function T(e, t) {
    let n = s(e),
      r = s(t),
      i = e - n,
      a = t - r,
      o = n + 256 * r;
    return (
      (1 - a) * (w[o & 65535] * (1 - i) + w[(o + 1) & 65535] * i) +
      a * (w[(o + 256) & 65535] * (1 - i) + w[(o + 257) & 65535] * i)
    );
  }
  let E = 0,
    D = 0,
    O = 0,
    k = 0,
    A = 0;
  for (let e = 0; e < i; e += 3)
    for (let t = 0; t < r; t += 3) {
      let n = 4 * (e * r + t),
        i = y[n],
        a = y[n + 1],
        o = y[n + 2],
        s = l(i, a, o),
        u = c(i, a, o),
        d = (_((245 - u) / 82) * y[n + 3]) / 255;
      (d < 0.14 && E++,
        s - u < 23 && (D += d),
        (O += d),
        (k += t * d),
        (A += e * d));
    }
  let j = _(((E * 9) / a - 0.08) * 3),
    M = D > O * 0.74,
    N = O * 9 < a * 0.12;
  if (N && O > 0) {
    let t = y.slice(),
      n = l(1, m(o * (e === 7 ? 2.8 : e === 8 ? 1.4 : e === 9 ? 2.3 : 1.7))),
      a = (e) => t[e + 3] * l(0, 245 - c(t[e], t[e + 1], t[e + 2]));
    for (let e = 0; e < i; e++)
      for (let i = 0; i < r; i++) {
        let o = 4 * (i + r * e),
          s = a(o);
        if (s < 3600) continue;
        let c = n * (0.86 + 0.46 * T(i / 29, e / 29));
        for (let r = -n; r <= n; r++)
          for (let u = -n; u <= n; u++) {
            let n = u * u + r * r;
            if (n > c * c + 0.67) continue;
            let d = 4 * v(i + u, e + r);
            a(d) < s * 0.64 &&
              ((y[d] = t[o]),
              (y[d + 1] = t[o + 1]),
              (y[d + 2] = t[o + 2]),
              (y[d + 3] = l(
                y[d + 3] * +(y[d + 3] < 250),
                t[o + 3] * _(1.6 - n / (c * c + 0.67)),
              )));
          }
      }
  }
  let P = O ? k / (r * O) : 0.5,
    F = O ? A / (i * O) : 0.5,
    I = e === 8 || e === 9,
    L = e === 8 ? 0.81 - 0.08 * j : 1,
    ee = r * (1 - L) * (P > 0.53 ? 0.81 : 0.19),
    R = i * (1 - L) * (F < 0.36 ? 0.28 : 0.79),
    z;
  if (I) {
    let t = l(1, m(o * (e === 8 ? 3.3 : 5.4))),
      n = 2 * t + 1,
      s = new Float32Array(a),
      u = new Float32Array(a);
    for (let e = 0; e < a; e++) {
      let t = e * 4;
      u[e] = (_((247 - c(y[t], y[t + 1], y[t + 2])) / 245) * y[t + 3]) / 255;
    }
    for (let e = 0; e < i; e++) {
      let i = 0;
      for (let a = -t; a < r; a++)
        (a + t < r && (i += u[e * r + a + t]),
          a > t && (i -= u[e * r + a - t - 1]),
          a >= 0 && (s[e * r + a] = i / n));
    }
    for (let e = 0; e < r; e++) {
      let a = 0;
      for (let o = -t; o < i; o++)
        (o + t < i && (a += s[(o + t) * r + e]),
          o > t && (a -= s[(o - t - 1) * r + e]),
          o >= 0 && (u[o * r + e] = a / n));
    }
    z = u;
  }
  let B = l(1, o * 135);
  for (let t = 0; t < i; t++) {
    let n = t / i,
      a = t / B,
      s = d(n * 7),
      p = d(n * 12 + 1);
    for (let h = 0; h < r; h++) {
      let g = h / r,
        b = h / B,
        S = t * r + h,
        w = 4 * S,
        E = C() - 0.5,
        D = T(b, a),
        O = T(b * 3, a * 4),
        k = h,
        A = t;
      if (I) {
        let n = e === 8 ? 2.4 : 1.7;
        ((k = (h - ee) / L + o * n * (T(b * 18, a * 19) + E * 0.44)),
          (A = (t - R) / L + o * n * (T(a * 16, b * 17) + E * 0.44)));
      }
      let N = I ? v(k, A) : S,
        P = 4 * N,
        F = y[P],
        H = y[P + 1],
        U = y[P + 2],
        W = l(F, H, U),
        G = c(F, H, U),
        K = W - G,
        q = 0.27 * F + 0.57 * H + 0.16 * U,
        te = k < 0 || k >= r || A < 0 || A >= i ? 0 : y[P + 3] / 255;
      te *= 1 - j * _((G - 215) / 35);
      let ne = 255,
        J = 255,
        Y = 255;
      if (I) {
        let t = z[N],
          o = T(b * 16 + a * 4, a * 56),
          s = D * 0.4 + O * 0.23 + o * 0.27 + E * 0.14,
          u = c(k / r, A / i, 1 - k / r, 1 - A / i),
          p = e === 8 ? _((u + 0.018 + D * 0.045) / 0.112) : 1;
        if (e === 8) {
          let e = (1 - q / 255) * 0.88 + K * 19e-5,
            n = _((e - 0.27) * 1.54 + 0.18 + s * 0.61 + (e - t) * 0.21);
          n = n * 0.87 + 0.13 * e;
          let r = _(n * te * (j + (1 - j) * p) + (u >= 0 ? t * 0.16 * p : 0)),
            i = D * 5 + E * 10 + o * 3;
          ((x[w] = 248 + i - 226 * r),
            (x[w + 1] = 244 + i - 220 * r),
            (x[w + 2] = 231 + i - 206 * r),
            (x[w + 3] = 255));
        } else {
          let e = d((g + 0.19 * n) * 10) + f(12 * n - g * 4) + D * 1.4,
            r = 1 - q / 255,
            i = _(0.65 + 0.17 * e + s * 0.94 + (r - t) * 0.42),
            a = _((r * 1.11 + K * 0.001) * i),
            c = _((F - H) / 110),
            p = _(K / 85);
          ((ne = 27 * (1 - p) + _((F - G) / l(1, K)) * 212 * p + c * 8),
            (J = 34 * (1 - p) + (19 + _((H - G) / l(1, K)) * 149) * p),
            (Y = 31 * (1 - p) + (39 + _((U - G) / l(1, K)) * 103) * p));
          let m = _((a + p * (0.32 + 0.12 * e)) * te),
            h = u < 0 ? 0 : t * (1 - m) * (0.21 + s * 0.24),
            v = D * 4 + E * 8 + o * 2;
          ((x[w] = 251 + v - (251 - ne) * m - 139 * h),
            (x[w + 1] = 246 + v - (246 - J) * m - 156 * h),
            (x[w + 2] = 229 + v - (229 - Y) * m - 145 * h),
            (x[w + 3] = 255));
        }
        continue;
      }
      if (e === 7) {
        let e = _(0.43 + 0.19 * s + 0.16 * g + D * 0.31 + O * 0.12);
        ((ne = 14 + 15 * e), (J = 32 + 104 * e), (Y = 87 + 103 * e));
        let n = _((F - U + H * 0.19) / 125),
          r = q * 0.86;
        if (
          ((F = r + (F - q) * 1.24 + 19 * n + 8),
          (H = r + (H - q) * 1.15 + 13 * n + 12),
          (U = r + (U - q) * 1.15 + 41 - 44 * n),
          M && q < 145)
        )
          ((F = 245), (H = 193 + D * 62), (U = 40 + D * 45));
        else if (q < 96 && j > 0.48 && te > 0.25) {
          let e = l(2, m(o * 8)),
            n = (e, t) => {
              let n = v(e, t) * 4;
              return y[n + 3] < 64 || c(y[n], y[n + 1], y[n + 2]) > 218;
            };
          ((n(h - e, t) && n(h + e, t)) || (n(h, t - e) && n(h, t + e))) &&
            ((F = 245), (H = 212 + D * 44), (U = 105 + D * 46));
        }
      } else if (e === 10) {
        let e = _(0.54 + 0.36 * s + 0.44 * (g - 0.5) + D * 0.66 + O * 0.16);
        ((ne = 76 + 172 * e),
          (J = 172 + 40 * e),
          (Y = 194 - 51 * e),
          (F = 24 + 0.88 * q + (F - q) * 1.16),
          (H = 22 + 0.87 * q + (H - q) * 1.17),
          (U = 45 + 0.78 * q + (U - q) * 1.11));
      } else if (e === 11) {
        let e = _(0.58 + D * 0.58 - 0.27 * n + g * 0.24 + p * 0.11);
        ((ne = 159 + e * 79),
          (J = 180 + e * 48),
          (Y = 179 + e * 18),
          (F = F * 0.77 + 42),
          (H = H * 0.79 + 37),
          (U = U * 0.65 + 66));
      } else {
        let e = _(
            1.05 -
              u(g - 0.32 + 0.11 * n) * 1.8 -
              n * 0.45 +
              D * 0.28 +
              O * 0.23,
          ),
          t = T(b * 1.4, a * 14) * V(n);
        ((ne = 129 + 115 * e + t * 38 + s * 14),
          (J = 159 + 66 * e + t * 28 + D * 32),
          (Y = 198 + 7 * e + D * 23 + t * 28));
        let r = 48 + e * 35 + D * 17 + t * 32;
        ((F = F * 0.66 + r + e * 20),
          (H = H * 0.66 + r + 10),
          (U = U * 0.58 + r + 49 - e * 27));
      }
      let re = E * 10 + D * 8 + O * 6;
      ((x[w] = ne + (F - ne) * te + re),
        (x[w + 1] = J + (H - J) * te + re),
        (x[w + 2] = Y + (U - Y) * te + re),
        (x[w + 3] = 255));
    }
  }
  function V(e) {
    return _((e - 0.37) * 2.6);
  }
  (n.save(), n.putImageData(b, 0, 0), (n.lineCap = `round`));
  function H(e, t, n) {
    return (
      `rgb(` +
      m(l(0, c(255, e))) +
      `,` +
      m(l(0, c(255, t))) +
      `,` +
      m(l(0, c(255, n))) +
      `)`
    );
  }
  function U(e, t) {
    let n = 4 * v(e, t);
    return (x[n] + 2 * x[n + 1] + x[n + 2]) * 0.25;
  }
  function W(e, t, r, i, a, o) {
    ((n.lineWidth = a),
      n.beginPath(),
      n.moveTo(e - r, t - i),
      n.quadraticCurveTo(e - i * o, t + r * o, e + r, t + i),
      n.stroke());
  }
  function G(t, a) {
    let s = t * o,
      u = 0;
    for (let t = s * 0.1; t < i + s * 0.4; t += s, u++)
      for (let m = (u % 2) * s * 0.5; m < r + s * 0.4; m += s) {
        let u = m + (C() - 0.5) * s * 0.88,
          _ = t + (C() - 0.5) * s * 0.88,
          b = 4 * v(u, _),
          S = x[b],
          w = x[b + 1],
          E = x[b + 2],
          D = _ / i,
          O = u / r,
          k = (S + w * 2 + E) * 0.25,
          A = C(),
          j = C() - 0.5;
        if (e === 11) {
          let e = (C() - 0.5) * 106,
            t = j * 65;
          ((n.fillStyle = H(S + t + e, w + t - e * 0.31, E + t - e * 1.22)),
            (n.globalAlpha = 0.67 + 0.27 * C()),
            n.beginPath(),
            n.arc(u, _, s * (0.31 + 0.31 * A), 0, g * 2),
            n.fill());
          continue;
        }
        let M = l(1, s * 0.62),
          P = U(u + M, _) - U(u - M, _),
          F = U(u, _ + M) - U(u, _ - M);
        if (N && !I && y[b + 3] > 96 && c(y[b], y[b + 1], y[b + 2]) < 185)
          continue;
        let L = c(1, h(P * P + F * F) / 89),
          ee = p(P, -F);
        if (I) {
          if (k > 224 || C() > (e === 8 ? 0.58 : 0.39)) continue;
          let t = (246 - k) / 220,
            r = e === 8 ? 1 : 0.72,
            i = L > 0.21 ? ee : T(O * 7, D * 7) * 2 - 0.55,
            a = o * (3 + 17 * A) * (1 - L * 0.62) * r * (N ? 0.23 : 1),
            s = f(i) * a,
            c = d(i) * a;
          n.globalAlpha = 0.07 + t * 0.15;
          let l = j * 93;
          ((n.strokeStyle = H(S * 0.65 + l, w * 0.61 + l, E * 0.71 + l)),
            W(u, _, s, c, o * (0.5 + C() * 2.3), j * 0.44),
            A > 0.58 &&
              ((n.globalAlpha = 0.1),
              (n.strokeStyle = `rgb(254,250,232)`),
              W(
                u + o * 1.3,
                _ + o * 1.9,
                s * 0.87,
                c * 0.87,
                o * 0.73,
                j * 0.63,
              )));
          continue;
        }
        if (e === 10) {
          let e = L > 0.58 ? ee : T(O * 6, D * 7) * 1.4 + 0.38 + j * 0.55,
            t = s * (0.62 + A * 0.78),
            r = s * (0.45 + C() * 0.48),
            i = f(e) * t * 0.5,
            a = d(e) * t * 0.5,
            o = (C() - 0.5) * 135,
            c = 47 * j,
            l = H(S + o + c, w + c - o * 0.28, E - o * 0.95 + c);
          ((n.globalAlpha = 0.9),
            (n.lineCap = `butt`),
            (n.strokeStyle = l),
            W(u, _, i, a, r, j * 0.25),
            (n.globalAlpha = 0.38),
            (n.strokeStyle = H(S + 69, w + 69, E + 37)),
            W(
              u - a * 0.36,
              _ + i * 0.36,
              i * 0.74,
              a * 0.74,
              r * 0.17,
              j * 0.25,
            ));
          continue;
        }
        if (e === 7) {
          let e = (O - 0.31) * r,
            t = (D - 0.32) * i,
            o = (O - 0.79) * r,
            c = (D - 0.68) * i,
            l = e * e + t * t + 1,
            m = o * o + c * c + 1,
            h = l < m * 1.21,
            v = p(t / l - c / m, e / l - o / m) + g * 0.5 + 0.24,
            y = (L > 0.42 ? ee : v + 0.31 * d(11 * D + O * 4)) + j * 0.28,
            b = s * (0.96 + 1.95 * A) * (1 - 0.51 * L),
            x = f(y) * b,
            T = d(y) * b,
            M = (h ? 1 : -1) * (0.17 + C() * 0.29),
            P = s * (0.38 + C() * 0.62),
            F = 98 * j,
            I = A > (N ? 0.991 : 0.92) && k > 93;
          ((n.globalAlpha = a ? 0.81 : 0.64),
            (n.strokeStyle = I
              ? H(247, 196 + F * 0.49, 56)
              : H(S + F * 0.9, w + F, E + F * 0.61)),
            W(u, _, x, T, P, M),
            (n.strokeStyle = I
              ? `#fff7a1`
              : H(S + F + 41, w + F + 45, E + F + 33)),
            (n.globalAlpha = 0.75),
            W(
              u + d(y) * P * 0.28,
              _ - f(y) * P * 0.28,
              x * 0.83,
              T * 0.83,
              P * 0.21,
              M,
            ));
          continue;
        }
        let R =
            (L > 0.65 && D < 0.63 ? ee : 0.25 * d(9 * O + D * 4) * (1 - D)) +
            j * (0.64 - 0.52 * D),
          z = s * (0.51 + A * 1.23) * (1 - 0.49 * L) * (1 + 0.47 * D),
          B = f(R) * z,
          V = d(R) * z,
          G = 63 * j,
          K = A > 0.93 && D > 0.4;
        ((n.globalAlpha = a ? 0.69 : 0.52),
          (n.strokeStyle = K
            ? H(253, 226, 177)
            : H(S + G + 4, w + G * 0.67, E - G * 0.23 + 5)),
          W(u, _, B, V, s * (0.3 + 0.55 * C()), j * 0.32));
      }
  }
  if (I) G(5.3, 0);
  else {
    (e === 7 && (G(11.3, 0), G(6.6, 1)),
      e === 10 && G(11.8, 0),
      e === 11 && G(4.25, 0),
      e === 12 && (G(13.4, 0), G(6.4, 1)));
    let t = document.createElement(`canvas`);
    ((t.width = r), (t.height = i));
    for (let e = 0; e < i; e++)
      for (let t = 0; t < r; t++) {
        let n = 4 * (t + r * e),
          i = l(1, m(o * 2)),
          a = u(
            U(t, e) -
              (U(t - i, e) + U(t + i, e) + U(t, e - i) + U(t, e + i)) * 0.25,
          );
        x[n + 3] =
          y[n + 3] *
          l(
            N && c(y[n], y[n + 1], y[n + 2]) < 185 ? 0.85 : 0,
            _((a - 9) / 44) * 0.92,
          );
      }
    (t.getContext(`2d`).putImageData(b, 0, 0),
      (n.globalAlpha = 1),
      n.drawImage(t, 0, 0),
      (t.width = t.height = 1));
  }
  n.restore();
}
var {
    PI: le,
    floor: ue,
    min: de,
    max: fe,
    abs: pe,
    sin: me,
    cos: he,
    round: ge,
    sqrt: _e,
  } = Math,
  ve = [
    `242328 4c3935 4e5860 856753 a6957e edd9ac 739591 b84936 df9243 c87c68 53656c 303e51`,
    `2c2729 635045 8b715a bba38b ebd8b8 f2cd72 ab5b49 6f8372 418787 7d96aa c58584 b2a069`,
    `32251f 69452b 9c692d d4b26f b94e36 f6cc69 76802f 265641 bc6359 794248 598183 45485b`,
    `382e25 6e4e36 826944 b39b68 edd4a4 a5b092 325d57 548e81 4f7a88 c15336 dc8761 b67a4c`,
    `122e48 1d4462 2f617f 5994ac 9dc8cd f1dbac cc4b34 e28246 eabb53 6b875e 446b66 875349`,
    `332a21 584332 84603c 9b7f50 d1b377 eacb8f 9b4232 a25d3c 6b7858 4c6155 55807a 719098`,
  ].map((e) =>
    e
      .split(` `)
      .map((e) => [0, 2, 4].map((t) => parseInt(e.slice(t, t + 2), 16))),
  );
function ye(e, t) {
  let n = document.createElement(`canvas`);
  return (
    (n.width = e),
    (n.height = t),
    n.getContext(`2d`, { willReadFrequently: !0 })
  );
}
function be(e, t, n, r) {
  e.beginPath();
  for (let [n, r] of t) e.lineTo(n, r);
  (e.closePath(),
    n && ((e.fillStyle = n), e.fill()),
    r && ((e.strokeStyle = r), e.stroke()));
}
function xe(e, t, n, r, i) {
  (e.beginPath(), e.moveTo(t, n), e.lineTo(r, i), e.stroke());
}
function Se(e, t, n, r, i, a, o = 0, s = !1) {
  (e.beginPath(),
    e.ellipse(t, n, r, i, o, 0, le * 2),
    (e.fillStyle = a),
    e.fill(),
    s && e.stroke());
}
function Ce(e, t, n) {
  let r = e.createLinearGradient(0, 0, 0, t);
  return (n.forEach((e, t) => r.addColorStop(t / (n.length - 1), e)), r);
}
function we(e, t, n) {
  let r = e.width,
    i = e.height,
    a = ye(r, i),
    o = ve[t - 13];
  a.drawImage(e, 0, 0);
  let s = a.getImageData(0, 0, r, i),
    c = s.data,
    l = new Uint8Array(r * i),
    u = new Int8Array(32768).fill(-1);
  for (let e = 0, t = 0; e < l.length; e++, t += 4)
    l[e] =
      255 - ((255 - (c[t] + 2 * c[t + 1] + c[t + 2]) / 4) * c[t + 3]) / 255;
  let d = fe(1, ge(0.00135 * n)),
    f = d * r,
    p = fe(4, ge(0.005 * n)),
    m = [0.69, 0.53, 0.38, 0.66, 0.79, 0.8][t - 13];
  for (let e = 0, a = 0; e < i; e++) {
    let s = me(e * 0.018) * n * 0.005;
    for (let n = 0; n < r; n++, a += 4) {
      let h = c[a + 3];
      if (h < 5) continue;
      let g = a >> 2,
        _ = c[a],
        v = c[a + 1],
        y = c[a + 2],
        b = ((_ >> 3) << 10) | ((v >> 3) << 5) | (y >> 3),
        x = u[b];
      if (x < 0) {
        let e = 1 / 0;
        for (let t = 0; t < o.length; t++) {
          let n = o[t],
            r =
              (n[0] - _) ** 2 + 1.17 * (n[1] - v) ** 2 + 0.87 * (n[2] - y) ** 2;
          r < e && ((e = r), (x = t));
        }
        u[b] = x;
      }
      let S = 0,
        C =
          n > d && n < r - d && e > d && e < i - d
            ? fe(pe(l[g - d] - l[g + d]), pe(l[g - f] - l[g + f]))
            : 0;
      if (t === 14) {
        let t = 1 - l[g] / 255;
        (((n + e * 0.62 + s + p * 2) % p) / p < t * 0.49 + 0.06 && (S = 0.58),
          t > 0.52 &&
            (n * 1.2 - e + s + 2 * i) % (p * 1.2) < p * 0.17 &&
            (S = 0.72),
          (S = fe(S, de(0.93, C * 0.008))));
      } else
        t === 16
          ? ((S = de(0.85, C * 0.007)),
            C < 16 && (n * 2 + e) % (p * 3) < 2 && (S = 0.12))
          : (t === 17 || t === 18) && (S = de(0.86, C * 0.008));
      let w = o[x],
        T = o[0];
      for (let e = 0; e < 3; e++)
        c[a + e] = (c[a + e] * (1 - m) + w[e] * m) * (1 - S) + S * T[e];
      (t === 14 || t === 16 || t === 18) && (c[a + 3] = de(255, h * 1.16));
    }
  }
  return (a.putImageData(s, 0, 0), a.canvas);
}
function Te(e, t, n) {
  let r = t.width,
    i = t.height,
    a = de(r, i);
  if (a < 1 || e < 13 || e > 18) return;
  let o = 9101 + r * 49 + i * 61 + e,
    s = () =>
      ((o = (Math.imul(o, 1664525) + 1013904223) | 0) >>> 0) / 4294967296,
    c = n;
  (c.save(),
    (c.lineJoin = `round`),
    (c.lineCap = `round`),
    (c.imageSmoothingEnabled = !0));
  let l = we(t, e, a),
    u = (e) => {
      ((c.fillStyle = e), c.fillRect(0, 0, r, i));
    },
    d = (e, t = 0.5, n = 0.5) =>
      c.drawImage(l, (t - e * 0.5) * r, (n - e * 0.5) * i, e * r, e * i),
    f = (e, t, n) => {
      c.fillStyle = t;
      for (let t = 0; t < e; t++)
        c.fillRect(s() * r, s() * i, (0.3 + s()) * a * n, fe(0.6, a * 8e-4));
    };
  if (e === 13) {
    let e = [
      `#ceb997`,
      `#dcc99e`,
      `#b79c78`,
      `#ba8c70`,
      `#a7aaa0`,
      `#c8bdae`,
      `#d9c6ab`,
      `#758786`,
      `#c7a98d`,
    ];
    u(`#bca58c`);
    let t = fe(4, ge((r / a) * 4.6)),
      n = fe(4, ge((i / a) * 4.3)),
      o = [];
    for (let e = 0; e <= n; e++) {
      let a = [];
      o.push(a);
      for (let o = 0; o <= t; o++)
        a.push([
          ((o + (o && o < t ? s() * 0.61 - 0.305 : 0)) * r) / t,
          ((e + (e && e < n ? s() * 0.62 - 0.31 : 0)) * i) / n,
        ]);
    }
    function d(t) {
      let n = t.reduce((e, t) => e + t[0], 0) / t.length,
        r = t.reduce((e, t) => e + t[1], 0) / t.length,
        i = s() > 0.81 ? 0.058 : 0.021;
      if (
        (c.save(),
        be(c, t, e[ue(s() * e.length)]),
        c.clip(),
        c.translate(n + (s() - 0.5) * i * a, r + (s() - 0.5) * i * a),
        c.rotate((s() - 0.5) * 0.115),
        c.transform(
          0.99 + s() * 0.06,
          (s() - 0.5) * 0.1,
          (s() - 0.5) * 0.14,
          0.99 + s() * 0.06,
          -n,
          -r,
        ),
        c.drawImage(l, 0, 0),
        s() < 0.24 &&
          ((c.globalAlpha = 0.34),
          (c.globalCompositeOperation = `multiply`),
          c.drawImage(l, (s() - 0.5) * 0.09 * a, (s() - 0.5) * 0.085 * a)),
        (c.globalAlpha = 0.075 + s() * 0.19),
        (c.globalCompositeOperation = s() > 0.5 ? `screen` : `multiply`),
        u(s() > 0.5 ? `#af6035` : `#273854`),
        c.restore(),
        (c.lineWidth = a * (55e-5 + 0.0011 * s())),
        be(c, t, ``, s() > 0.65 ? `#fae5be98` : `#372d2785`),
        s() < 0.27)
      ) {
        (c.save(),
          c.clip(),
          (c.strokeStyle = `#51433055`),
          (c.lineWidth = a * 0.0012));
        for (let e = -12; e < 12; e++)
          xe(
            c,
            n + e * a * 0.009,
            r - a * 0.14,
            n + e * a * 0.009 + a * 0.11,
            r + a * 0.14,
          );
        c.restore();
      }
    }
    for (let e = 0; e < n; e++)
      for (let n = 0; n < t; n++) {
        let t = o[e][n],
          r = o[e][n + 1],
          i = o[e + 1][n],
          a = o[e + 1][n + 1];
        s() < 0.3
          ? d([t, r, a, i])
          : s() < 0.5
            ? (d([t, r, a]), d([t, a, i]))
            : (d([t, r, i]), d([r, a, i]));
      }
    f(7500, `#37221719`, 0.003);
  }
  if (e === 14) {
    u(Ce(c, i, [`#f5e7cb`, `#e6d8be`, `#f8eddb`]));
    let e = ye(80, 80);
    e.drawImage(l, 0, 0, 80, 80);
    let t = e.getImageData(0, 0, 80, 80).data,
      n = 0,
      o = 0,
      s = 0;
    for (let e = 0; e < 6400; e++) {
      let r = t[e * 4 + 3] / 255;
      ((n += r), (o += (e % 80) * r), (s += r * ue(e / 80)));
    }
    let p = r * (n ? 0.4 + (0.2 * o) / (n * 80) : 0.5),
      m = i * (n ? 0.4 + (0.2 * s) / (n * 80) : 0.5),
      h = `#4e4134`;
    for (let e of [-1, 1]) {
      (c.save(), c.translate(p, m), c.scale(e, 1));
      let t = e > 0 ? r - p : p;
      for (let e = 1; e >= 0; e--) {
        let n = t * (e ? 0.78 : 0.936),
          r = i * (e ? 0.276 : -0.336),
          o = e ? -1 : 1;
        (c.beginPath(),
          c.moveTo(0, 0),
          c.bezierCurveTo(n * 0.42, r * 0.26, n * 0.75, r * 1.4, n, r),
          c.bezierCurveTo(n * 1.145, r * 0.66, n * 0.81, r * 0.33, 0, 0),
          c.closePath(),
          (c.fillStyle = e ? `#c0aca0` : `#aec2ae`),
          c.fill(),
          (c.lineWidth = a * 0.002),
          (c.strokeStyle = h),
          c.stroke(),
          c.save(),
          c.clip(),
          (c.strokeStyle = `#4235246b`),
          (c.lineWidth = a * 85e-5));
        for (let e = 0; e < 98; e++) {
          let t = e / 97;
          (c.beginPath(),
            c.moveTo(0, 0),
            c.quadraticCurveTo(
              n * 0.6,
              r * (0.85 - t * 0.73),
              n * 1.08,
              r * (1.38 - t * 1.12),
            ),
            c.stroke());
        }
        for (let e = 0; e < 8; e++)
          ((c.strokeStyle = h),
            (c.lineWidth = a * 0.0014),
            c.beginPath(),
            c.moveTo(0, 0),
            c.quadraticCurveTo(
              n * 0.52,
              r * (0.725 - e * 0.069),
              n * 1.13,
              r * (1.54 - e * 0.195),
            ),
            c.stroke());
        c.restore();
        let s = n * 0.828,
          l = r * 0.78;
        ((c.lineWidth = a * 0.0016), (c.strokeStyle = h));
        for (let [e, t] of [
          [1, `#725546`],
          [0.83, `#dbb468`],
          [0.51, `#45635d`],
          [0.29, `#3a302b`],
        ])
          Se(c, s, l, a * 0.044 * e, a * 0.024 * e, t, -o * 0.75, !0);
        Se(c, s - a * 0.004, l - a * 0.005, a * 0.004, a * 0.004, `#f9efcd`);
      }
      c.restore();
    }
    (c.save(), c.translate(p, m));
    for (let e of [-1, 1])
      (c.beginPath(),
        c.moveTo(0, 0),
        c.bezierCurveTo(
          e * 0.05 * r,
          -0.29 * i,
          e * 0.23 * r,
          -0.505 * i,
          e * 0.27 * r,
          -0.436 * i,
        ),
        (c.strokeStyle = `#564530`),
        (c.lineWidth = a * 0.002),
        c.stroke(),
        Se(
          c,
          e * 0.27 * r,
          -0.436 * i,
          a * 0.009,
          a * 0.016,
          `#b45645`,
          -e * 0.66,
          !0,
        ));
    (c.restore(),
      c.save(),
      (c.shadowColor = `#ffffe5`),
      (c.shadowBlur = a * 0.005),
      d(0.79),
      c.restore(),
      f(18500, `#36221814`, 0.0027));
  }
  if (e === 15) {
    let e = a / 35,
      t = ge(r / e),
      n = ge(i / e),
      o = ye(t, n);
    ((o.imageSmoothingQuality = `high`), o.drawImage(l, 0, 0, t, n));
    let p = o.getImageData(0, 0, t, n).data,
      m = c.createRadialGradient(
        r * 0.48,
        i * 0.42,
        0,
        r * 0.5,
        i * 0.5,
        fe(r, i) * 0.74,
      );
    (m.addColorStop(0, `#d7ad74`),
      m.addColorStop(0.62, `#6e592f`),
      m.addColorStop(1, `#232816`),
      u(m),
      (c.globalAlpha = 0.8),
      d(1),
      (c.globalAlpha = 1));
    let h = [
      `#ac402a`,
      `#dc9744`,
      `#798538`,
      `#ad493b`,
      `#739155`,
      `#aea14d`,
      `#94a941`,
      `#7f4354`,
    ];
    for (let a = 0; a < n; a++)
      for (let o = 0; o < t; o++) {
        let l = 4 * (a * t + o),
          u = p[l + 3] / 255;
        if (u < 0.043) continue;
        let d = p[l],
          f = p[l + 1],
          m = p[l + 2],
          g = e * (0.38 + 0.55 * _e(u)) * (0.78 + s() * 0.45),
          _ = h[(o + ge(a * 0.48) + ue(s() * 3)) % 8],
          v = fe(d, f, m) - de(d, f, m) < 43 ? 0.56 : 0.12,
          y = Number.parseInt(_.slice(1), 16),
          b = (e) =>
            `rgb(` +
            [d, f, m]
              .map((t, n) =>
                ge(
                  de(
                    255,
                    ((1 - v) * t + v * ((y >> (16 - 8 * n)) & 255)) * e + 10,
                  ),
                ),
              )
              .join(`,`) +
            `)`;
        if (
          (c.save(),
          c.translate(
            ((o + 0.5 + (s() - 0.5) * 0.4) * r) / t,
            ((a + 0.5 + (s() - 0.5) * 0.35) * i) / n,
          ),
          c.rotate((s() - 0.5) * 1.5),
          (c.lineWidth = fe(0.5, g * 0.061)),
          (c.strokeStyle = `#291d14`),
          f > d * 1.08 || s() < 0.23)
        ) {
          (c.beginPath(),
            c.moveTo(-g, 0),
            c.bezierCurveTo(-0.48 * g, -g, 0.4 * g, -0.75 * g, g, 0),
            c.bezierCurveTo(0.3 * g, g * 0.72, -g * 0.68, g * 0.7, -g, 0));
          let e = c.createLinearGradient(0, -0.58 * g, 0, 0.52 * g);
          (e.addColorStop(0, b(1.42)),
            e.addColorStop(0.55, b(0.91)),
            e.addColorStop(1, b(0.54)),
            (c.fillStyle = e),
            c.fill(),
            c.stroke(),
            (c.strokeStyle = `#e6c882b0`),
            xe(c, -g, 0, g * 0.88, 0),
            (c.lineWidth = g * 0.04));
          for (let e = -1; e < 2; e++)
            xe(c, e * g * 0.33, 0, e * g * 0.33 + 0.24 * g, -g * 0.36);
        } else {
          let e = g * (0.66 + s() * 0.18),
            t = c.createRadialGradient(
              -0.28 * e,
              -0.41 * e,
              0.02 * e,
              0,
              0,
              e * 1.12,
            );
          (t.addColorStop(0, b(1.65)),
            t.addColorStop(0.47, b(1.11)),
            t.addColorStop(0.92, b(0.54)),
            t.addColorStop(1, b(0.82)),
            (c.fillStyle = t),
            c.beginPath(),
            c.ellipse(0, 0, e, e * (0.9 + s() * 0.25), 0, 0, le * 2),
            c.fill(),
            c.stroke(),
            (c.lineWidth = 0.084 * g),
            xe(c, 0, -e * 0.69, 0.19 * g, -1.05 * e),
            Se(c, -e * 0.35, -e * 0.41, 0.2 * e, 0.09 * e, `#fff3ca91`, -0.6));
        }
        c.restore();
      }
    ((c.globalAlpha = 0.33),
      (c.globalCompositeOperation = `multiply`),
      d(1),
      (c.globalCompositeOperation = `source-over`),
      (c.globalAlpha = 1),
      f(10500, `#3016091a`, 0.003));
  }
  if (e === 16) {
    (u(Ce(c, i, [`#e4c995`, `#efdfba`, `#ebd4a6`])),
      (c.strokeStyle = `#9b723a19`),
      (c.lineWidth = fe(0.45, a * 58e-5)));
    for (let e = 0; e < i; e += fe(3, a * 0.0033)) xe(c, 0, e, r, e);
    for (let e = 0; e < r; e += fe(3, a * 0.0038)) xe(c, e, 0, e, i);
    let e = l.getContext(`2d`);
    (e.save(), (e.globalCompositeOperation = `source-atop`));
    let t = fe(8, a * 0.017);
    e.lineWidth = a * 92e-5;
    for (let n = 0; n < i / t + 1; n++)
      for (let i = 0; i < r / t + 1; i++) {
        let r = t * (i + (n % 2) * 0.5),
          a = n * t;
        for (let n = 0; n < 3; n++)
          (e.beginPath(),
            e.arc(r, a, t * (0.49 - 0.14 * n), Math.PI, 2 * le),
            (e.strokeStyle = n === 1 ? `#663f252f` : `#f2d49670`),
            e.stroke());
        Se(e, r, a - 0.07 * t, t * 0.05, t * 0.067, `#f6dfac80`);
      }
    (e.restore(),
      c.save(),
      c.translate(a * 0.0022, a * 0.0022),
      (c.globalAlpha = 0.39),
      (c.globalCompositeOperation = `multiply`),
      d(0.93),
      c.restore(),
      d(0.93),
      f(24e3, `#693d1e0e`, 0.0035));
  }
  if (e === 17) {
    (u(Ce(c, i, [`#18496f`, `#8eb7ba`, `#e8ddb5`, `#eac590`, `#9cc2b6`])),
      (c.strokeStyle = `#953c2b`),
      (c.lineWidth = 0.001 * a),
      Se(c, r * 0.79, i * 0.19, 0.102 * a, 0.102 * a, `#cf563c`));
    for (let e = 0; e < 9; e++) {
      let e = s() * r,
        t = (0.085 + s() * 0.39) * i;
      ((c.fillStyle = `#f8eacd`),
        c.beginPath(),
        c.roundRect(
          e - r * 0.24,
          t,
          r * (0.15 + s() * 0.32),
          a * (0.003 + s() * 0.013),
          a * 0.007,
        ),
        c.fill());
    }
    for (let e = 0; e < 3; e++) {
      let t = i * (0.59 + e * 0.09),
        n = [[0, i]];
      for (let a = 0; a <= 80; a++) {
        let o = a / 80,
          c = 0.66 + 0.28 * he(o * 12 + e * 2) + 0.09 * he(o * 35 + e);
        n.push([o * r, t - (0.23 - e * 0.064) * i * c + s() * i * 0.012]);
      }
      (n.push([r, i]),
        (c.lineWidth = a * 0.0015),
        be(c, n, [`#9eb6ad`, `#618c94`, `#386584`][e], `#244760`));
    }
    let e = c.createLinearGradient(0, 0.78 * i, 0, i);
    (e.addColorStop(0, `#84aeb7`),
      e.addColorStop(1, `#1a5075`),
      (c.fillStyle = e),
      c.fillRect(0, 0.78 * i, r, 0.22 * i));
    for (let e = 0; e < 185; e++) {
      let e = s() * r,
        t = i * (0.78 + 0.22 * s());
      ((c.lineWidth = a * (8e-4 + s() * 0.0017)),
        (c.strokeStyle = s() > 0.5 ? `#17435f` : `#c3d7c2`),
        xe(c, e, t, e + s() * a * 0.09, t));
    }
    (c.save(),
      (c.shadowOffsetX = a * 0.002),
      (c.shadowOffsetY = a * 0.002),
      (c.shadowColor = `#102d46`),
      d(0.82, 0.5, 0.484),
      c.restore());
    for (let e = 0; e < 3; e++) {
      let t = i * (0.917 + e * 0.039),
        n = [[0, i]];
      for (let a = 0; a <= 170; a++) {
        let o = a / 170;
        n.push([
          o * r,
          t +
            i * 0.013 * me(27 * o + e * 2) +
            i * 0.018 * me(9 * o + e * 0.6) -
            i * 0.026 * he(o * 2 * le),
        ]);
      }
      (n.push([r, i]),
        (c.lineWidth = a * 0.0024),
        be(c, n, [`#4e8897`, `#2e6381`, `#173f62`][e], `#102c44`),
        (c.strokeStyle = `#f3e5c1`),
        (c.lineWidth = a * 0.0033),
        c.beginPath());
      for (let e = 1; e < n.length - 1; e++)
        c.lineTo(n[e][0], n[e][1] + a * 0.004);
      c.stroke();
    }
    f(13e3, `#24180b0f`, 0.002);
  }
  if (e === 18) {
    u(Ce(c, i, [`#d1ba87`, `#f0d3a1`, `#d3b17b`]));
    let e = `#544328`;
    ((c.lineWidth = a * 0.0013), (c.strokeStyle = e));
    function t(t, n, r) {
      (c.save(),
        c.translate(t, n),
        c.scale(r, r),
        (c.lineWidth = 0.012),
        be(
          c,
          [
            [0, -0.49],
            [0.66, -0.34],
            [0.66, 0.16],
            [0, 0],
          ],
          `#ddbe88`,
          e,
        ),
        be(
          c,
          [
            [0.66, -0.34],
            [1, -0.52],
            [1, -0.02],
            [0.66, 0.16],
          ],
          `#ab8d5e`,
          e,
        ));
      for (let t = 0; t < 4; t++) {
        let n = 0.06 + t * 0.15,
          r = n * 0.24;
        (be(
          c,
          [
            [n, r - 0.36],
            [n + 0.108, r - 0.334],
            [n + 0.108, r - 0.02],
            [n, r - 0.045],
          ],
          t === 2 ? `#9f5136` : `#665a42`,
          e,
        ),
          xe(c, n, r - 0.224, n + 0.108, r - 0.196));
      }
      (be(
        c,
        [
          [-0.1, -0.49],
          [0.18, -0.77],
          [0.95, -0.58],
          [0.66, -0.3],
        ],
        `#627062`,
        e,
      ),
        be(
          c,
          [
            [0.66, -0.3],
            [0.95, -0.58],
            [1.13, -0.52],
            [1, -0.5],
          ],
          `#54594b`,
          e,
        ),
        (c.lineWidth = 0.008),
        (c.strokeStyle = `#2e372db0`));
      for (let e = 0; e < 11; e++)
        xe(
          c,
          e * 0.07 - 0.09,
          e * 0.017 - 0.49,
          e * 0.07 + 0.162,
          e * 0.017 - 0.77,
        );
      c.restore();
    }
    (c.save(), (c.globalAlpha = 0.46));
    for (let e = 0; e < 13; e++)
      t(
        (e - 1) * r * 0.09,
        i * (0.094 + 0.028 * me(e)),
        a * (0.085 + 0.064 * s()),
      );
    c.restore();
    for (let e = 0; e < 6; e++)
      (t(-a * 0.1, i * (0.21 + e * 0.14), a * (0.16 + 0.07 * s())),
        t(r - a * 0.108, i * (0.19 + e * 0.14), a * (0.154 + 0.06 * s())));
    ((c.fillStyle = `#8f9c7c`),
      c.beginPath(),
      c.moveTo(0, i * 0.85),
      c.bezierCurveTo(0.42 * r, 0.96 * i, 0.68 * r, 0.77 * i, r, 0.84 * i),
      c.lineTo(r, i),
      c.lineTo(0, i),
      c.closePath(),
      c.fill(),
      c.stroke(),
      (c.strokeStyle = `#54604999`),
      (c.lineWidth = a * 93e-5));
    for (let e = 0; e < 170; e++) {
      let e = s() * r,
        t = i * (0.884 + s() * 0.12);
      xe(c, e, t, e + a * 0.11 * s(), t - a * 0.003);
    }
    d(0.76, 0.5, 0.467);
    let n = (e) => i * (0.959 - 0.112 * me(le * e)),
      o = [],
      l = [];
    for (let e = 0; e <= 60; e++) {
      let t = e / 60,
        s = r * (0.21 + 0.58 * t),
        c = n(t);
      (o.push([s, c]),
        l.unshift([s, c + a * 0.035 + i * 0.06 * (1 - me(le * t))]));
    }
    ((c.lineWidth = a * 0.0018),
      be(c, o.concat(l), `#ab8253`, e),
      (c.strokeStyle = e));
    for (let t = 0; t <= 12; t++) {
      let o = t / 12,
        l = r * (0.21 + 0.58 * o),
        u = n(o),
        d = a * 0.032;
      if (
        (xe(c, l, u, l, u - d),
        Se(c, l, u - d, a * 0.0028, a * 0.0028, e),
        xe(
          c,
          l,
          u + a * 0.004,
          l + (o - 0.5) * a * 0.019,
          u + a * 0.034 + i * 0.059 * (1 - me(le * o)),
        ),
        t &&
          xe(
            c,
            l - (r * 0.58) / 12,
            n((t - 1) / 12) - d * 0.71,
            l,
            u - d * 0.71,
          ),
        t === 0 || t === 12 || s() < 0.42)
      )
        continue;
      let f = l + r * 0.016,
        p = u - a * 0.009;
      (Se(c, f, p - a * 0.035, a * 0.0056, a * 0.0068, `#382b20`),
        be(
          c,
          [
            [f - a * 0.006, p - a * 0.031],
            [f + a * 0.006, p - a * 0.031],
            [f + a * 0.01, p],
            [f - a * 0.011, p],
          ],
          s() > 0.45 ? `#97472c` : `#445f52`,
          e,
        ),
        xe(c, f, p, f + a * 0.007, p + a * 0.009),
        xe(c, f, p, f - a * 0.006, p + a * 0.007));
    }
    f(21e3, `#5a40161c`, 0.003);
  }
  ((l.width = 0), c.restore());
}
var Ee = [
    [`蒙德里安`, `直线`],
    [`马蒂斯`, `色块`],
    [`康定斯基`, `组合`],
    [`威廉·莫里斯`, `图案`],
    [`尾形光琳`, `轮廓`],
    [`丰子恺`, `简笔`],
    [`梵高`, `动态`],
    [`朱耷`, `留白`],
    [`齐白石`, `浓淡`],
    [`西涅克`, `色彩`],
    [`修拉`, `混色`],
    [`莫奈`, `光影`],
    [`布兰查德`, `解构`],
    [`格朗维尔`, `幻想`],
    [`阿尔钦博托`, `重组`],
    [`李嵩`, `细节`],
    [`葛饰北斋`, `空间`],
    [`张择端`, `场景`],
  ],
  De = { effect: 0, strength: 100, layers: [] };
function Oe(e, t) {
  let n = document.createElement(`canvas`);
  return (
    (n.width = Math.max(1, Math.round(e))),
    (n.height = Math.max(1, Math.round(t))),
    n
  );
}
async function ke(e) {
  let t = new Image();
  if (((t.src = e), await t.decode(), !t.naturalWidth || !t.naturalHeight))
    throw Error(`invalid`);
  return t;
}
async function Ae(e) {
  let t = await ke(e),
    n = Math.min(3, 1500 / Math.max(t.naturalWidth, t.naturalHeight)),
    r = Oe(t.naturalWidth * n, t.naturalHeight * n);
  return (
    r
      .getContext(`2d`, { willReadFrequently: !0 })
      .drawImage(t, 0, 0, r.width, r.height),
    r
  );
}
function je(e, t) {
  let n = Oe(t.width, t.height),
    r = n.getContext(`2d`, { willReadFrequently: !0 });
  return ((e <= 6 ? se : e <= 12 ? ce : Te)(e, t, r), n);
}
function Me(e, t, n) {
  let r = e.image.naturalWidth / e.image.naturalHeight,
    i = Math.min(t, r * n) * e.size;
  return { width: i, height: i / r };
}
function Ne(e, t, n, r, i = !1) {
  let { width: a, height: o } = t;
  (r.width !== a || r.height !== o) && ((r.width = a), (r.height = o));
  let s = r.getContext(`2d`);
  if (
    (s.setTransform(1, 0, 0, 1, 0, 0),
    (s.globalAlpha = 1),
    (s.fillStyle = `#fffefa`),
    s.fillRect(0, 0, a, o),
    i || !e.effect || !n
      ? s.drawImage(t, 0, 0)
      : (s.drawImage(n, 0, 0),
        e.strength < 100 &&
          ((s.globalAlpha = 1 - e.strength / 100),
          (s.fillStyle = `#fffefa`),
          s.fillRect(0, 0, a, o),
          s.drawImage(t, 0, 0),
          (s.globalAlpha = 1))),
    !i)
  )
    for (let t of e.layers) {
      let { width: e, height: n } = Me(t, a, o);
      (s.save(),
        s.translate(t.x * a, t.y * o),
        s.rotate((t.angle * Math.PI) / 180),
        s.drawImage(t.image, -e / 2, -n / 2, e, n),
        s.restore());
    }
}
var Pe = (e, t = `image/webp`) =>
    new Promise((n, r) =>
      e.toBlob((e) => (e ? n(e) : r(Error(`format`))), t, 0.97),
    ),
  Fe = `/api/gallery?library=1`;
function Ie(e) {
  return new Promise((t, n) => {
    let r = indexedDB.open(`atelier-library`, 1);
    ((r.onupgradeneeded = () => r.result.createObjectStore(`assets`)),
      (r.onerror = () => n(r.error)),
      (r.onsuccess = () => {
        let i = r.result,
          a = i.transaction(`assets`, `readwrite`),
          o = e(a.objectStore(`assets`));
        ((a.oncomplete = () => {
          (i.close(), t(o.result));
        }),
          (a.onabort = () => {
            (i.close(), n(a.error));
          }));
      }));
  });
}
async function Le(e) {
  let t;
  if (e)
    t = (await Ie((e) => e.getAll()))
      .map(({ blob: e, key: t }) => ({ key: t, url: URL.createObjectURL(e) }))
      .reverse();
  else {
    let e = await fetch(Fe, { cache: `no-store` });
    if (!e.ok) throw Error(`list`);
    let { frames: n } = await e.json();
    t = Object.keys(n)
      .sort()
      .reverse()
      .map((e) => ({ key: e, url: Fe + `&slot=` + e }));
  }
  return t.map((e, n) => ({ ...e, name: `我的素材 ` + (t.length - n) }));
}
async function Re(e, t, n) {
  if (e) {
    n
      ? await Ie((e) => e.put({ key: t, blob: n }, t))
      : await Ie((e) => e.delete(t));
    return;
  }
  let r = await fetch(Fe + `&slot=` + t, {
    method: n ? `PUT` : `DELETE`,
    headers: { "X-Gallery": `1` },
    body: n,
    signal: AbortSignal.timeout(45e3),
  });
  if (!r.ok || !r.headers.get(`content-type`)?.includes(`application/json`))
    throw Error(`save`);
}
var ze = null;
function Be() {
  return (
    (ze ||= import("./snippets-CDI6GecF.js")
      .then(async ({ snippets: e }) => {
        let t = new Map();
        return Promise.all(
          e.map(async ({ index: e, points: n, name: r }) => {
            t.has(e) || t.set(e, ke(drawingURL(e)));
            let i = await t.get(e),
              a = n.map((e) => e[0]),
              o = n.map((e) => e[1]),
              s = Math.min(...a),
              c = Math.min(...o),
              l = Math.max(...a) - s,
              u = Math.max(...o) - c,
              d = Math.min(1, 800 / Math.max(l, u)),
              f = Oe(l * d, u * d),
              p = f.getContext(`2d`);
            (p.scale(d, d), p.translate(-s, -c), p.beginPath());
            for (let [e, t] of n) p.lineTo(e, t);
            (p.closePath(), p.clip(), p.drawImage(i, 0, 0));
            let m = URL.createObjectURL(await Pe(f));
            return ((f.width = 0), { url: m, name: r });
          }),
        );
      })
      .catch((e) => {
        throw ((ze = null), e);
      })),
    ze
  );
}
var Ve = [
    [
      `帽檐横着伸出去，两条细腿竖着往下走，斜斜的手臂一下就跳出来了。`,
      `粉衣裳和蓝裤子都轻轻的，我还发现左上角有一小块柠檬黄。`,
      `你给小鼻子点了两点，帽子上的棕色却是一笔一笔慢慢铺开的。`,
      `帽子后面鼓出圆圆的一截，只看外面那圈线，我也能认出他戴着帽子。`,
      `两只胳膊一高一低，我也跟着伸出了手，想知道他在向谁打招呼。`,
      `你把小人放在偏右的地方，左边留了好大一片，刚好够他把手举高。`,
    ],
    [
      `兔子的长耳朵朝右上方竖起，两根气球线朝左边散开，像个小扇子。`,
      `两只玫红色气球好亮，隔着一片天空，和右下方的粉花遥遥相望。`,
      `你把兔肚子分成一瓣一瓣的，浅浅的线藏在橙色里，像剥开的橘子。`,
      `歪歪的长耳朵配上圆肚皮，我用手遮住兔子的小脸，还是一眼认出了它。`,
      `小兔子的脚已经离开了草地，两只气球拉着它，连耳朵也歪向一边。`,
      `云朵在上，尖尖的草地在下，中间留出的那片天空，正好让兔子飞过。`,
    ],
    [
      `方脑袋、长方身子和圆眼睛挤在一起，机器人站得稳稳的，眼睛却在转。`,
      `明黄的脑袋下跳出一块亮粉色，蓝色的脚又把我的目光带到了最下边。`,
      `你把深蓝的脚画成一圈一圈的，仔细看，底下还藏着一排短短的细线。`,
      `头顶伸出两根小天线，腿边全是弯弯的波浪，我闭上眼也能画出它的样子。`,
      `机器人胸口的线一上一下，两条腿也像弹簧，我都想跟着它蹦一下了。`,
      `机器人把两只手伸到身体外面，手和肚皮之间的小空隙，让我看清了弯弯的胳膊。`,
    ],
    [
      `蜗牛壳里有好多线从一个地方出发，像把圆圆的轮子分成了好几块。`,
      `蜗牛壳上的红、蓝、黄轮流露面，我的眼睛不知不觉跟着转了一圈。`,
      `小方格、小圆泡和小三角挨在一起，你给蜗牛的每一间小屋都换了花纹。`,
      `细细的眼睛柄顶着大眼珠，背上又隆起一个大圆壳，这个侧影真好认。`,
      `蜗牛伸长脖子，脚下竟然飘着一朵云，我觉得它比地上的花走得还高。`,
      `大蜗牛占了天空最宽的地方，脚下的树变得好小，像从飞船往下看。`,
    ],
    [
      `乌龟横着伸长身体，兔子竖起两只耳朵，它们一个在高处，一个在低处。`,
      `黄黄的龟壳围了一圈粉红，旁边的蓝兔子看起来凉快得像刚洗过澡。`,
      `我凑近才发现，乌龟背上开着小花，脚边还点着几粒亮亮的小白点。`,
      `乌龟背上是圆圆的拱顶，兔子头上是两条长耳朵，光看头顶就能猜出它们。`,
      `乌龟把头伸向右边，蓝兔子正好朝左看，像是两位老朋友在路上碰见了。`,
      `你把字也放进了画里，小动物之间留了一条宽宽的路，够它们跑上一场。`,
    ],
    [
      `一扇扇方窗里排着横线，圆拱门却悄悄弯了个腰，站在窗子下面。`,
      `左边是深绿，右边是亮亮的黄绿，两座房子都有粉红的门，像约好的一样。`,
      `仙人掌边上长着一根根小刺，门板上也有一排细线，方向却不一样。`,
      `仙人掌伸出弯胳膊，头顶还戴了个宽边帽，屋顶也跟着变得有趣了。`,
      `两座长满小刺的房子伸出了胳膊，我总觉得它们下一秒就要拉上手了。`,
      `大屋旁边挤着小屋，屋顶上还空着好大一片天，最高的小刺也有了位置。`,
    ],
    [
      `两边的格子排得齐齐的，中间的黄地毯越走越窄，把我的眼睛带到座位前。`,
      `橙白方格铺了满地，绿叶子小人一站上去，我就能从人群里找到它们。`,
      `每颗小脑袋上都长着叶子，你还给它们换了衣裳，连手里拿的东西也不一样。`,
      `小小的圆脑袋顶着几片叶子，旁边还有细长的脑袋，个个都像能站起来的蔬菜。`,
      `有人举着长杆，有人在吹奏，还有人在扫地，我的眼睛都快忙不过来了。`,
      `中间这条路越往远处越窄，左右两排小人把路让了出来，像在等谁进场。`,
    ],
    [
      `左边树下的细线一根根垂下来，右边长尾巴却往上翘，刚好一上一下。`,
      `树上是薄荷绿，地上是红褐色，几朵小红花夹在中间，一下就被我找到了。`,
      `树冠里有一颗颗浅色小点，脚下的泥土却涂得又厚又深，看着像两种手感。`,
      `长尾巴弯到半空，嘴里露出一排尖牙，看着轮廓我就想学它张大嘴巴。`,
      `小家伙张开双手，旁边的大恐龙也张开了嘴，这一刻像被你按下了暂停键。`,
      `大树和长尾巴一左一右，中间留了一块亮亮的地方，刚好能看见两个小伙伴。`,
    ],
    [
      `圆脑袋上伸出一排细线，两只胳膊折成了角，像在给大脑袋搭个小架子。`,
      `亮黄的脸下面藏着一件彩色衣裳，我还发现两只脚穿了不同颜色的鞋。`,
      `小人头顶的细线有的开出小花，有的举起小旗，真像一座小小的花园。`,
      `圆脑袋，两只叉腰的手，脚上两只尖尖的鞋，几笔就摆出了神气的姿势。`,
      `小人把手一叉，头上的小旗也竖了起来，像要大声宣布一个自己的秘密。`,
      `小人左边是一大团彩色，右边竖着一排字，两边隔着空白也能互相打招呼。`,
    ],
    [
      `短短的雨点一排排落下，天上的折线却拐来拐去，我的眼睛跟着换了方向。`,
      `蓝雨点从绿树旁落下，树下那一点红裙子，隔着好远也能被看见。`,
      `树叶上点着黄绿小圆点，树干上一笔深一笔浅，雨点也有长有短。`,
      `树冠的边像一团团鼓起来的泡泡，树干弯了一点，像给小人撑开一把伞。`,
      `雨点直直往下掉，树下的小人却把手伸出来了，像在接一滴凉凉的雨。`,
      `三棵树排成一片小树林，中间那一棵弯了腰，树旁就露出一个小小的人。`,
    ],
    [
      `圆足球旁边伸出几条斜线，几位小伙伴分散在四周，像围成了一座小球场。`,
      `左边一大块蓝和右边一大块粉围住了橙色的小家伙，我一眼就看到了它。`,
      `足球上小块的黑和白拼得真仔细，我还看见球边有几条短短的弯线。`,
      `一个头顶尖尖的，一个耳朵垂到地上，光看外形就知道这群朋友各有脾气。`,
      `球还悬在空中，小伙伴有的斜着眼看，有的张着嘴，谁都没告诉我它会落在哪。`,
      `球和小伙伴之间隔着好几块空地，我的眼睛正好能沿着这些空地追着球跑。`,
    ],
    [
      `一根竖杆把车窗分成两边，车顶长长的猫横着一躺，就像搭起了一座小桥。`,
      `蓝猫、绿猫、粉猫挤在车里，紫猫从中间探出头来，一种颜色就是一位乘客。`,
      `车顶的猫垂下三条细线，仔细一看，每条线上还挂了一条小鱼。`,
      `车顶上躺着一只长长的猫，右边还伸出一根弯尾巴，这辆车太好认了。`,
      `猫咪乘客挤在窗前，气球都飞起来了，车顶那只猫却舒舒服服地趴着。`,
      `你让小紫猫挡住了绿猫的半个身子，我一下子就知道谁坐在前排了。`,
    ],
    [
      `长长的边一层压着一层，越往上越短，最顶上的蜡烛也跟着站得高高的。`,
      `只用了细细的黑线，白色就变成了好多层奶油，我仿佛尝到了甜味。`,
      `我沿着蛋糕一层层地找，先找到一串爱心，又找到一排往下滴的奶油。`,
      `边缘一层层往里收，最上面插着小蜡烛，光看外形就知道这是个大蛋糕。`,
      `小小的人站在蛋糕旁边，得把头抬得多高，才能看见最上面的蜡烛呀。`,
      `底下的小人比一层奶油还矮，你让这么大的蛋糕看起来像一座能爬的小山。`,
    ],
    [
      `两根长杆一直伸到画的上边，两只手斜斜地搭过去，把长杆和小人连了起来。`,
      `左边的脸黑乎乎的，右边的脸红彤彤的，两张脸隔着好远也能相互照应。`,
      `衣服上的横线和竖线织成小格子，右边的黑鞋子却涂得满满的，很有分量。`,
      `两个人都戴了帽子，一个帽顶短短方方，一个帽顶又高又圆，真好分辨。`,
      `两个人各举一根比自己高得多的长杆，右边的小人笑起来，脚都歪向一边了。`,
      `小人站在画的下方，长杆一下子伸到顶上，中间那片空白显得特别高。`,
    ],
  ],
  He = [0, 1, 0, 2, 3, 3, 4, 5, 2, 1, 1, 5, 0, 4, 3, 2, 5, 4],
  Ue = [
    `小人的帽子`,
    `小兔子`,
    `机器人`,
    `蜗牛壳`,
    `小乌龟`,
    `仙人掌小屋`,
    `绿叶小人`,
    `大恐龙`,
    `小人的脸`,
    `大树`,
    `足球`,
    `猫咪巴士`,
    `大蛋糕`,
    `长杆`,
  ],
  We = [
    `小帽檐`,
    `小气球`,
    `小天线`,
    `小圆泡`,
    `小花`,
    `小方窗`,
    `小叶子`,
    `小红花`,
    `小旗子`,
    `小雨点`,
    `小足球`,
    `小鱼`,
    `小爱心`,
    `小格子`,
  ],
  Ge = [
    [
      `试着只用横线和竖线，给@搭个刚好装得下的小房间吧。`,
      `假如一条直线要从@旁边穿过，你想让它横着走，还是竖着走？`,
      `用三条直线给@画条出发的路，你想让这条路在哪里转弯？`,
      `把两支铅笔横竖摆在画前，你想用它们把@单独框在哪里？`,
    ],
    [
      `要是给@剪一张彩纸当背景，哪种颜色能让它一下跳出来？`,
      `挑两张喜欢的彩纸，给@换套新衣服，哪一块要剪得最大？`,
      `试着把@想成一块彩纸，你会在旁边贴一块什么颜色的好朋友？`,
      `假如只许留两大块颜色，你会把哪一块留给@，哪一块送给天空？`,
    ],
    [
      `假如@要和一个圆、一个三角形玩跷跷板，你想让谁坐中间？`,
      `把@想成一声鼓响，旁边再添几个圆点，会敲出怎样的节拍？`,
      `画一个大圆和三个小点，围着@转一圈，你想让哪两个挨得最近？`,
      `如果把@变成一个简单的形状，你会找哪些小形状陪它一起跳舞？`,
    ],
    [
      `让#一大一小接着排成队，能不能接成一条漂亮的花边？`,
      `照着#做一枚印章，在一张纸上盖满它，试试每排都错开半步吧。`,
      `我想请#当花布上的主角，你会在两个这样的图案中间添什么？`,
      `给#找个搭档，轮流排成一圈，看看能不能做成一只花盘子。`,
    ],
    [
      `如果@变成窗前的影子，你最想留下外面那一圈线的哪处转弯？`,
      `用手指沿着@的外边走一周，在哪个弯弯的地方最想停一下？`,
      `要是从一张彩纸上剪出@，你觉得哪一小段边最不能剪掉？`,
      `想象@躲到白布后面，灯一亮，你会从影子的哪一处认出它？`,
    ],
    [
      `要是只能用五笔画出@，你会先画哪一笔，又舍不得省掉哪一笔？`,
      `试试用一根线画出@，让笔尖一直走，走到哪里你就认出它了？`,
      `在手心里偷偷画一遍@，要画出哪几笔，朋友才会一下猜中？`,
      `把@画得只有指甲盖那么小，挑几根最有意思的线把它留下来吧。`,
    ],
    [
      `试着用几笔短短的线画一阵风，你想让风从@的哪边吹过来？`,
      `让笔尖在@周围跑一圈，快的地方用长线，慢的地方用短线试试。`,
      `如果@忽然动一下，你想用一串小弯线还是几道长线画出它的速度？`,
      `沿着@旁边画三笔，让它们朝同一个方向跑，看看谁先动起来。`,
    ],
    [
      `如果有一块地方要留给风，一笔也不画，你想把哪一块空出来？`,
      `用手掌轻轻盖住一小片空白，再拿开，哪一次让你觉得更自在？`,
      `假如你想让@悄悄地待一会儿，会在它的哪一边多留一点空白？`,
      `找一小块你舍不得画满的地方，猜猜那里能藏下多大的声音？`,
    ],
    [
      `蘸一点水，照着#从深到浅画三次，哪一个像在远处？`,
      `用同一种颜色画两次#，一次轻轻落笔，一次用点力，感觉有什么不同？`,
      `试着在#旁边画一道淡淡的影子，看看原来那笔是不是显得更浓了？`,
      `在另一张纸上画一排#，让颜色越走越淡，排在最后的像躲到哪儿了？`,
    ],
    [
      `如果给@围上一圈小色点，你想让暖暖的橙点多，还是凉凉的蓝点多？`,
      `选一种亮色和一种暗色，轮流点在@旁边，哪一颗看起来特别亮？`,
      `想给@点一串会发光的小灯吗？试着把黄点放在紫点旁边。`,
      `挑两种相差很远的颜色，在@边上点一圈，哪一种看着像往前跑了？`,
    ],
    [
      `在@身旁把蓝点和黄点挤在一起，退后三步看，它们有没有变成另一种颜色？`,
      `把红点和黄点交错排成一小片，眯起眼睛看，你能找出橙色吗？`,
      `试试在纸角点一片蓝点和红点，先凑近再走远，你的眼睛把它们调成了什么色？`,
      `把两种色点一半挤紧，一半分开，站远一点看，哪一半先变了颜色？`,
    ],
    [
      `假如早晨的阳光从左边照进来，@的哪一小块会最先亮起来？`,
      `太阳快下山了，给@添一道长长的影子，你想让影子躺向哪边？`,
      `如果一朵云刚好挡住半边太阳，你想把哪一块光留在@身上？`,
      `想象@在清晨和傍晚各出现一次，你会给它换上哪两种光？`,
    ],
    [
      `试着把@分成三片，把其中一片转个方向，你还能认出它吗？`,
      `从正面看一次，再绕到旁边看一次，你想把@的哪两面画在一起？`,
      `如果把@拆成几块拼图，把最小的一块挪到最上面，会发现什么？`,
      `假如能把@的前面和后面同时摊在纸上，最想让大家看见哪一面？`,
    ],
    [
      `到了晚上，#忽然开口说话了，它会先把哪个秘密告诉大家？`,
      `想一想，要是@今天能请假去旅行，它最想带谁一起出发？`,
      `嘘，@刚刚学会了一个小魔法，你猜它会把身边的什么变个样？`,
      `要是#长出一双小脚，趁大家睡着偷偷跑走，它会跑去找谁玩？`,
    ],
    [
      `画一对#当作眼睛，再从画里借个形状当嘴巴，能拼出谁的脸？`,
      `如果只用水果和叶子来拼出@，你会先拿哪一种来拼最大的那一块？`,
      `从画里借来#，再找两样别的东西，试着把它们拼成一只小动物吧。`,
      `让#变成新朋友的鼻子，哪两样东西适合搬过来给它当耳朵？`,
    ],
    [
      `如果拿放大镜看看#，你还想在上面藏一个怎样的小秘密？`,
      `假如有只小蚂蚁停在#上，它会发现什么只有凑得很近才看得清的东西？`,
      `给#添一处只有你知道的小记号，再请朋友来找，看看他找不找得到。`,
      `要是把#单独画得和手掌一样大，你最想让大家看清哪一小处？`,
    ],
    [
      `在近处和远处各画一次#，想想看，哪一个可以小到只有米粒那么大？`,
      `想象你趴在地上看@，它会挡住画里的什么，又会露出什么？`,
      `如果坐上风筝，从很高的地方往下看，@会变成多大的一小块？`,
      `把#画在最靠近你的地方，让它大得伸出纸边，远处会显得多远呢？`,
    ],
    [
      `要是再过一分钟，这里会多出谁？把它悄悄画在故事要发生的地方吧。`,
      `沿着画的一边慢慢走到另一边，路上最想在哪儿停下来听一听？`,
      `如果把这张画往右边再接一张纸，你想让哪个新朋友从那边走过来？`,
      `画里的故事已经开始了，谁会先发出声音，又有谁会转过头来听？`,
    ],
  ],
  Ke = [
    `左上角`,
    `上方`,
    `右上角`,
    `左边`,
    `正中间`,
    `右边`,
    `左下角`,
    `下方`,
    `右下角`,
  ];
const hueNames = ["黑色", "深灰色", "灰色", "浅灰色", "白色", "粉色", "暗红色", "红色", "棕色", "浅橙色", "橙色", "黄色", "黄绿色", "绿色", "青绿色", "深蓝色", "浅蓝色", "蓝色", "紫色", "紫红色"];
function qe(e, t, n, r, a) {
  if (r < 57) return 0;
  if (a < 0.115 * r + 4)
    return r < 120 ? 1 : r < 179 ? 2 : r < 225 ? 3 : 4;
  let o = 60 * (r === e ? (t-n)/a : r === t ? 2+(n-e)/a : 4+(e-t)/a) + 360;
  if (o >= 360) o -= 360;
  return o < 13 || o >= 347
    ? t > 135 && n > 135
      ? 5
      : r < 135
        ? 6
        : 7
    : o < 45
      ? r < 175
        ? 8
        : a < 91
          ? 9
          : 10
      : o < 67
        ? 11
        : o < 82
          ? 12
          : o < 160
            ? 13
            : o < 186
              ? 14
              : o < 249
                ? r < 143
                  ? 15
                  : e > 115
                    ? 16
                    : 17
                : o < 313
                  ? 18
                  : r > 175
                    ? 5
                    : 19;
}
function Je(e) {
  if (!e?.width || !e.height) return null;
  let t = e.getContext(`2d`);
  if (!t) return null;
  let n = e.width,
    r = e.height,
    i,
    a = n,
    o = r;
  if (e.ownerDocument && Math.max(n, r) > 240) {
    let t = e.ownerDocument.createElement(`canvas`);
    ((a = t.width = Math.max(1, Math.round((n * 240) / Math.max(n, r)))),
      (o = t.height = Math.max(1, Math.round((r * 240) / Math.max(n, r)))));
    let s = t.getContext(`2d`);
    if (!s) return null;
    (s.drawImage(e, 0, 0, a, o), (i = s.getImageData(0, 0, a, o).data));
  } else i = t.getImageData(0, 0, n, r).data;
  return analyzePixels(i,a,o)
}
function analyzePixels(i,a,o){
  // 每个分区保留横纵梯度、亮度、变化量、墨量与像素数。
  const cells=new Float64Array(9*6)
  let
    // 每种颜色连续存储总量和九格分量，按首次出现的顺序打破并列。
    c = new Float64Array(hueNames.length*10), ranked = [],
    // 同一行从左到右更新。覆盖前先取上一行亮度，保留原来的 Float32 舍入。
    l = new Float32Array(a), edges = [0, Math.ceil(a/3), Math.ceil(2*a/3), a],
    u = 0,
    d = 0,
    f = a,
    p = 0,
    m = o,
    h = 0;
  for (let y=0;y<o;y++) {
    const row = Math.floor(3*y/o)*3;
    for (let col=0;col<3;col++) {
      const cell=row+col, k=6*cell, end=edges[col+1];
      cells[k+5]+=end-edges[col];
      let dx=cells[k],dy=cells[k+1],light=cells[k+2],changes=cells[k+3],ink=cells[k+4];
      for(let x=edges[col], j=4*(y*a+x);x<end;x++,j+=4) {
        // 仅跳过上方和左侧亮度均为 255 的透明像素，保留边界和跨行梯度。
        if(!i[j+3]&&x&&l[x-1]===255&&l[x]===255){
          light+=255;continue;
        }
        const red=i[j], green=i[j+1], blue=i[j+2], alpha=i[j+3]/255;
        const lum=0.2126*red+0.7152*green+0.0722*blue;
        const w=255-alpha*(255-lum);
        const tx=x?Math.abs(w-l[x-1]):0, ty=y?Math.abs(w-l[x]):0;
        l[x]=w;
        dx+=tx; dy+=ty; light+=w;
        changes+=Math.min(100,tx+ty);
        if(alpha<0.06)continue;
        const peak=Math.max(red,green,blue), spread=peak-Math.min(red,green,blue);
        if(lum>240 && spread<20)continue;
        const mass=alpha*Math.min(1,Math.max(255-lum,spread*1.6)/75);
        ink+=alpha; d+=alpha; u+=mass;
        if(mass>0.13){
          f=Math.min(f,x); p=Math.max(p,x);
          m=Math.min(m,y); h=Math.max(h,y);
        }
        const hue=qe(red,green,blue,peak,spread), offset=hue*10;
        if(!c[offset])ranked.push(hue);
        c[offset]+=mass;
        c[offset+1+cell]+=mass;
      }
      cells[k]=dx; cells[k+1]=dy; cells[k+2]=light; cells[k+3]=changes; cells[k+4]=ink;
    }
  }
  if (u < 1 || d < 3) return null;
  return describePainting(cells,c,ranked,u,p-f,h-m)
}
function describePainting(cells,c,ranked,u,width,height){
  const s=Array.from({length:9},(_,index)=>{
    const k=index*6, pixels=cells[k+5], count=Math.max(1,pixels)
    return {x:cells[k],y:cells[k+1],light:cells[k+2]/count,changes:cells[k+3]/count,ink:cells[k+4]/count,pixels}
  })
  let g = ranked.sort((e,t)=>c[t*10]-c[e*10]).map(h=>[hueNames[h],{mass:c[h*10],byPlace:c.subarray(h*10+1,h*10+10)}]),
    [_, v] = g[0],
    y = (e) => e.indexOf(Math.max(...e)),
    b = Ke[y(v.byPlace)],
    x = s.map((e, t) => t).filter((e) => s[e].pixels > 0),
    S = (e) => [...x].sort((t, n) => s[n][e] - s[t][e]),
    C = S(`light`).pop(),
    w = S(`light`)[0],
    T = S(`changes`)[0],
    E = S(`ink`).pop(),
    D = S(`ink`)[0],
    O = Ke[C],
    k = Ke[w],
    A = Ke[E],
    j = Ke[D],
    M = Ke[T],
    N = s[D].ink - s[E].ink > 0.035,
    P = width > height * 1.26,
    F = height > width * 1.26,
    I = P
      ? `这幅画里的笔迹向左右伸展开来，像一双张开的手。`
      : F
        ? `画里的笔迹从上到下伸得长长的，我忍不住从头看到脚。`
        : `把画里的笔迹轻轻圈起来，横着和竖着占的地方差不多大。`,
    L = N ? `画的` + j + `铺了更多笔迹，` + A + `却透出一片轻轻的纸色。` : I,
    ee =
      s[w].light - s[C].light > 7
        ? `我从较亮的` + k + `看到颜色较深的` + O + `，眼睛像走过了一段小路。`
        : `我眯起眼睛看，画面各处的明暗很接近，像披上了一层薄纱。`,
    R =
      s[T].changes > 1.5
        ? `我在` + M + `慢了下来，这里的深浅变化特别多，值得凑近瞧瞧。`
        : ee,
    z = s[T],
    B =
      z.changes < 1.5
        ? I
        : z.x > z.y * 1.4
          ? `在` + M + `，从左到右看，明暗比上下看时变得更快。`
          : z.y > z.x * 1.4
            ? `在` + M + `，从上往下看，明暗比左右看时变得更快。`
            : R,
    V = g.find(([e, t], n) => n > 0 && t.mass > u * 0.028 && e !== `白色`),
    H = `我在` + b + `找到了` + _ + `，它也是整幅画里很显眼的一种颜色。`;
  if (V) {
    let e = Ke[y(V[1].byPlace)];
    H =
      e === b
        ? `我在` + b + `找到了` + _ + `和` + V[0] + `，两种颜色在这里碰面了。`
        : `我先看见` + b + `的` + _ + `，接着又在` + e + `找到了` + V[0] + `。`;
  }
  let U =
      v.byPlace.filter((e) => e > v.mass * 0.04).length >= 3
        ? `画里的` + _ + `分散在好几个地方，我从` + b + `出发，沿途都能找见它。`
        : H,
    W = N ? `我把画分成九个小窗，` + j + `那一格里的笔迹占了好大的地方。` : I,
    G =
      s[T].changes > 1.5
        ? `沿着` + M + `深浅交接的地方走，手指要拐好几次弯才走得完。`
        : I,
    K =
      s[w].light - s[C].light > 7
        ? `我先注意到` + O + `沉沉的颜色，把眼睛移到` + k + `，画面就亮了起来。`
        : ee,
    q =
      s[T].changes > 1.5
        ? `把` + M + `单独圈出来瞧，我发现小小一块里装了好多深深浅浅的变化。`
        : ee,
    te =
      `要我从画里挑一块颜色做拼图，我会挑` +
      b +
      `的` +
      _ +
      `，一眼就能找到它。`,
    ne = N
      ? `我的目光从笔迹挤得密的` + j + `出发，走到` + A + `，一下子宽敞起来了。`
      : ee,
    J = N
      ? `我发现` + j + `很热闹，` + A + `却安安静静，像在等一位迟到的小伙伴。`
      : U,
    Y =
      `我盯着` + b + `的` + _ + `看了好一会儿，越看越想知道里面有没有小秘密。`,
    re =
      s[T].changes > 1.5
        ? `到了` + M + `，深浅变化一下子密起来，眼睛跟着跳起了一支小小的舞。`
        : I,
    ie = V
      ? `我想用眼睛调一调色，先从画里借点` + _ + `，再借一点` + V[0] + `。`
      : U,
    ae =
      `把其他地方遮一遮，光看` + b + `的` + _ + `，就能发现一个小小的画中画。`,
    oe = `我先记住` + b + `那一抹` + _ + `，合上眼睛，这块颜色好像还在。`;
  return {
    signals: [B, H, W, U, G, oe, re, L, ee, H, ie, K, ae, Y, te, q, ne, J],
  };
}
var Ye = [
  `如果用一横一竖把画分成四块，你想让哪一块住进最多的线条？`,
  `剪一块彩纸衬在这抹颜色旁边，选什么颜色能让它一下子跳出来？`,
  `请一个圆和一个三角形到画里做客，你想让它们靠在一起还是分开坐？`,
  `挑一小块最喜欢的花纹，在纸条上接着画三次，能变成一圈花边吗？`,
  `用手指沿着最喜欢的一块颜色绕一圈，你会在哪个转弯的地方停下来？`,
  `如果只用三笔给朋友讲这张画，你最舍不得漏掉哪一笔呢？`,
  `用几道短线画出吹进这里的风，哪一笔跑得最快，哪一笔会打转？`,
  `假如要给一阵风留个看不见的座位，你想把画里的哪一小片留给它？`,
  `在另一张纸上试一试，同一支笔从轻到重画三下，会出现几种深浅呢？`,
  `想请两种颜色来做邻居吗？让一颗橙点靠在蓝点旁边，看谁先亮起来。`,
  `把小小的蓝点和黄点挤在一起，退后三步，它们在你眼里变成了什么色？`,
  `让一束太阳光偷偷照进来，你最想让光停在哪里，又想把影子藏在哪儿？`,
  `用两张纸遮住画的一部分，只露出一个角，你觉得它像什么新东西？`,
  `假如这里藏着一扇会说话的小门，打开它，你猜最先跑出来的是谁？`,
  `把这一小片颜色想成小动物的耳朵，你会从哪儿借来它的鼻子？`,
  `用手指搭个小窗框，把这里圈起来，有没有一小笔是刚才没发现的？`,
  `假如你变得和一粒米一样小，从画里的近处走向远处，第一步想去哪儿？`,
  `想象这张画会慢慢动起来，哪里会先有声音，哪里还在安静地等着？`,
];
// Ae 每次打开作品都会创建新的只读原稿，叠加和换风格只写入预览画布。
const reviewsByCanvas = new WeakMap();
function Xe(e, t, n) {
  let r = Number.isInteger(e) && e >= 1 && e <= 18 ? e - 1 : 0;
  if (t !== null && Number.isInteger(t) && t >= 0 && t < Ve.length) {
    let e = Ve[t],
      n = Ge[r][(t * 3 + r + Math.floor(t / 4)) % 4];
    return e[He[r]] + n.replace(/@/g, Ue[t]).replace(/#/g, We[t]);
  }
  let i = null;
  try {
    i = reviewsByCanvas.get(n);
    if (!i) {
      i = Je(n);
      if (i) reviewsByCanvas.set(n, i);
    }
  } catch {}
  return i
    ? i.signals[r] + Ye[r]
    : `我还看不清这幅画的笔迹，想先听你说说。你最想让我看哪一小块？可以用手指沿着它走一圈，告诉我它像什么吗？`;
}
var {
    sin: Ze,
    cos: Qe,
    atan2: $e,
    hypot: et,
    sqrt: tt,
    PI: nt,
    max: rt,
    min: it,
    abs: at,
  } = Math,
  ot = nt / 2,
  st = (e, t, n) => rt(e, it(t, n)),
  ct = (e, t, n) => e + (t - e) * n,
  lt = (e) => e - 2 * nt * Math.round(e / (2 * nt)),
  ut = [
    3,
    null,
    5,
    2,
    9,
    null,
    1,
    7,
    6,
    4,
    11,
    0,
    null,
    10,
    null,
    12,
    null,
    13,
    8,
  ],
  dt = [
    `挥手的小人`,
    `气球小兔`,
    `弹簧机器人`,
    `彩色蜗牛`,
    `龟兔赛跑`,
    `仙人掌小镇`,
    `蔬菜王国`,
    `恐龙森林`,
    `花朵和小人`,
    `雨中的树林`,
    `足球伙伴`,
    `猫咪巴士`,
    `生日蛋糕`,
    `两位小伙伴`,
  ],
  ft = [
    0.8468, 0.7365, 0.6538, 0.7219, 1.3475, 1.4662, 1.4113, 1.3724, 1.0033,
    1.3797, 1.1231, 0.8356, 1.3812, 1.0374,
  ],
  pt = (e) => it(1.16, 1.16 / e),
  mt = (e) => e < 10 || e === 17,
  ht = (e) =>
    mt(e)
      ? 0.024 + ((e === 17 ? 10 : e) * ot) / 11
      : -0.003 + ((e === 18 ? 7 : e - 10) * ot) / 8,
  gt = et(8.647, 2.49),
  _t = $e(-2.49, 8.647),
  vt = 7.2,
  yt = 10.284,
  bt = 0.041,
  xt = (e, t, n) =>
    `rgb(` + Math.round(e) + `,` + Math.round(t) + `,` + Math.round(n) + `)`;
function St(e, t, n, r, i) {
  let a = e.canvas,
    o = i ? it(2500, Math.ceil(n * 1.35)) : it(380, n),
    s = Math.ceil((o * r) / n);
  (a.width !== o || a.height !== s) && ((a.width = o), (a.height = s));
  let { x: c, z: l, f: u, c: d, s: f, cx: p, cy: m } = t,
    h = s / r,
    g = c * c + l * l,
    _ = 0;
  for (let t = 0; t < o; t++) {
    let r = (((t + 0.5) * n) / o - p) / u,
      i = d * r + f,
      a = d - f * r,
      v = c * i + l * a,
      y = 1 + r * r,
      b = v * v - y * (g - vt * vt),
      x = v < 0 && b > 0,
      S = x
        ? (-v - tt(b)) / y
        : (-v + tt(rt(0, v * v + y * (yt * yt - g)))) / y;
    x && (_ = t + 1);
    let C = (u * h) / S,
      w = m * h - 1.68 * C,
      T = m * h + 1.18 * C,
      E = st(0, (S - 1.6) / 10, 1),
      D = x ? 3.8 - 11 * E : 1 - 6 * E,
      O = e.createLinearGradient(0, w - 0.6 * C, 0, T + 0.75 * C),
      k = (e, t, n) => xt(e + D * 0.6, t + D, n + D * 1.38);
    (O.addColorStop(0, `#fdf2e0`),
      O.addColorStop(0.116, `#faecda`),
      O.addColorStop(0.141, `#f6e7d3`),
      O.addColorStop(0.144, k(251, 239, 221)),
      O.addColorStop(0.3, k(255, 248, 237)),
      O.addColorStop(0.54, k(255, 248, 236)),
      O.addColorStop(0.69, k(252, 241, 226)),
      O.addColorStop(0.803, k(246, 231, 210)),
      O.addColorStop(0.821, k(241, 224, 200)));
    let A = x ? st(0, (11 * tt(b)) / (5 * tt(y)), 10) : 0;
    (O.addColorStop(0.823, xt(239 - A, 218 - A, 188 - A)),
      O.addColorStop(0.86, xt(242 - A, 221 - A, 192 - A * 1.2)),
      O.addColorStop(1, xt(242 - A * 0.65, 221 - A * 0.75, 192 - A * 0.93)),
      (e.fillStyle = O),
      e.fillRect(t, 0, 1, s));
  }
  let v = e.createRadialGradient(
    o * 0.8,
    s * 1.06,
    0,
    o * 0.8,
    s * 1.06,
    o * 0.64,
  );
  return (
    v.addColorStop(0, `#fff8e567`),
    v.addColorStop(1, `#fff9ed00`),
    (e.fillStyle = v),
    e.fillRect(0, 0, o, s),
    (_ * n) / o
  );
}
function Ct(e, t, n, r, i, a, o, s) {
  let { f: c, cx: l, cy: u } = t,
    d = o / r;
  e.style.transform =
    `matrix3d(` +
    [
      (c * i + l * a) * d,
      u * a * d,
      0,
      a * d,
      0,
      (c * s) / 800 / r,
      0,
      0,
      0,
      0,
      1,
      0,
      l + (c * n) / r,
      u - (c * s) / (2 * r),
      0,
      1,
    ].join(`,`) +
    `)`;
}
var wt = class {
    constructor(e) {
      ((this.root = e),
        (this.w = 0),
        (this.h = 0),
        (this.clip = 0),
        (this.portrait = !1),
        (this.last = ``),
        (this.pieces = []),
        (this.outer = e.querySelector(`.outer`)),
        (this.canvas = e
          .querySelector(`canvas`)
          .getContext(`2d`, { alpha: !1 })),
        e.querySelectorAll(`.piece`).forEach((e) => {
          let t = Number(e.dataset.slot),
            n = mt(t),
            r = n ? 1 : -1,
            i = e.querySelector(`.front`);
          this.pieces.push({
            index: t,
            sign: r,
            base: ht(t),
            angle: 0,
            screenX: 0,
            width: 0,
            r: n ? yt - bt : vt + bt,
            box: e,
            face: i,
            img: i.querySelector(`img`),
            side: e.querySelector(`.edge`),
            shade: e.querySelector(`.shade`),
            kind: ut[t] == null ? `empty` : `art`,
            ratio: ut[t] == null ? 0.75 : ft[ut[t]],
          });
        }),
        this.pieces.sort((e, t) => e.index - t.index),
        this.resize());
    }
    resize() {
      ((this.w = this.root.clientWidth),
        (this.h = this.root.clientHeight),
        (this.last = ``),
        (this.portrait = this.w / this.h < 1.02));
      let e = this.root.querySelector(`.inner`);
      for (let t of this.pieces) {
        let n = this.portrait || mt(t.index);
        ((t.sign = n ? 1 : -1),
          (t.r = n ? yt - bt : vt + bt),
          (t.base = this.portrait
            ? -0.087 + (t.index * nt) / ut.length
            : ht(t.index)));
        let r = n ? this.outer : e;
        t.box.parentElement !== r && r.appendChild(t.box);
      }
    }
    camera(e, t, n) {
      let r = this.w,
        i = this.h,
        a = st(0, (1.28 - r / i) / 0.86, 1),
        o = r * (this.portrait ? 0.79 + 0.42 * a : 0.625 + 0.73 * a * a),
        s = this.portrait ? 0.455 + 0.107 * a : a * 0.36,
        c = 0.454 + 0.021 * a,
        l = _t,
        u = gt,
        d = s,
        f = o;
      if (e && n > 0) {
        let c = (e.sign * nt) / 2 - t,
          p = it(i * 1.1, r * 1.18),
          m = it(rt(64, i - 162), i * (0.61 + a * 0.09), (r * 0.84) / e.ratio),
          h = st(1.1, (p * pt(e.ratio)) / m, 2.55);
        ((l += lt(t - _t) * n),
          (u = ct(gt, e.r - e.sign * h, n)),
          (d =
            s +
            lt($e(e.r * Qe(t) - u * Qe(l), e.r * Ze(t) - u * Ze(l)) - s) *
              it(n * 1.68, 1)),
          n >= 1 && (d = c),
          (f = ct(o, it(p, (h * m) / pt(e.ratio)), n)));
      }
      let p = i * ct(c, it(0.475, 0.5 - 30 / i), n);
      return {
        x: u * Qe(l),
        z: u * Ze(l),
        cx: r / 2,
        cy: p,
        f,
        c: Qe(d),
        s: Ze(d),
      };
    }
    render(e, t, n, r) {
      let i = this.camera(t, n, r),
        { x: a, z: o, c: s, s: c, cx: l, f: u } = i,
        d = [r, r ? n : 0, r ? t?.ratio : 0].join(`/`);
      d !== this.last &&
        ((this.clip = St(this.canvas, i, this.w, this.h, r === 0 || r === 1)),
        (this.outer.style.clipPath = `inset(0 0 0 ` + this.clip + `px)`),
        (this.last = d));
      for (let n of this.pieces) {
        let { sign: r, r: d } = n,
          f = pt(n.ratio),
          p = f * n.ratio,
          m = f / 800,
          h,
          g = r === 1 ? this.clip : 0,
          _ = this.portrait ? 2 : 1;
        for (let t = 0; t < 4 / _; t++) {
          let i = lt(n.base + _ * (t * ot - e)),
            f = Qe(i),
            m = Ze(i),
            v = d * f - a,
            y = d * m - o,
            b = v * s - y * c,
            x = v * c + y * s;
          if (x < 0.17) continue;
          let S = r * (f * s - m * c),
            C = r * (f * c + m * s),
            w = C,
            T = -S;
          if (w * x - T * b < 0.002) continue;
          let E = b - (w * p) / 2,
            D = x - (T * p) / 2,
            O = b + (w * p) / 2,
            k = x + (T * p) / 2;
          if (it(D, k) < 0.035) continue;
          let A = l + (u * E) / D,
            j = l + (u * O) / k;
          j < g - 5 ||
            A > this.w + 5 ||
            (h && x >= h.z) ||
            ((h = { x: b, z: x, u: w, v: T, t: i, normalX: S, normalZ: C }),
            (n.screenX = (A + j) / 2),
            (n.width = j - A));
        }
        if (!h) {
          ((n.box.hidden = !0), (n.width = 0));
          continue;
        }
        n.angle = h.t;
        let { x: v, z: y, u: b, v: x, normalX: S, normalZ: C } = h,
          w = v - (b * p) / 2,
          T = y - (x * p) / 2,
          E = S * y - C * v > 0 ? 1 : -1,
          D = E === 1 ? p : 0,
          O = w + b * D,
          k = T + x * D,
          A = O + (E > 0 ? 0 : S * bt),
          j = k + (E > 0 ? 0 : C * bt);
        n.box.hidden = !1;
        let M = 800 * n.ratio + `px`;
        (n.face.style.width !== M &&
          ((n.face.style.width = M), (n.shade.style.width = M)),
          (n.box.style.zIndex = String(Math.round(1e4 / y))),
          (n.face.tabIndex =
            n.width > 6 &&
            n.screenX > g &&
            n.screenX < this.w &&
            (!t || t === n)
              ? 0
              : -1),
          (n.face.style.pointerEvents = n.width < 1.2 ? `none` : `auto`),
          Ct(n.shade, i, w + S * bt, T + C * bt, b, x, m, f),
          Ct(n.side, i, A, j, E * S, E * C, bt / 40, f),
          Ct(n.face, i, w, T, b, x, m, f));
      }
    }
  },
  Tt = new WeakMap();
function Et(e, t, n) {
  let r = t - 1,
    i = n - 1,
    { round: a, abs: o, min: s, max: c, hypot: l } = Math,
    u = (e, t) => c(0, s(e, t)),
    d = [0, 0, r, 0, r, i, 0, i];
  if (s(r, i) < 72 || e.length < 4 * t * n) return d;
  let f = s(r, i),
    p = c(1, a(f / 570)),
    m = c(2, f * 0.005),
    h = (n, l) => {
      let u = n ? i : r,
        d = n ? r : i,
        h = a(d * 0.36),
        g = 4 * (n ? 1 : t) * (l ? -1 : 1),
        _ = l ? 4 * d * (n ? 1 : t) : 0,
        v = [],
        y = new Float32Array(h + 10 * p + 5),
        b = new Float32Array(y.length);
      for (let r = 0; r < 92; r++) {
        let i = (r + 0.5) / 92,
          l = _ + 4 * a(i * u) * (n ? t : 1);
        for (let t = 0; t < y.length; t++) {
          let n = l + t * g,
            r = e[n],
            i = e[n + 1],
            a = e[n + 2];
          ((y[t] = (r + 2 * i + a) * 0.25), (b[t] = c(r, i, a) - s(r, i, a)));
        }
        let d = [];
        for (let e = p + 1; e <= h; e++) {
          let t = y[e + p] - y[e - p],
            n = o(t);
          if (n < 13) continue;
          let r = y[c(0, e - 5 * p)],
            a = y[e + 5 * p] - r;
          if (a * t <= 0 || o(a) < s(n * 0.46, 32)) continue;
          let l = c(b[e + 3 * p], b[e + 7 * p]),
            u = s(1, (n + o(a)) * 0.009),
            f = o(y[e + 2 * p] - y[e + 7 * p]) < 23 ? 1 : 0.52,
            m = l < 46 ? 1 : l < 84 ? 0.74 : 0.38,
            h = (0.46 + 0.54 * u) * f * m,
            g = { t: i, d: e, quality: h, ink: Math.sign(t) },
            _ = d[d.length - 1];
          _ && e - _.d < 3 * p
            ? _.quality < h && (d[d.length - 1] = g)
            : d.push(g);
        }
        v.push(d.sort((e, t) => t.quality - e.quality).slice(0, 14));
      }
      let x = s(0.42 * u, 0.7 * d),
        S = m * 1.7,
        C = h + 2 * x + 10,
        w = Math.ceil((2 * C) / S) + 4,
        T = new Float32Array(w),
        E = new Int16Array(w),
        D = [];
      for (let e = -x; e <= x; e += S * 0.55) {
        (T.fill(0), E.fill(-1));
        for (let t = 0; t < 92; t++)
          for (let n of v[t]) {
            let r = (n.d - e * (n.t - 0.5) + C) / S,
              i = a(r);
            E[i] !== t &&
              ((E[i] = t),
              (T[i] +=
                n.quality * (1 - 0.24 * o(r - i)) * (1 - (0.52 * n.d) / d)));
          }
        for (let t = 1; t < w - 1; t++)
          T[t] > 92 * 0.19 &&
            T[t] >= T[t - 1] &&
            T[t] >= T[t + 1] &&
            D.push({ score: T[t], a: t * S - C - e * 0.5, b: e });
      }
      function O(e, t) {
        let n = [];
        for (let r of [2.1, 1.2, 0.85]) {
          n = [];
          let i = 0,
            a = 0,
            s = 0,
            c = 0,
            l = 0;
          for (let u of v) {
            let d,
              f = 0.19;
            for (let n of u) {
              let i = o(n.d - e - t * n.t) / (m * r);
              if (i > 1) continue;
              let a = n.quality * (1 - i * 0.58);
              a > f && ((d = n), (f = a));
            }
            if (!d) continue;
            let { t: p, d: h } = d;
            (n.push(d),
              (i += f),
              (a += f * p),
              (s += f * h),
              (c += f * p * p),
              (l += f * p * h));
          }
          if (n.length < 92 * 0.25) return;
          ((t = (i * l - a * s) / (i * c - a * a)), (e = (s - t * a) / i));
        }
        let r = n.length / 92,
          i = n[n.length - 1].t - n[0].t,
          a = o(n.reduce((e, t) => e + t.ink, 0)) / n.length,
          l = n.reduce((e, t) => e + t.quality, 0) / n.length,
          p = s(e, e + t) < 0 && c(e, e + t) > d * 0.03 ? 0.29 : 0.61,
          h = r > 0.67 && l > 0.7 && c(e, e + t) < 0.055 * d;
        if (
          r < p ||
          i < p ||
          (a < 0.54 && !h) ||
          l < 0.49 ||
          c(e, e + t) > 0.39 * d ||
          s(e, e + t) < -0.28 * d ||
          (r < 0.43 && (l < 0.84 || a < 0.85 || i > r + 0.14))
        )
          return;
        let g = r * (0.69 + l * 0.31) * (1 - (0.43 * o(t)) / u);
        return { a: e + c(1, f * 0.002), b: t, score: g };
      }
      let k = { a: 0, b: 0, score: 0 };
      for (let e of D.sort((e, t) => t.score - e.score).slice(0, 48)) {
        let t = O(e.a, e.b);
        t && t.score > k.score && (k = t);
      }
      return k;
    },
    g = h(!0, !1),
    _ = h(!0, !0),
    v = h(!1, !1),
    y = h(!1, !0),
    b = [];
  s(g.a, g.a + g.b, _.a, _.a + _.b) < -0.01 * f &&
    (Tt.set(b, [g, _]), (g = { a: 0, b: 0 }), (_ = { a: 0, b: 0 }));
  for (let [e, t] of [
    [g, v],
    [_, v],
    [_, y],
    [g, y],
  ]) {
    let n = e === _ ? r - e.a : e.a,
      a = t === y ? i - t.a : t.a,
      o = ((e === _ ? -1 : 1) * e.b) / i,
      s = ((t === y ? -1 : 1) * t.b) / r,
      c = (n + o * a) / (1 - o * s),
      l = a + s * c;
    b.push(u(c, r), u(l, i));
  }
  for (let e = 0; e < 8; e += 2) {
    let t = (e + 2) % 8;
    if (l(b[t] - b[e], b[t + 1] - b[e + 1]) < 0.36 * (e % 4 ? i : r)) return d;
  }
  return b;
}
function Dt(e, t, n, r) {
  let i = Tt.get(r);
  if (!i) return;
  let a = t - 1,
    o = n - 1,
    { max: s, min: c, round: l, ceil: u } = Math,
    d = s(2, l(c(a, o) * 0.0035));
  function f(n, r) {
    let f = i[+!!r],
      p = f.a + (c(n, o) * f.b) / o;
    if (p <= -d || (!f.a && !f.b)) return r ? a : 0;
    let m = c(n, o - n) < o * 0.04 ? 0.052 : 0.012,
      h = c(n, o),
      g = (n) => {
        let i = 4 * (h * t + (r ? a - n : n)),
          o = e[i],
          l = e[i + 1],
          u = e[i + 2];
        return c(o, l, u) > 128 && s(o, l, u) - c(o, l, u) < 39;
      },
      _ = s(0, u(p + d));
    for (let e = s(0, l(p - d)); e < p + a * m; e++)
      if (g(e) && g(e + d) && g(e + 2 * d)) {
        _ = s(_, e + d);
        break;
      }
    return r ? a - _ : _;
  }
  let p = [],
    m = [];
  for (let e = 0; e <= 100; e++) {
    let t = l((e * n) / 100),
      r = f(t, !1),
      i = f(t, !0);
    if (i - r < a * 0.33) return;
    (p.unshift(r, t), m.push(i, t));
  }
  return m.concat(p);
}
var { floor: Ot, round: kt, min: Z, max: Q, abs: At, hypot: jt } = Math,
  Mt = (e, t, n) => Z(n, Q(t, e)),
  Nt = (e) => {
    let t = Mt(e, 0, 1);
    return t * t * (3 - 2 * t);
  };
function Pt(e, t, n) {
  return e.length ? (e.sort((e, t) => e - t), e[Ot((e.length - 1) * t)]) : n;
}
function Ft(e, t, n) {
  let { data: r, width: i, height: a } = e,
    [o, s, c, l, u, d, f, p] = t,
    m = Q(2, kt((jt(c - o, l - s) + jt(u - f, d - p)) * 0.5) + 1),
    h = Q(2, kt((jt(f - o, p - s) + jt(u - c, d - l)) * 0.5) + 1),
    g = new Uint8ClampedArray(4 * m * h),
    _ = c - u,
    v = f - u,
    y = l - d,
    b = p - d,
    x = o - c + u - f,
    S = s - l + d - p,
    C = _ * b - y * v,
    w = (x * b - S * v) / C,
    T = (_ * S - y * x) / C,
    E = c - o + w * c,
    D = f - o + T * f,
    O = l - s + w * l,
    k = p - s + T * p,
    A = new Float32Array(a),
    j = new Float32Array(a).fill(i);
  if (n)
    for (let e = 0; e < a; e++) {
      let t = i,
        r = -1;
      for (let i = 0, a = n.length - 2; i < n.length; a = i, i += 2) {
        if (n[i + 1] > e == n[a + 1] > e) continue;
        let o = n[i] + ((e - n[i + 1]) * (n[a] - n[i])) / (n[a + 1] - n[i + 1]);
        ((t = Z(o, t)), (r = Q(o, r)));
      }
      ((A[e] = t), (j[e] = r));
    }
  for (let e = 0; e < h; e++) {
    let t = e / (h - 1);
    for (let n = 0; n < m; n++) {
      let c = n / (m - 1),
        l = 1 / (1 + w * c + T * t),
        u = (E * c + D * t + o) * l,
        d = (O * c + k * t + s) * l;
      if (
        u < 0 ||
        u > i - 1 ||
        d < 0 ||
        d > a - 1 ||
        u < A[kt(d)] ||
        u > j[kt(d)]
      )
        continue;
      let f = Z(i - 2, Ot(u)),
        p = Z(a - 2, Ot(d)),
        h = (p * i + f) * 4,
        _ = h + i * 4,
        v = (e * m + n) * 4,
        y = u - f,
        b = d - p;
      for (let e = 0; e < 4; e++)
        g[v + e] =
          (r[h + e] * (1 - y) + r[h + 4 + e] * y) * (1 - b) +
          (r[_ + e] * (1 - y) + r[_ + 4 + e] * y) * b;
    }
  }
  return { width: m, height: h, data: g };
}
function It({ data: e, width: t, height: n }) {
  let r = 0,
    i = 0,
    a = 0,
    o = 0,
    s = Q(1, Ot(Q(t, n) / 360));
  for (let c = 0; c < n; c += s)
    for (let l = 0; l < t; l += s) {
      let s = (c * t + l) * 4;
      if (e[s + 3] < 100) continue;
      let u = Q(e[s], e[s + 1], e[s + 2]),
        d = Z(e[s], e[s + 1], e[s + 2]),
        f = u < 128 && u - d < 38;
      ((l < t * 0.095 || c < n * 0.095 || l > t * 0.905 || c > n * 0.905) &&
        (r++, f && i++),
        o++,
        f && a++);
    }
  return i > r * 0.64 && a > o * 0.33;
}
function Lt({ data: e, width: t, height: n }) {
  let r = new Int32Array(t * n),
    i = 0,
    a = 0,
    o = new Uint8Array(t * n);
  function s(t) {
    if (o[t]) return;
    o[t] = 1;
    let n = t * 4,
      i = e[n],
      s = e[n + 1],
      c = e[n + 2],
      l = Q(i, s, c);
    (!e[n + 3] || (l < 154 && l - Z(i, s, c) < 45)) &&
      ((r[a++] = t), (e[n + 3] = 0));
  }
  for (let e = 0; e < t; e++) (s(e), s((n - 1) * t + e));
  for (let e = 0; e < n; e++) (s(e * t), s((e + 1) * t - 1));
  for (; i < a; ) {
    let e = r[i++];
    (e % t && s(e - 1),
      (e + 1) % t && s(e + 1),
      e >= t && s(e - t),
      e < t * (n - 1) && s(e + t));
  }
  for (let t = 0; t < e.length; t += 4)
    if (e[t + 3]) {
      let n = Q(e[t], e[t + 1], e[t + 2]);
      o[t / 4] && (e[t + 3] *= Nt((n - 150) / 76));
      for (let n = 0; n < 3; n++) e[t + n] = (e[t + n] - 25) * 1.12;
    }
}
function Rt({ data: e, width: t, height: n }) {
  let r = Q(20, kt(Z(t, n) / 15)),
    i = Math.ceil(t / r),
    a = Math.ceil(n / r),
    o = Q(1, Ot(r / 25)),
    s = [],
    c = [],
    l = [];
  for (let r = 0; r < n; r += o * 2)
    for (let n = 0; n < t; n += o * 2) {
      let i = 4 * (r * t + n),
        a = e[i],
        o = e[i + 1],
        u = e[i + 2];
      e[i + 3] > 200 &&
        Z(a, o, u) > 120 &&
        Q(a, o, u) - Z(a, o, u) < 38 &&
        (s.push(a - o), c.push(u - o), l.push(o));
    }
  let u = Pt(s, 0.5, 0),
    d = Pt(c, 0.5, 0),
    f = Pt(l, 0.71, 243),
    p = [];
  for (let s = 0; s < a; s++)
    for (let a = 0; a < i; a++) {
      let i = [],
        c = [],
        l = [],
        m = Z((a + 1) * r, t),
        h = Z((s + 1) * r, n),
        g = 0;
      for (let n = s * r; n < h; n += o)
        for (let s = a * r; s < m; s += o) {
          let r = 4 * (n * t + s),
            a = e[r],
            o = e[r + 1],
            p = e[r + 2];
          e[r + 3] &&
            (g++,
            !(
              o < Q(108, f * 0.62) ||
              At(a - o - u) > 13 ||
              At(p - o - d) > 16
            ) && (i.push(o), c.push(a - o), l.push(p - o)));
        }
      if (i.length < Q(6, g * 0.05)) continue;
      let _ = Pt(i, 0.77, f),
        v =
          Mt((i.length / g) * 2.4, 0.12, 1) *
          Mt(1 - (f - _ - 18) / 55, 0.08, 1);
      p.push({
        x: a,
        y: s,
        l: _,
        r: Pt(c, 0.5, u),
        b: Pt(l, 0.5, d),
        weight: v,
      });
    }
  let m = new Float32Array((i + 2) * (a + 2) * 3);
  for (let e = -1; e <= a; e++)
    for (let t = -1; t <= i; t++) {
      let n = Mt(t, 0, i - 1),
        r = Mt(e, 0, a - 1),
        o = 3e-4,
        s = f * o,
        c = u * o,
        l = d * o;
      for (let e of p) {
        let t = (e.x - n) ** 2 + (e.y - r) ** 2 + 1.08,
          i = e.weight / (t * t * t);
        ((o += i), (s += e.l * i), (c += e.r * i), (l += e.b * i));
      }
      let h = ((e + 1) * (i + 2) + t + 1) * 3;
      ((m[h] = (s + c) / o), (m[h + 1] = s / o), (m[h + 2] = (s + l) / o));
    }
  for (let a = 0; a < n; a++) {
    let o = a / r + 0.5,
      s = Ot(o),
      c = o - s;
    for (let o = 0; o < t; o++) {
      let l = 4 * (a * t + o);
      if (!e[l + 3]) continue;
      let u = o / r + 0.5,
        d = Ot(u),
        f = u - d,
        p = (s * (i + 2) + d) * 3,
        h = p + (i + 2) * 3,
        g = (e) =>
          (m[p + e] * (1 - f) + m[p + 3 + e] * f) * (1 - c) +
          (m[h + e] * (1 - f) + m[h + 3 + e] * f) * c,
        _ = 255 * (1 - e[l] / g(0)),
        v = 255 * (1 - e[l + 1] / g(1)),
        y = 255 * (1 - e[l + 2] / g(2)),
        b = Q(_, v, y),
        x = b - Z(_, v, y),
        S = Nt((x - 4) / 16),
        C = Q(0, b - 7 + S * 5),
        w = Nt(Q((b - 7) / 16, (x - 5) / 12)),
        T = Z(o, a, t - 1 - o, n - 1 - a) / Z(t, n),
        E =
          (T < 0.067
            ? Q(Nt((T - 0.02) / 0.047), Nt((x - 9) / 19), Nt((b - 52) / 55))
            : 1) *
          (1.04 + 0.19 * S + 0.09 * (1 - Mt(b / 150, 0, 1))) *
          w,
        D = Mt((C * E) / 146, 0, 1);
      if (D < 0.009) {
        e[l + 3] = 0;
        continue;
      }
      let O = 7 - S * 5;
      ((e[l] = 255 - (Q(0, _ - O) * E) / D),
        (e[l + 1] = 255 - (Q(0, v - O) * E) / D),
        (e[l + 2] = 255 - (Q(0, y - O) * E) / D),
        (e[l + 3] *= D));
    }
  }
}
function zt(e, t) {
  let { data: n, width: r, height: i } = e,
    a = Z(r, i),
    o = Q(1, kt(a / 560)),
    s = Math.ceil(r / o),
    c = Math.ceil(i / o),
    l = new Uint8Array(s * c),
    u = Q(1, kt(a * 0.0045));
  for (let e = 0; e < i; e++) {
    let a = Ot(e / o) * s;
    for (let s = 0; s < r; s++) {
      let c = (e * r + s) * 4;
      if (!(n[c + 3] < 8)) {
        if (t && Z(s, e, r - 1 - s, i - 1 - e) < u) {
          n[c + 3] = 0;
          continue;
        }
        l[a + Ot(s / o)] = 1;
      }
    }
  }
  let d = new Int32Array(s * c),
    f = 0,
    p = (e) => {
      l[e] === 1 && ((l[e] = 2), (d[f++] = e));
    },
    m = Q(3, kt(Z(s, c) * 0.038));
  for (let e = 0; e < l.length; e++) {
    if (l[e] !== 1) continue;
    ((f = 0), p(e));
    let t = s,
      a = 0,
      u = c,
      h = 0,
      g = !1;
    for (let e = 0; e < f; e++) {
      let n = d[e],
        r = n % s,
        i = Ot(n / s);
      ((t = Z(t, r)),
        (a = Q(a, r)),
        (u = Z(u, i)),
        (h = Q(h, i)),
        Z(r, i, s - 1 - r, c - 1 - i) > m && (g = !0));
      for (let e = -1; e <= 1; e++) {
        let t = n + e * s;
        (r > 0 && p(t - 1), p(t), r < s - 1 && p(t + 1));
      }
    }
    let _ = a - t + 1,
      v = h - u + 1;
    if (
      !g &&
      ((Q(_, v) > m * 1.65 && Z(_, v) * 3 < Q(_, v)) ||
        Q(_, v) > m * 6 ||
        (Q(_, v) < 4 && Z(t, u, s - a - 1, c - h - 1) <= 2))
    )
      for (let e = 0; e < f; e++) {
        let t = (d[e] % s) * o,
          a = Ot(d[e] / s) * o;
        for (let e = a; e < Z(i, a + o); e++)
          for (let i = t; i < Z(r, t + o); i++) n[4 * (e * r + i) + 3] = 0;
      }
  }
}
function Bt({ data: e, width: t, height: n }) {
  let r = new Int32Array(n),
    i = new Int32Array(t);
  for (let a = 0; a < n; a++)
    for (let n = 0; n < t; n++) {
      let o = (a * t + n) * 4;
      e[o + 3] > 30 && Z(e[o], e[o + 1], e[o + 2]) < 221 && (r[a]++, i[n]++);
    }
  let a = (e, t) => {
      let n = 0,
        r = e.length - 1,
        i = Q(1, kt(t * 0.002));
      for (; n < r && e[n] < i; ) n++;
      for (; r > n && e[r] < i; ) r--;
      return [Q(0, n - 4), Z(e.length - 1, r + 4)];
    },
    [o, s] = a(i, n),
    [c, l] = a(r, t);
  if (s - o < Z(t, 10) || l - c < Z(n, 10)) throw Error(`no-ink`);
  let u = Q(3, kt(Z(s - o, l - c) * 0.045)),
    d = s - o + 1 + u * 2,
    f = l - c + 1 + u * 2,
    p = new Uint8ClampedArray(d * f * 4);
  for (let n = c; n <= l; n++) {
    let r = (n * t + o) * 4;
    p.set(e.subarray(r, r + (s - o + 1) * 4), ((n - c + u) * d + u) * 4);
  }
  return { data: p, width: d, height: f };
}
function Vt(e, t = {}) {
  let { width: n, height: r } = e;
  if (n < 20 || r < 20) throw Error(`small`);
  let i = t.quad || [0, 0, n - 1, 0, n - 1, r - 1, 0, r - 1];
  (!i.every(Number.isFinite) ||
    Math.max(...i) > Q(n, r) * 1.5 ||
    Math.min(...i) < -Q(n, r) * 0.35) &&
    (i = [0, 0, n - 1, 0, n - 1, r - 1, 0, r - 1]);
  let a = Ft(e, i, t.mask),
    o = t.dark ?? It(a);
  return (o ? Lt(a) : Rt(a), zt(a, o), Bt(a));
}
function Ht() {
  return new Promise((e, t) => {
    let n = indexedDB.open(`atelier-drift-1`, 1);
    ((n.onupgradeneeded = () => n.result.createObjectStore(`images`)),
      (n.onsuccess = () => e(n.result)),
      (n.onerror = () => t(n.error)));
  });
}
async function Ut(e, t) {
  let n = await Ht();
  try {
    return await new Promise((r, i) => {
      let a = n.transaction(`images`, `readwrite`);
      (a.objectStore(`images`).put(t, e),
        (a.oncomplete = () => r()),
        (a.onabort = () => i(a.error)));
    });
  } finally {
    n.close();
  }
}
async function Wt(e) {
  let t = new Image();
  if (((t.src = e), await t.decode(), !t.naturalWidth || !t.naturalHeight))
    throw Error(`image`);
  return t;
}
async function Gt(e, t = !1) {
  if (e.type === `image/svg+xml` || (e.type && !e.type.startsWith(`image/`)))
    throw Error(`image`);
  let n = URL.createObjectURL(e);
  try {
    let e = await Wt(n),
      r = e.naturalWidth,
      i = e.naturalHeight,
      a = Math.max(r, i),
      o = document.createElement(`canvas`),
      s = Math.min(1, 2200 / a);
    ((o.width = Math.max(1, Math.round(r * s))),
      (o.height = Math.max(1, Math.round(i * s))));
    let c = o.getContext(`2d`, { willReadFrequently: !0 });
    if (
      ((c.imageSmoothingQuality = `high`),
      t || ((c.fillStyle = `#fff`), c.fillRect(0, 0, o.width, o.height)),
      c.drawImage(e, 0, 0, o.width, o.height),
      !t)
    ) {
      let e = c.getImageData(0, 0, o.width, o.height),
        t = Et(e.data, e.width, e.height),
        n = Vt(e, { quad: t, mask: Dt(e.data, e.width, e.height, t) });
      ((o.width = n.width),
        (o.height = n.height),
        c.putImageData(new ImageData(n.data, n.width, n.height), 0, 0));
    }
    let l = (e, t) =>
        new Promise((n, r) =>
          o.toBlob((e) => (e ? n(e) : r(Error(`convert`))), e, t),
        ),
      u = await l(`image/webp`, 0.95);
    return (
      u.size > 12 * 1024 * 1024 &&
        ((c.globalCompositeOperation = `destination-over`),
        (c.fillStyle = `#fff`),
        c.fillRect(0, 0, o.width, o.height),
        (u = await l(`image/jpeg`, 0.93))),
      (o.width = 0),
      u
    );
  } finally {
    URL.revokeObjectURL(n);
  }
}
function Kt(e, t, n) {
  let r = `offline`,
    i = !1,
    a = !1,
    o = new Map();
  function s(e, n, r = 0.75) {
    if (i) return;
    let a = o.get(e.index);
    ((e.kind = n ? `art` : `empty`),
      (e.ratio = st(0.53, r, 1.8)),
      (e.face.dataset.blank = n ? `no` : `yes`),
      e.face.setAttribute(
        `aria-label`,
        n ? `我的画作，点击创作` : `空画框，点击走近`,
      ),
      n
        ? ((e.img.src = n),
          (e.face.dataset.user = ``),
          n.startsWith(`blob:`) && o.set(e.index, n))
        : (e.img.removeAttribute(`src`),
          delete e.face.dataset.user,
          o.delete(e.index)),
      a && n !== a && URL.revokeObjectURL(a),
      t());
  }
  async function c() {
    let t;
    try {
      if (
        document.documentElement.hasAttribute("data-local-only") ||
        ((t = await fetch(`/api/gallery`, {
          cache: `no-store`,
          signal: AbortSignal.timeout(8500),
        })),
        t.status === 401)
      ) {
        r = `local`;
        let t = await Ht();
        (await new Promise((n, r) => {
          let i = t.transaction(`images`).objectStore(`images`).openCursor(),
            a = [];
          ((i.onerror = () => r(i.error)),
            (i.onsuccess = () => {
              let t = i.result;
              if (!t) {
                Promise.all(a).then(() => n(), r);
                return;
              }
              let o = e[Number(t.key)];
              if (o)
                if (!t.value) s(o, null);
                else {
                  let e = URL.createObjectURL(t.value);
                  a.push(
                    Wt(e).then((t) =>
                      s(o, e, t.naturalWidth / t.naturalHeight),
                    ),
                  );
                }
              t.continue();
            }));
        }),
          t.close());
        return;
      }
      if (!t.ok) throw Error();
      let { frames: a } = await t.json();
      ((r = `cloud`),
        await Promise.all(
          Object.entries(a).map(async ([t, r]) => {
            let a = e[Number(t)];
            if (!a) return;
            if (!r) {
              s(a, null);
              return;
            }
            let o =
              `/api/gallery?slot=` + a.index + `&v=` + encodeURIComponent(r);
            s(a, o);
            try {
              let e = await Wt(o);
              !i &&
                a.img.getAttribute(`src`) === o &&
                s(a, o, e.naturalWidth / e.naturalHeight);
            } catch {
              i || n(`有画作未能加载，请刷新重试`);
            }
          }),
        ));
    } catch {
      ((r = `offline`), i || n(`未能读取作品，请检查网络后刷新`, 4500));
    }
  }
  let l = c();
  async function u(e, t) {
    if (r === `local`) await Ut(e.index, t);
    else if (r === `cloud`) {
      let n = await fetch(`/api/gallery?slot=` + e.index, {
        method: t ? `PUT` : `DELETE`,
        headers: { "X-Gallery": `1` },
        body: t,
        signal: AbortSignal.timeout(45e3),
      });
      if (!n.ok || !n.headers.get(`content-type`)?.includes(`application/json`))
        throw Error(`save`);
    } else throw Error(`offline`);
    if (t) {
      let n = URL.createObjectURL(t),
        r = await Wt(n);
      s(e, n, r.naturalWidth / r.naturalHeight);
    } else s(e, null);
  }
  async function d(t, i, o) {
    if (t.length) {
      if (a) {
        n(`上一幅画还在保存，请稍候`);
        return;
      }
      a = !0;
      try {
        if ((await l, r === `offline`)) {
          n(`无法保存，请检查网络后刷新重试`);
          return;
        }
        if (!o && i.kind !== `empty`) {
          n(`这个画框已有作品，请选择空框`);
          return;
        }
        let a = e
            .slice(i.index)
            .concat(e.slice(0, i.index))
            .filter((e) => e === i || e.kind === `empty`),
          s = 0,
          c = 0,
          d = 0,
          f = 0;
        for (let e of t) {
          if (s >= a.length) {
            d++;
            continue;
          }
          n(
            t.length > 1
              ? `正在提取画作 ` + (s + 1) + ` / ` + Math.min(t.length, a.length)
              : `正在提取画作…`,
            6e4,
          );
          let r;
          try {
            r = await Gt(e);
          } catch (e) {
            e instanceof Error && e.message === `no-ink` ? f++ : c++;
            continue;
          }
          try {
            (await u(a[s], r), s++);
          } catch {
            n((s ? `已挂好 ` + s + ` 幅，` : ``) + `保存失败，请重试`, 4200);
            return;
          }
        }
        let p = [];
        (s &&
          p.push(
            r === `local`
              ? `已保存到此浏览器`
              : s === 1
                ? `画已挂好`
                : `已挂好 ` + s + ` 幅画`,
          ),
          f && p.push(`没有识别到清晰的笔迹，请靠近画纸再拍一次`),
          c && p.push(c + ` 个文件无法读取，请使用 JPG、PNG 或 WebP 图片`),
          d && p.push(`空框不足，另有 ` + d + ` 幅未上传`),
          n(p.join(`。`), c || f || d || r === `local` ? 4400 : 1450));
      } finally {
        a = !1;
      }
    }
  }
  async function f(e) {
    if (a) return !1;
    a = !0;
    try {
      return (
        await l,
        await u(e, null),
        n(r === `local` ? `已在此浏览器取下画作` : `已取下画作`, 1300),
        !0
      );
    } catch {
      return (n(`未能取下画作，请稍后再试`), !1);
    } finally {
      a = !1;
    }
  }
  async function p(t, n, r) {
    if (a) throw Error(`busy`);
    a = !0;
    try {
      await l;
      let i = e.slice(t.index + 1).concat(e.slice(0, t.index)),
        a = r ? i.find((e) => e.kind === `empty`) : t;
      if (!a) throw Error(`full`);
      return (await u(a, n), a);
    } finally {
      a = !1;
    }
  }
  return {
    insert: d,
    clear: f,
    commit: p,
    ready: l,
    local: () => r === `local`,
    destroy: () => {
      ((i = !0), o.forEach((e) => URL.revokeObjectURL(e)));
    },
  };
}
let qt = 0;
function Jt({ label: e, children: t, act: n, off: r, extra: i = `` }) {
  return jsx(`button`, {
    type: `button`,
    className: `tool ` + i,
    title: e,
    "aria-label": e,
    disabled: r,
    onClick: n,
    children: t,
  });
}
function Yt({ id: e }) {
  return jsx(`img`, {
    className: `portrait`,
    src: artistURL(e),
    draggable: `false`,
    alt: ``,
  });
}
function Xt({ session: e }) {
  let { piece: t, pieces: n, finish: r, store: i } = e,
    a = t.face.hasAttribute(`data-user`) ? null : ut[t.index],
    o = a === null ? `我的画作` : dt[a],
    [s, c] = useState(null),
    [l, d] = useState(!1),
    [f, p] = useState(7),
    [m, R] = useState(0),
    [z, B] = useState(!1),
    [V, H] = useState(null),
    [U, W] = useState(``),
    [G, K] = useState(``),
    [q, te] = useState(De),
    [ne, J] = useState(0),
    [Y, re] = useState(!1),
    [ie, ae] = useState([]),
    [oe, se] = useState([]),
    [ce, le] = useState([]),
    [ue, de] = useState([]),
    [fe, pe] = useState(!1),
    [me, he] = useState(null),
    [ge, _e] = useState(!1),
    [ve, ye] = useState(``),
    [be, xe] = useState(null),
    Se = useRef(null),
    Ce = useRef(null),
    we = useRef(null),
    Te = useRef(null),
    Fe = useRef(null),
    Ie = useRef(0),
    ze = useRef(null),
    Ve = useRef(null),
    He = useRef(new Map()),
    Ue = useRef([]),
    We = useRef(null),
    [Ge, Ke] = Ee[f - 1],
    qe = useMemo(() => (s ? Xe(f, a, s) : `正在看你的画…`), [f, a, s]),
    X = q.layers.find((e) => e.id === ne),
    Je = q.effect !== 0 || q.layers.length > 0,
    Ye = n.some((e) => e.kind === `empty`),
    Ze = m && n
      .filter((e) => e !== t && e.kind !== `empty`)
      .map((e) => ({
        name:
          !e.face.hasAttribute(`data-user`) && ut[e.index] != null
            ? dt[ut[e.index]]
            : `画廊作品 ` + (e.index + 1),
        url: e.face.hasAttribute(`data-user`) ? e.img.src : drawingURL(ut[e.index]),
      })),
    Qe = (e) => {
      (W(e),
        clearTimeout(Ie.current),
        (Ie.current = window.setTimeout(() => W(``), 2700)));
    };
  useEffect(() => {
    let e = !0;
    return (
      Ae(t.img.src)
        .then((t) => {
          e && c(t);
        })
        .catch(() => {
          e && d(!0);
        }),
      document.querySelector(`.ws-back`)?.focus({ preventScroll: !0 }),
      () => {
        ((e = !1),
          clearTimeout(Ie.current),
          Ue.current.forEach((e) => URL.revokeObjectURL(e)));
      }
    );
  }, [t]);
  let $e = useRef(null);
  (useLayoutEffect(() => {
    let e = $e.current;
    if (!e) return;
    function t() {
      if (!e || e.scrollWidth <= e.clientWidth) return;
      let t = e.querySelector(`[aria-pressed=true]`);
      if (!t) return;
      let n = t.getBoundingClientRect(),
        r = e.getBoundingClientRect();
      (n.left < r.left + 5 || n.right > r.right - 5) &&
        (e.scrollLeft += (n.left + n.right - r.left - r.right) / 2);
    }
    t();
    let n = new ResizeObserver(t);
    n.observe(e);
    let r = (t) => {
      if (
        e.scrollWidth <= e.clientWidth ||
        Math.abs(t.deltaX) > Math.abs(t.deltaY) ||
        t.ctrlKey
      )
        return;
      let n = e.scrollLeft;
      ((e.scrollLeft += t.deltaY * (t.deltaMode === 1 ? 18 : 1)),
        n !== e.scrollLeft && t.preventDefault());
    };
    return (
      e.addEventListener(`wheel`, r, { passive: !1 }),
      () => {
        (n.disconnect(), e.removeEventListener(`wheel`, r));
      }
    );
  }, [m, f]),
    useLayoutEffect(() => {
      let e = document.querySelector(`.workshop .side`);
      e && (e.scrollTop = 0);
    }, [m]));
  let et = useRef(!1);
  (useEffect(() => {
    !m ||
      et.current ||
      ((et.current = !0),
      Le(i.local())
        .then((e) => {
          for (let t of e) t.url.startsWith(`blob:`) && Ue.current.push(t.url);
          le((t) => [
            ...t,
            ...e.filter((e) => !t.some((t) => t.key === e.key)),
          ]);
        })
        .catch(() => {
          ((et.current = !1), Qe(`素材库读取失败，请稍后重试`));
        }),
      Be()
        .then(de)
        .catch(() => {
          ((et.current = !1), Qe(`手绘素材加载失败`));
        }));
  }, [i, m]),
    useLayoutEffect(() => {
      if (!we.current || !Te.current || !s) return;
      let e = we.current,
        t = Te.current,
        n = () => {
          let n = Math.min(e.clientWidth / s.width, e.clientHeight / s.height);
          ((t.style.width = s.width * n + `px`),
            (t.style.height = s.height * n + `px`));
        },
        r = new ResizeObserver(n);
      return (r.observe(e), n(), () => r.disconnect());
    }, [s]));
  function tt(e) {
    let t = He.current;
    if (!s || !e) return null;
    let n = t.get(e);
    return (
      n ||
        ((n = je(e, s)),
        t.size >= 3 && t.delete(t.keys().next().value),
        t.set(e, n)),
      n
    );
  }
  useLayoutEffect(() => {
    !Fe.current || !s || Ne(q, s, tt(q.effect), Fe.current, Y);
  }, [s, q, Y]);
  function nt(e) {
    (ae((t) => [...t.slice(-34), e]), se([]), re(!1));
  }
  function rt(e, t = 0) {
    (nt(q), te(e), J(t), (ze.current = null));
  }
  function it() {
    !ie.length ||
      G ||
      (se((e) => [q, ...e]),
      te(ie[ie.length - 1]),
      ae((e) => e.slice(0, -1)),
      J(0),
      re(!1),
      (ze.current = null));
  }
  function at() {
    !oe.length ||
      G ||
      (ae((e) => [...e, q]),
      te(oe[0]),
      se((e) => e.slice(1)),
      J(0),
      re(!1),
      (ze.current = null));
  }
  async function ot() {
    if (!(!s || G)) {
      if (q.effect === f) {
        rt({ ...q, effect: 0 });
        return;
      }
      K(`正在用` + Ge + `的笔法画画…`);
      try {
        (await new Promise((e) =>
          requestAnimationFrame(() => requestAnimationFrame(() => e())),
        ),
          tt(f),
          rt({ ...q, effect: f, strength: 100 }));
      } catch {
        Qe(`这次没有画好，请再试一次`);
      } finally {
        K(``);
      }
    }
  }
  function ct() {
    G || (Je ? H(`exit`) : r());
  }
  function lt(e) {
    (B(!1), H(e));
  }
  function ft() {
    if (!s) throw Error(`loading`);
    let e = Oe(s.width, s.height);
    return (Ne(q, s, tt(q.effect), e, !1), e);
  }
  function pt() {
    if (!s) return;
    let e = document.createElement(`a`);
    ((e.href = ft().toDataURL(`image/png`)),
      (e.download = o + (q.effect ? `-` + Ee[q.effect - 1][0] : ``) + `.png`),
      document.body.appendChild(e),
      e.click(),
      e.remove(),
      B(!1));
  }
  async function mt(e) {
    if (!(!s || G)) {
      K(`正在挂画…`);
      try {
        r(
          await i.commit(t, await Pe(ft()), e),
          e ? `新画已挂好，原画也保留了` : `画框已更新`,
        );
      } catch (e) {
        Qe(
          e instanceof Error && e.message === `full`
            ? `没有空画框了，可以下载作品`
            : `没有保存成功，请重试`,
        );
      } finally {
        K(``);
      }
    }
  }
  async function ht(e) {
    K(`正在提取画作…`);
    try {
      (await i.commit(t, await Gt(e), !1), r(t, `画作已更换`));
    } catch {
      Qe(`未能更换，请选择清晰的画作照片`);
    } finally {
      K(``);
    }
  }
  async function gt() {
    K(`正在取下…`);
    try {
      (await i.clear(t)) ? r(t, `画作已取下`) : Qe(`没有取下成功，请重试`);
    } finally {
      K(``);
    }
  }
  async function _t(e) {
    if (!e.length || G) return;
    let t = 0;
    for (let n of e) {
      K(fe ? `正在保存素材…` : `正在提取素材…`);
      try {
        let e = Date.now() + `-` + crypto.randomUUID(),
          r = await Gt(n, fe);
        await Re(i.local(), e, r);
        let a = URL.createObjectURL(r);
        (Ue.current.push(a),
          le((t) => [
            {
              url: a,
              key: e,
              name: n.name.replace(/\.[^.]+$/, ``) || `我的素材`,
            },
            ...t,
          ]),
          t++);
      } catch {}
    }
    (K(``),
      Qe(
        t === e.length
          ? `素材已加入，点一下就能放到画里`
          : t
            ? `部分素材导入失败`
            : `没有导入成功，请试试保留原图`,
      ));
  }
  async function vt() {
    if (me?.key) {
      K(`正在移除…`);
      try {
        (await Re(i.local(), me.key),
          le((e) => e.filter((e) => e.key !== me.key)),
          he(null),
          H(null));
      } catch {
        Qe(`无法移除素材，请重试`);
      } finally {
        K(``);
      }
    }
  }
  async function yt(e, t = 0.5, n = 0.5) {
    if (!(!s || G))
      try {
        let r = await ke(e.url),
          i = ++qt,
          a = {
            id: i,
            image: r,
            title: e.name,
            x: t,
            y: n,
            size: 0.31,
            angle: 0,
          };
        rt({ ...q, layers: [...q.layers, a] }, i);
      } catch {
        Qe(`素材没有加载好，请再试一次`);
      }
  }
  let bt = (e, t) => {
    let n = Fe.current.getBoundingClientRect();
    return {
      x: (e - n.left) / n.width,
      y: (t - n.top) / n.height,
      w: n.width,
      h: n.height,
    };
  };
  function xt(e, t) {
    e.button ||
      !s ||
      (e.pointerType === `touch` &&
        getComputedStyle(e.currentTarget).touchAction === `pan-y`) ||
      (e.currentTarget.setPointerCapture(e.pointerId),
      (We.current = { x: e.clientX, y: e.clientY, item: t, moving: !1 }));
  }
  function St(e) {
    let t = We.current;
    t &&
      ((!t.moving && Math.hypot(t.x - e.clientX, t.y - e.clientY) < 6) ||
        ((t.moving = !0), xe({ item: t.item, px: e.clientX, py: e.clientY })));
  }
  function Ct(e) {
    if (We.current?.moving) {
      let { x: t, y: n } = bt(e.clientX, e.clientY);
      (t >= 0 && t <= 1 && n >= 0 && n <= 1
        ? yt(We.current.item, t, n)
        : Qe(`拖到画框内松手就可以啦`),
        (wt.current = !0));
    }
    ((We.current = null), xe(null));
  }
  let wt = useRef(!1);
  function Tt(e) {
    if (Ve.current || e.button || G || Y) return;
    let { x: t, y: n, w: r, h: i } = bt(e.clientX, e.clientY),
      a = e.target.closest(`.handle`),
      o = a ? X : void 0;
    (a ||
      (o = [...q.layers].reverse().find((e) => {
        let a = (-e.angle * Math.PI) / 180,
          o = (t - e.x) * r,
          s = (n - e.y) * i,
          { width: c, height: l } = Me(e, r, i);
        return (
          Math.abs(o * Math.cos(a) - s * Math.sin(a)) < c / 2 + 3 &&
          Math.abs(o * Math.sin(a) + s * Math.cos(a)) < l / 2 + 3
        );
      })),
      J(o?.id || 0),
      o &&
        (e.currentTarget.setPointerCapture(e.pointerId),
        (Ve.current = {
          id: e.pointerId,
          px: t,
          py: n,
          layer: o,
          before: q,
          type: a ? `transform` : `pan`,
        })));
  }
  function Et(e) {
    let t = Ve.current;
    if (!t || e.pointerId !== t.id) return;
    let { x: n, y: r, w: i, h: a } = bt(e.clientX, e.clientY),
      o = t.layer,
      s = n - t.px,
      c = r - t.py;
    if (Math.hypot(s * i, c * a) < 2) return;
    let l;
    if (t.type === `pan`) l = { x: st(0, o.x + s, 1), y: st(0, o.y + c, 1) };
    else {
      let e = (t.px - o.x) * i,
        s = (t.py - o.y) * a,
        c = (n - o.x) * i,
        u = (r - o.y) * a;
      l = {
        size: st(
          0.065,
          (o.size * Math.hypot(c, u)) / Math.max(1, Math.hypot(e, s)),
          1.8,
        ),
        angle:
          o.angle + ((Math.atan2(u, c) - Math.atan2(s, e)) * 180) / Math.PI,
      };
    }
    te({
      ...q,
      layers: q.layers.map((e) => (e.id === o.id ? { ...o, ...l } : e)),
    });
  }
  function Dt(e) {
    let t = Ve.current;
    if (!t || e.pointerId !== t.id) return;
    Ve.current = null;
    if (e.type !== "pointerup") te(t.before);
    else if (t.before !== q) nt(t.before);
  }
  function Ot(e) {
    X &&
      rt(
        {
          ...q,
          layers: q.layers.map((t) => (t.id === ne ? { ...t, ...e } : t)),
        },
        ne,
      );
  }
  function kt() {
    X && rt({ ...q, layers: q.layers.filter((e) => e.id !== ne) });
  }
  function Z() {
    if (!X) return;
    let e = ++qt;
    rt(
      {
        ...q,
        layers: [
          ...q.layers,
          {
            ...X,
            id: e,
            x: X.x > 0.88 ? X.x - 0.08 : X.x + 0.06,
            y: X.y > 0.88 ? X.y - 0.08 : X.y + 0.06,
          },
        ],
      },
      e,
    );
  }
  useEffect(() => {
    let e = (e) => {
      if (
        !G &&
        (e.key === `Escape` &&
          (e.preventDefault(),
          V ? H(null) : z ? B(!1) : ne ? J(0) : Y ? re(!1) : ct()),
        !V &&
          ((e.metaKey || e.ctrlKey) &&
            e.key.toLowerCase() === `z` &&
            (e.preventDefault(), e.shiftKey ? at() : it()),
          !(!X || e.target instanceof HTMLInputElement) &&
            ([`Delete`, `Backspace`].includes(e.key) &&
              (e.preventDefault(), kt()),
            e.key.startsWith(`Arrow`))))
      ) {
        e.preventDefault();
        let t = e.shiftKey ? 0.04 : 0.008;
        Ot({
          x: st(
            0,
            X.x + (e.key === `ArrowRight` ? t : e.key === `ArrowLeft` ? -t : 0),
            1,
          ),
          y: st(
            0,
            X.y + (e.key === `ArrowDown` ? t : e.key === `ArrowUp` ? -t : 0),
            1,
          ),
        });
      }
    };
    return (
      window.addEventListener(`keydown`, e),
      () => window.removeEventListener(`keydown`, e)
    );
  });
  let Q = X && s ? Me(X, s.width, s.height) : null;
  function At(e) {
    return jsx(`div`, {
      className: `samples`,
      children: e.map((e, t) =>
        jsxs(
          `div`,
          {
            className: `sample`,
            children: [
              jsx(`button`, {
                className: `stamp`,
                title: e.name,
                "aria-label": `添加` + e.name,
                draggable: `false`,
                onPointerDown: (t) => {
                  ((wt.current = !1), xt(t, e));
                },
                onPointerMove: St,
                onPointerUp: Ct,
                onPointerCancel: () => {
                  ((We.current = null), xe(null));
                },
                onClick: () => {
                  (wt.current || yt(e), (wt.current = !1));
                },
                children: jsx(`img`, {
                  src: e.url,
                  alt: ``,
                  draggable: `false`,
                }),
              }),
              e.key &&
                jsx(`button`, {
                  className: `remove-asset`,
                  "aria-label": `移除素材` + e.name,
                  onClick: () => {
                    (he(e), H(`material`));
                  },
                  children: jsx(ee, {}),
                }),
            ],
          },
          e.key || t,
        ),
      ),
    });
  }
  return jsxs(`section`, {
    className: `workshop`,
    "aria-label": `创作室`,
    onPointerDown: (e) => {
      e.target.closest(`.additional`) || B(!1);
    },
    onDragOver: (e) => {
      (e.preventDefault(),
        e.dataTransfer.types.includes(`Files`) && !G && _e(!0));
    },
    onDragLeave: (e) => {
      e.relatedTarget || _e(!1);
    },
    onDrop: (e) => {
      (e.preventDefault(),
        _e(!1),
        e.dataTransfer.files.length &&
          !V &&
          !G &&
          (R(1), _t(Array.from(e.dataTransfer.files))));
    },
    children: [
      jsxs(`div`, {
        className: `desk`,
        inert: !!V || !!G,
        children: [
          jsxs(`header`, {
            className: `desk-head`,
            children: [
              jsxs(`button`, {
                className: `ws-back`,
                onClick: ct,
                children: [jsx(T, {}), `回到画廊`],
              }),
              jsxs(`div`, {
                className: `desk-tools`,
                children: [
                  jsx(Jt, {
                    label: `撤销`,
                    off: !ie.length,
                    act: it,
                    children: jsx(L, {}),
                  }),
                  jsx(Jt, {
                    label: `重做`,
                    off: !oe.length,
                    act: at,
                    children: jsx(N, {}),
                  }),
                  jsx(`i`, {}),
                  jsx(Jt, {
                    label: `放大查看`,
                    off: !s,
                    act: () => {
                      (ye(ft().toDataURL(`image/png`)), lt(`zoom`));
                    },
                    children: jsx(D, {}),
                  }),
                  jsxs(`div`, {
                    className: `additional`,
                    children: [
                      jsx(Jt, {
                        label: `更多操作`,
                        act: () => B((e) => !e),
                        children: jsx(y, {}),
                      }),
                      z &&
                        jsxs(`div`, {
                          className: `ws-menu`,
                          children: [
                            jsxs(`button`, {
                              onClick: pt,
                              children: [jsx(v, {}), `下载作品`],
                            }),
                            jsxs(`button`, {
                              onClick: () => lt(`replace`),
                              children: [jsx(S, {}), `更换画作`],
                            }),
                            jsxs(`button`, {
                              onClick: () => lt(`remove`),
                              children: [jsx(I, {}), `取下画作`],
                            }),
                          ],
                        }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          jsx(`div`, {
            className: `stage-wrap`,
            onPointerDown: (e) => {
              e.target.closest(`.ws-picture`) || J(0);
            },
            children: jsx(`div`, {
              ref: we,
              className: `ws-stage`,
              children: s
                ? jsxs(`div`, {
                    ref: Te,
                    className: `ws-picture` + (be ? ` ws-target` : ``),
                    onPointerDown: Tt,
                    onPointerMove: Et,
                    onPointerUp: Dt,
                    onPointerCancel: Dt,
                    onLostPointerCapture: Dt,
                    children: [
                      jsx(`canvas`, {
                        ref: Fe,
                        "aria-label": o,
                        role: `img`,
                        className: q.layers.length ? `layered` : ``,
                      }),
                      X &&
                        Q &&
                        !Y &&
                        jsx(`div`, {
                          className: `boundary`,
                          style: {
                            width: (Q.width / s.width) * 100 + `%`,
                            height: (Q.height / s.height) * 100 + `%`,
                            left: X.x * 100 + `%`,
                            top: X.y * 100 + `%`,
                            transform:
                              `translate(-50%,-50%) rotate(` + X.angle + `deg)`,
                          },
                          children: jsx(`div`, {
                            className: `handle`,
                            children: jsx(F, {}),
                          }),
                        }),
                      Y &&
                        jsx(`span`, {
                          className: `compare-label`,
                          children: `原画`,
                        }),
                    ],
                  })
                : jsx(`div`, {
                    className: `loading`,
                    children: l
                      ? jsx(`span`, {
                          children: `没能打开这幅画，请返回后重试`,
                        })
                      : jsx(E, { className: `spinner` }),
                  }),
            }),
          }),
          jsx(`footer`, {
            className: `desk-bottom`,
            children: Je
              ? jsxs(Fragment, {
                  children: [
                    X
                      ? jsxs(`div`, {
                          className: `layer-tools`,
                          children: [
                            jsx(Jt, {
                              act: () =>
                                Ot({ size: Math.max(0.065, X.size - 0.06) }),
                              label: `缩小素材`,
                              children: jsx(O, {}),
                            }),
                            jsx(Jt, {
                              act: () =>
                                Ot({ size: Math.min(1.8, X.size + 0.06) }),
                              label: `放大素材`,
                              children: jsx(M, {}),
                            }),
                            jsx(Jt, {
                              act: () => Ot({ angle: X.angle + 22.5 }),
                              label: `旋转素材`,
                              children: jsx(F, {}),
                            }),
                            jsx(`i`, {}),
                            jsx(Jt, {
                              act: Z,
                              label: `复制素材`,
                              children: jsx(_, {}),
                            }),
                            jsx(Jt, {
                              act: kt,
                              label: `移除画中素材`,
                              children: jsx(I, {}),
                            }),
                            jsx(Jt, {
                              act: () => J(0),
                              label: `完成摆放`,
                              extra: `layer-done`,
                              children: jsx(h, {}),
                            }),
                          ],
                        })
                      : jsxs(`div`, {
                          className: `adjust`,
                          children: [
                            q.effect !== 0 &&
                              jsxs(Fragment, {
                                children: [
                                  jsx(`b`, {
                                    children: Ee[q.effect - 1][0],
                                  }),
                                  jsx(`input`, {
                                    type: `range`,
                                    "aria-label": `风格强度`,
                                    min: 1,
                                    max: 100,
                                    value: q.strength,
                                    onPointerDown: () => (ze.current = q),
                                    onPointerUp: () => {
                                      (ze.current &&
                                        ze.current !== q &&
                                        nt(ze.current),
                                        (ze.current = null));
                                    },
                                    onPointerCancel: () => {
                                      (ze.current && te(ze.current),
                                        (ze.current = null));
                                    },
                                    onChange: (e) => {
                                      (ze.current || nt(q),
                                        re(!1),
                                        te({
                                          ...q,
                                          strength: +e.target.value,
                                        }));
                                    },
                                  }),
                                  jsxs(`span`, {
                                    children: [q.strength, `%`],
                                  }),
                                  jsx(`i`, {}),
                                ],
                              }),
                            jsxs(`button`, {
                              "aria-pressed": Y,
                              className: Y ? `comparing` : ``,
                              onClick: () => re((e) => !e),
                              children: [
                                jsx(b, {}),
                                Y ? `看新画` : `看原画`,
                              ],
                            }),
                          ],
                        }),
                    jsxs(`div`, {
                      className: `commit-tools`,
                      children: [
                        jsxs(`button`, {
                          className: `secondary`,
                          onClick: pt,
                          children: [jsx(v, {}), `下载作品`],
                        }),
                        jsxs(`button`, {
                          className: `save-art`,
                          onClick: () => lt(`save`),
                          children: [jsx(j, {}), `保存到画廊`],
                        }),
                      ],
                    }),
                  ],
                })
              : jsx(`h1`, { children: o }),
          }),
        ],
      }),
      jsxs(`aside`, {
        className: `side`,
        "aria-label": `创作工具`,
        inert: !!V || !!G,
        children: [
          jsxs(`div`, {
            className: `side-tabs`,
            children: [
              jsxs(`button`, {
                "aria-pressed": m === 0,
                onClick: () => {
                  (R(0), J(0));
                },
                children: [jsx(A, {}), `画家点评`],
              }),
              jsxs(`button`, {
                "aria-pressed": m === 1,
                onClick: () => {
                  (R(1), re(!1));
                },
                children: [jsx(x, {}), `我的素材库`],
              }),
            ],
          }),
          m === 0
            ? jsxs(`div`, {
                className: `painters`,
                children: [
                  jsx(`div`, {
                    ref: $e,
                    className: `portraits`,
                    role: `group`,
                    "aria-label": `选择画家`,
                    children: Ee.map(([e, t], n) =>
                      jsxs(
                        `button`,
                        {
                          type: `button`,
                          "aria-label": e + ` · ` + t,
                          "data-artist": n + 1,
                          "aria-pressed": f === n + 1,
                          onClick: () => p(n + 1),
                          title: e + ` · ` + t,
                          children: [
                            jsxs(`span`, {
                              className: `likeness`,
                              children: [
                                jsx(Yt, { id: n + 1 }),
                                f === n + 1 &&
                                  jsx(`i`, {
                                    children: jsx(h, {}),
                                  }),
                              ],
                            }),
                            jsx(`span`, {
                              className: `artist-label`,
                              children: e,
                            }),
                          ],
                        },
                        n,
                      ),
                    ),
                  }),
                  jsxs(`div`, {
                    className: `response`,
                    children: [
                      jsxs(`article`, {
                        className: `review`,
                        "aria-live": `polite`,
                        children: [
                          jsxs(`div`, {
                            className: `review-head`,
                            children: [
                              jsx(Yt, { id: f }),
                              jsx(`h2`, { children: Ge }),
                              jsx(`span`, {
                                className: `topic`,
                                children: Ke,
                              }),
                              jsx(`small`, { children: `模拟点评` }),
                            ],
                          }),
                          jsx(
                            `p`,
                            { children: l ? `画作暂时无法读取` : qe },
                            f,
                          ),
                        ],
                      }),
                      jsx(`button`, {
                        disabled: !s,
                        className:
                          `restyle` + (f === q.effect ? ` revert` : ``),
                        onClick: ot,
                        children:
                          f === q.effect
                            ? jsxs(Fragment, {
                                children: [jsx(P, {}), `还原画风`],
                              })
                            : jsxs(Fragment, {
                                children: [
                                  jsx(k, {}),
                                  `用`,
                                  Ge,
                                  `的风格再创作`,
                                ],
                              }),
                      }),
                    ],
                  }),
                ],
              })
            : jsxs(`div`, {
                className: `library`,
                "aria-label": `我的素材库`,
                children: [
                  jsxs(`button`, {
                    className: `upload-material`,
                    onClick: () => Se.current?.click(),
                    children: [jsx(S, {}), `上传素材`],
                  }),
                  jsxs(`div`, {
                    className: `library-options`,
                    children: [
                      jsx(`span`, {
                        children: `点选或拖到画里，再调整大小和方向`,
                      }),
                      jsxs(`label`, {
                        children: [
                          jsx(`input`, {
                            type: `checkbox`,
                            checked: !fe,
                            onChange: (e) => pe(!e.target.checked),
                          }),
                          `自动去底`,
                        ],
                      }),
                    ],
                  }),
                  ce.length > 0 &&
                    jsxs(Fragment, {
                      children: [
                        jsx(`h3`, { children: `我上传的` }),
                        At(ce),
                      ],
                    }),
                  jsx(`h3`, { children: `从画里剪下来的` }),
                  ue.length
                    ? At(ue)
                    : jsx(`div`, {
                        className: `asset-loader`,
                        children: jsx(E, { className: `spinner` }),
                      }),
                  Ze.length > 0 &&
                    jsxs(Fragment, {
                      children: [
                        jsx(`h3`, { children: `画廊里的画` }),
                        At(Ze),
                      ],
                    }),
                ],
              }),
        ],
      }),
      jsx(`input`, {
        type: `file`,
        accept: `image/*`,
        multiple: !0,
        hidden: !0,
        ref: Se,
        "aria-label": `选择素材`,
        onChange: (e) => {
          (_t(Array.from(e.target.files || [])), (e.target.value = ``));
        },
      }),
      jsx(`input`, {
        type: `file`,
        accept: `image/*`,
        hidden: !0,
        ref: Ce,
        "aria-label": `选择新画作`,
        onChange: (e) => {
          (e.target.files?.[0] && ht(e.target.files[0]), (e.target.value = ``));
        },
      }),
      V &&
        jsx(`div`, {
          className: `ws-scrim` + (V === `zoom` ? ` enlarged` : ``),
          onClick: (e) => {
            e.target === e.currentTarget && !G && H(null);
          },
          children:
            V === `zoom`
              ? jsxs(`button`, {
                  className: `zoom-image`,
                  autoFocus: !0,
                  "aria-label": `关闭大图`,
                  onClick: () => H(null),
                  children: [
                    jsx(`img`, { src: ve, alt: o }),
                    jsx(ee, {}),
                  ],
                })
              : jsxs(`div`, {
                  className: `ws-dialog`,
                  role: `dialog`,
                  "aria-modal": `true`,
                  "aria-labelledby": `question`,
                  inert: !!G,
                  children: [
                    jsx(`button`, {
                      "aria-label": `关闭对话框`,
                      className: `dismiss`,
                      autoFocus: !0,
                      onClick: () => H(null),
                      children: jsx(ee, {}),
                    }),
                    V === `save` &&
                      jsxs(Fragment, {
                        children: [
                          jsx(`h2`, {
                            id: `question`,
                            children: `把新画挂在哪里？`,
                          }),
                          jsxs(`button`, {
                            disabled: !Ye,
                            className: `save-choice`,
                            onClick: () => void mt(!0),
                            children: [
                              jsx(g, {}),
                              jsxs(`span`, {
                                children: [
                                  jsx(`b`, { children: `挂到空画框` }),
                                  jsx(`small`, {
                                    children: Ye
                                      ? `保留原画，展出两幅作品`
                                      : `目前没有空框，请先空出一个画框`,
                                  }),
                                ],
                              }),
                            ],
                          }),
                          jsxs(`button`, {
                            className: `save-choice`,
                            onClick: () => void mt(!1),
                            children: [
                              jsx(C, {}),
                              jsxs(`span`, {
                                children: [
                                  jsx(`b`, { children: `替换当前画作` }),
                                  jsx(`small`, {
                                    children: `原画会被这次的创作覆盖`,
                                  }),
                                ],
                              }),
                            ],
                          }),
                        ],
                      }),
                    V === `exit` &&
                      jsxs(Fragment, {
                        children: [
                          jsx(`h2`, {
                            id: `question`,
                            children: `离开前要保存这幅画吗？`,
                          }),
                          jsx(`p`, {
                            children: `还没有保存的修改会丢失。`,
                          }),
                          jsxs(`div`, {
                            children: [
                              jsx(`button`, {
                                onClick: () => r(),
                                children: `不保存，返回画廊`,
                              }),
                              jsx(`button`, {
                                className: `save-art`,
                                onClick: () => H(`save`),
                                children: `保存作品`,
                              }),
                            ],
                          }),
                        ],
                      }),
                    V === `replace` &&
                      jsxs(Fragment, {
                        children: [
                          jsx(`h2`, {
                            id: `question`,
                            children: `要更换这幅画吗？`,
                          }),
                          jsx(`p`, {
                            children: `选好新照片后，原画和未保存的修改会被替换。`,
                          }),
                          jsxs(`div`, {
                            children: [
                              jsx(`button`, {
                                onClick: () => H(null),
                                children: `取消`,
                              }),
                              jsx(`button`, {
                                className: `save-art`,
                                onClick: () => Ce.current?.click(),
                                children: `选择照片`,
                              }),
                            ],
                          }),
                        ],
                      }),
                    V === `remove` &&
                      jsxs(Fragment, {
                        children: [
                          jsx(`h2`, {
                            id: `question`,
                            children: `取下这幅画？`,
                          }),
                          jsx(`p`, {
                            children: `取下后画框会空出来，未保存的修改也会丢失。`,
                          }),
                          jsxs(`div`, {
                            children: [
                              jsx(`button`, {
                                onClick: () => H(null),
                                children: `取消`,
                              }),
                              jsx(`button`, {
                                className: `save-art`,
                                onClick: () => void gt(),
                                children: `取下`,
                              }),
                            ],
                          }),
                        ],
                      }),
                    V === `material` &&
                      jsxs(Fragment, {
                        children: [
                          jsx(`h2`, {
                            id: `question`,
                            children: `从素材库中移除？`,
                          }),
                          jsx(`p`, {
                            children: `已经放进画里的图案会保留。`,
                          }),
                          jsxs(`div`, {
                            children: [
                              jsx(`button`, {
                                onClick: () => H(null),
                                children: `取消`,
                              }),
                              jsx(`button`, {
                                className: `save-art`,
                                onClick: () => void vt(),
                                children: `移除`,
                              }),
                            ],
                          }),
                        ],
                      }),
                  ],
                }),
        }),
      !!G &&
        jsx(`div`, {
          className: `processing`,
          children: jsxs(`span`, {
            role: `status`,
            children: [jsx(E, { className: `spinner` }), G],
          }),
        }),
      U &&
        !G &&
        jsx(`div`, {
          className: `ws-toast`,
          role: `status`,
          children: U,
        }),
      be &&
        jsx(`img`, {
          alt: ``,
          className: `lift`,
          src: be.item.url,
          style: { left: be.px, top: be.py },
        }),
      ge &&
        jsxs(`div`, {
          className: `ws-drop`,
          children: [jsx(w, {}), `松手放入素材库`],
        }),
    ],
  });
}
function Zt(e, t) {
  let n = !1,
    r = new wt(e),
    i = r.pieces,
    a = (t) => e.querySelector(`#` + t),
    o = a(`actions`),
    s = a(`confirm`),
    c = a(`lightbox`),
    l = a(`addArt`),
    u = a(`files`),
    d = a(`message`),
    f = c.querySelector(`img`),
    p = new AbortController(),
    m = p.signal,
    h = matchMedia(`(prefers-reduced-motion: reduce)`),
    g = (e, t, r = !1) => {
      window.addEventListener(
        e,
        (r) => {
          (!n || e === `resize`) && t(r);
        },
        { signal: m, passive: r },
      );
    },
    _ = 0,
    v = 0,
    y = 0,
    b = 0,
    x = 0,
    S = 0,
    C = 0,
    w = null,
    T = null,
    E = performance.now(),
    D = 0,
    O = 0,
    k = null,
    A = null,
    j = !1,
    M = null,
    N = (e, t = 3100) => {
      ((d.textContent = e),
        (d.hidden = !1),
        clearTimeout(O),
        (O = window.setTimeout(() => {
          d.hidden = !0;
        }, t)));
    };
  function P() {
    let e = !!w && x >= 1 && !S && c.hidden && s.hidden,
      t = w?.kind === `empty`;
    ((o.hidden = !e),
      o.toggleAttribute(`data-empty`, t),
      (l.hidden = !(e && t)),
      w &&
        (e ? (w.face.dataset.active = `yes`) : delete w.face.dataset.active));
  }
  let F = () => {
    let e = x * x * x * (x * (6 * x - 15) + 10);
    (r.render(_, w, C, e), S || P());
  };
  function I(t) {
    D = 0;
    let n = st(0.001, (t - E) / 1e3, 0.32),
      r = Math.min(n, 0.076);
    if (((E = t), S)) {
      if (
        ((x = st(0, x + S * (h.matches ? 1 : n / (S > 0 ? 0.98 : 0.8)), 1)),
        x >= 1 &&
          ((S = 0),
          (e.dataset.near = ``),
          P(),
          w && (w.kind === `empty` ? l : w.face).focus({ preventScroll: !0 })),
        x <= 0)
      ) {
        S = 0;
        let t = w;
        (t && delete t.face.dataset.active,
          (w = null),
          delete e.dataset.near,
          t?.face.focus({ preventScroll: !0 }));
      }
    } else if (!w) {
      (y && !k && (v += y * r),
        b &&
          !k &&
          ((v += b * r),
          (b *= Math.exp(-6.4 * r)),
          Math.abs(b) < 0.001 && (b = 0)));
      let e = v - _;
      if (
        ((_ +=
          Math.abs(e) < 1e-5 || h.matches
            ? e
            : e * (1 - Math.exp(-(k ? 44 : 12) * r))),
        Math.abs(_) > ot * 2)
      ) {
        let e = Math.trunc(_ / ot) * ot;
        ((v -= e), (_ -= e), k && (k.origin -= e));
      }
    }
    if ((F(), !w && T)) {
      let e = T;
      ((T = null), e.box.hidden || ((w = e), (C = e.angle), (S = 1)));
    }
    (S || (!w && (y || b || Math.abs(v - _) > 1e-6))) &&
      (D = requestAnimationFrame(I));
  }
  function L() {
    !D &&
      !m.aborted &&
      ((E = performance.now() - 12), (D = requestAnimationFrame(I)));
  }
  let ee = Kt(i, L, N);
  function R() {
    ((y = b = 0), (v = _));
  }
  function z() {
    if (!c.hidden) {
      ((c.hidden = !0),
        f.removeAttribute(`src`),
        w?.face.focus({ preventScroll: !0 }));
      return;
    }
    if (!s.hidden) {
      ((s.hidden = !0),
        (o.hidden = !1),
        a(`clear`).focus({ preventScroll: !0 }));
      return;
    }
    w && ((S = -1), P(), L());
  }
  function B(e, t = !1) {
    (R(), (A = e), (j = t), (u.value = ``), u.click());
  }
  async function V(a) {
    if (
      !(n || m.aborted) &&
      (R(), (n = !0), (k = null), (e.inert = !0), await ee.ready, !m.aborted)
    ) {
      if (a.kind === `empty`) {
        ((e.inert = n = !1), H(a));
        return;
      }
      t({
        piece: a,
        pieces: i,
        store: ee,
        finish: (i, o) => {
          (t(null),
            (e.inert = n = !1),
            R(),
            w &&
              (delete w.face.dataset.active,
              (w = null),
              (S = 0),
              (x = 0),
              delete e.dataset.near),
            i &&
              i !== a &&
              ((_ =
                (i.base - (r.portrait ? -0.087 : i.sign > 0 ? 0.024 : -0.003)) /
                (r.portrait ? 2 : 1)),
              R()),
            F(),
            (i || a).face.focus({ preventScroll: !0 }),
            o && N(o, 2400));
        },
      });
    }
  }
  function H(e) {
    if (e && e.kind !== `empty` && !S && !l.disabled && s.hidden && c.hidden) {
      V(e);
      return;
    }
    if (!c.hidden || !s.hidden) {
      z();
      return;
    }
    if (w) {
      if (!S && e?.kind === `empty`) {
        if (w === e) {
          l.focus({ preventScroll: !0 });
          return;
        }
        (e.box.hidden || (T = e), z());
        return;
      }
      if (!S && e === w && e.kind !== `empty`) {
        ((f.src = e.img.src),
          (f.style.width =
            `min(96vw,` +
            94 * (e.img.naturalWidth / e.img.naturalHeight || e.ratio) +
            `dvh)`),
          (c.hidden = !1),
          c.querySelector(`button`).focus({ preventScroll: !0 }));
        return;
      }
      z();
      return;
    }
    !e || e.box.hidden || (R(), (w = e), (C = e.angle), (S = 1), L());
  }
  let U = (e) => (e instanceof Element ? e.closest(`.piece`) : null);
  function W(e) {
    let t = U(e);
    return t ? i[Number(t.dataset.slot)] : null;
  }
  function G(e) {
    return (
      e instanceof Element &&
      e.closest(`#actions,#confirm,#lightbox,#files,#addArt`)
    );
  }
  (g(`pointerdown`, (t) => {
    if (
      !(t.button !== 0 || !t.isPrimary || G(t.target) || !e.contains(t.target))
    ) {
      (R(),
        (k = {
          id: t.pointerId,
          x: t.clientX,
          y: t.clientY,
          origin: _,
          offset: 0,
          time: performance.now(),
          dragging: !1,
          hit: W(t.target),
        }));
      try {
        e.setPointerCapture(t.pointerId);
      } catch {}
    }
  }),
    g(`pointermove`, (t) => {
      if (!k) {
        if (
          t.pointerType !== `mouse` ||
          t.buttons ||
          w ||
          h.matches ||
          G(t.target)
        )
          return;
        let e = t.clientX / r.w;
        ((y =
          e < 0.055
            ? -0.25 * (1 - e / 0.055)
            : e > 0.945
              ? (0.25 * (e - 0.945)) / 0.055
              : 0),
          y && L());
        return;
      }
      if (t.pointerId !== k.id) return;
      let n = t.clientX - k.x,
        i = t.clientY - k.y;
      if ((!k.dragging && Math.hypot(n, i) < 6) || w) return;
      ((k.dragging = !0), (e.dataset.moving = ``));
      let a =
          (Math.abs(n) > Math.abs(i)
            ? (n / Math.max(450, r.w)) * 1.12
            : (-i / Math.max(500, r.h)) * 0.94) * (r.portrait ? 0.38 : 1),
        o = performance.now(),
        s = (a - k.offset) / Math.max(0.008, (o - k.time) / 1e3);
      ((b = h.matches ? 0 : st(-1.4, b * 0.36 + s * 0.64, 1.4)),
        (k.offset = a),
        (k.time = o),
        (v = k.origin + a),
        L());
    }),
    g(`pointerup`, (t) => {
      if (!k || k.id !== t.pointerId) return;
      let n = k;
      ((k = null),
        delete e.dataset.moving,
        e.hasPointerCapture(t.pointerId) &&
          e.releasePointerCapture(t.pointerId),
        !n.dragging && Math.hypot(n.x - t.clientX, n.y - t.clientY) < 8
          ? (R(), H(n.hit))
          : (performance.now() - n.time > 85 && (b = 0), L()));
    }));
  let K = () => {
    ((k = null), delete e.dataset.moving, R());
  };
  (g(`blur`, K),
    g(`pointercancel`, K),
    g(`pointerout`, (e) => {
      e.relatedTarget || (y = 0);
    }),
    g(`wheel`, (e) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        (e.preventDefault(), !c.hidden || !s.hidden || k)
      )
        return;
      if (w) {
        S || z();
        return;
      }
      let t = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      (e.deltaMode === 1 && (t *= 20),
        e.deltaMode === 2 && (t *= 300),
        (y = b = 0),
        (v += st(-0.28, t * (r.portrait ? 58e-5 : 0.00127), 0.28)),
        L());
    }),
    g(`keydown`, (e) => {
      if (!(e.ctrlKey || e.altKey || e.metaKey)) {
        if (e.key === `Escape`) {
          (e.preventDefault(), z());
          return;
        }
        if (!(!s.hidden || !c.hidden)) {
          if (e.key === `Home` && !w) {
            (R(), (v = Math.round(_ / ot) * ot), L());
            return;
          }
          !w &&
            [`ArrowDown`, `ArrowUp`, `ArrowLeft`, `ArrowRight`].includes(
              e.key,
            ) &&
            (e.preventDefault(),
            (y = b = 0),
            (v +=
              (([`ArrowDown`, `ArrowRight`].includes(e.key) ? 1 : -1) * ot) /
              (r.portrait ? i.length : 11)),
            L());
        }
      }
    }),
    g(`click`, (e) => {
      e.detail === 0 && W(e.target) && H(W(e.target));
    }));
  async function q(e, t, n) {
    if (!e.length || l.disabled) return;
    l.disabled = !0;
    let r = t.img.getAttribute(`src`);
    try {
      await ee.insert(e, t, n);
    } finally {
      ((l.disabled = !1),
        m.aborted ||
          (P(),
          w === t &&
            x === 1 &&
            c.hidden &&
            s.hidden &&
            (t.kind === `empty` ? l : t.face).focus({ preventScroll: !0 }),
          L(),
          w === t &&
            t.kind !== `empty` &&
            t.img.getAttribute(`src`) !== r &&
            !S &&
            V(t)));
    }
  }
  u.addEventListener(
    `change`,
    () => {
      let e = Array.from(u.files || []);
      (A && q(e, A, j), (u.value = ``));
    },
    { signal: m },
  );
  function te(e) {
    M !== e &&
      (M?.face.classList.remove(`drop`),
      (M = e),
      M?.face.classList.add(`drop`));
  }
  function ne(e) {
    let t =
      e.target instanceof Element && e.target.closest(`#addArt`)
        ? w
        : W(e.target);
    return w
      ? t?.kind === `empty` || w === t
        ? t
        : null
      : t?.kind === `empty`
        ? t
        : t
          ? null
          : i
              .filter((e) => e.kind === `empty`)
              .sort(
                (t, n) =>
                  Math.abs(t.screenX - e.clientX) +
                  (t.box.hidden ? 1e4 : 0) -
                  Math.abs(n.screenX - e.clientX) -
                  (n.box.hidden ? 1e4 : 0),
              )[0] || null;
  }
  (g(`dragover`, (e) => {
    if (!e.dataTransfer?.types.includes(`Files`)) return;
    (e.preventDefault(), R());
    let t = ne(e);
    (te(t), (e.dataTransfer.dropEffect = t ? `copy` : `none`));
  }),
    g(`dragleave`, (e) => {
      e.relatedTarget || te(null);
    }),
    g(`drop`, (e) => {
      (e.preventDefault(), te(null));
      let t = ne(e);
      if (!t) {
        N(`请拖到空画框，或点击画作后选择更换`);
        return;
      }
      q(
        Array.from(e.dataTransfer?.files || []),
        t,
        w === t && t.kind !== `empty`,
      );
    }));
  let J = (e, t) => e.addEventListener(`click`, t, { signal: m });
  (J(c, z),
    J(a(`back`), z),
    J(l, () => {
      w && w.kind === `empty` && !S && B(w);
    }),
    J(a(`replace`), () => {
      w && B(w, !0);
    }),
    J(a(`clear`), () => {
      ((o.hidden = !0), (s.hidden = !1), a(`no`).focus({ preventScroll: !0 }));
    }),
    J(a(`no`), z),
    J(a(`yes`), async () => {
      let e = w;
      e && (await ee.clear(e)) && e === w && ((s.hidden = !0), z());
    }));
  function Y() {
    let e = r.portrait;
    (r.resize(),
      w &&
        r.portrait !== e &&
        ((C = r.portrait ? -0.087 : w.sign > 0 ? 0.024 : -0.003),
        (_ = (w.base - C) / (r.portrait ? 2 : 1)),
        R()),
      F());
  }
  return (
    g(`resize`, Y, !0),
    F(),
    () => {
      (p.abort(), ee.destroy(), cancelAnimationFrame(D), clearTimeout(O));
    }
  );
}
function Qt() {
  let [e, t] = useState(null);
  return jsxs(Fragment, {
    children: [
      jsx($t, { show: t }),
      e && jsx(Xt, { session: e }),
    ],
  });
}
var $t = memo(function ({ show: e }) {
  let t = useRef(null);
  return (
    useEffect(() => Zt(t.current, e), [e]),
    jsxs(`main`, {
      ref: t,
      "aria-label": `漫游画廊`,
      "aria-describedby": `help`,
      tabIndex: -1,
      children: [
        jsx(`p`, {
          className: `sr-only`,
          id: `help`,
          children: `滚动鼠标、拖动或按左右方向键参观。点击空画框，再按上传画作。系统会自动提取纸上的画。点击画作进入创作室。按 Escape 返回。`,
        }),
        jsx(`canvas`, { id: `room`, "aria-hidden": `true` }),
        [0, 1].map((e) =>
          jsx(
            `div`,
            {
              className: e ? `inner rail` : `outer rail`,
              children: ut.map(
                (t, n) =>
                  +(n >= 10) === e &&
                  jsxs(
                    `div`,
                    {
                      className: `piece`,
                      "data-slot": n,
                      hidden: !0,
                      children: [
                        jsx(`div`, {
                          className: `shade`,
                          "aria-hidden": `true`,
                        }),
                        jsx(`div`, {
                          className: `edge`,
                          "aria-hidden": `true`,
                        }),
                        jsx(`button`, {
                          type: `button`,
                          className: `front`,
                          "aria-label": t == null ? `空画框，点击走近` : dt[t],
                          "data-blank": t == null ? `yes` : `no`,
                          children: jsxs(`span`, {
                            className: `paper`,
                            children: [
                              jsx(`img`, {
                                draggable: `false`,
                                alt: ``,
                                src:
                                  t == null
                                    ? void 0
                                    : drawingURL(t),
                              }),
                              jsx(`span`, {
                                "aria-hidden": `true`,
                                className: `plus`,
                              }),
                            ],
                          }),
                        }),
                      ],
                    },
                    n,
                  ),
              ),
            },
            e,
          ),
        ),
        jsx(`div`, { className: `grain`, "aria-hidden": `true` }),
        jsx(`div`, {
          id: `lightbox`,
          hidden: !0,
          children: jsx(`button`, {
            type: `button`,
            "aria-label": `返回画框`,
            children: jsx(`img`, {
              alt: `画作大图`,
              draggable: `false`,
            }),
          }),
        }),
        jsx(`input`, {
          id: `files`,
          type: `file`,
          multiple: !0,
          accept: `image/*`,
          hidden: !0,
          "aria-label": `上传画作`,
        }),
        jsxs(`button`, {
          type: `button`,
          id: `addArt`,
          hidden: !0,
          children: [
            jsxs(`svg`, {
              viewBox: `0 0 24 24`,
              "aria-hidden": `true`,
              children: [
                jsx(`path`, {
                  d: `M4 14l4.9-5 6.3 6.3M20 11V5.5A1.5 1.5 0 0 0 18.5 4h-13A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H12M18.5 15v7M15 18.5h7`,
                }),
                jsx(`circle`, { cx: `14.8`, cy: `8.8`, r: `1.5` }),
              ],
            }),
            jsx(`span`, { children: `上传画作` }),
          ],
        }),
        jsxs(`div`, {
          id: `actions`,
          hidden: !0,
          role: `group`,
          "aria-label": `作品操作`,
          children: [
            jsx(`button`, {
              type: `button`,
              id: `replace`,
              "aria-label": `更换画作`,
              title: `更换画作`,
              children: jsxs(`svg`, {
                viewBox: `0 0 24 24`,
                children: [
                  jsx(`path`, {
                    d: `M3 13V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v6M3 14l4.1-4.1a1.5 1.5 0 0 1 2.1 0l4.8 4.8M3 13v5a2 2 0 0 0 2 2h6M15 18h7m-3.5-3.5v7`,
                  }),
                  jsx(`circle`, { cx: `14.7`, cy: `8`, r: `1.6` }),
                ],
              }),
            }),
            jsx(`button`, {
              type: `button`,
              id: `clear`,
              "aria-label": `取下画作`,
              title: `取下画作`,
              children: jsx(`svg`, {
                viewBox: `0 0 24 24`,
                children: jsx(`path`, {
                  d: `M7 7.5l.65 11.6c.07 1 .6 1.4 1.6 1.4h5.5c1 0 1.53-.4 1.6-1.4L17 7.5M4 6.2h16M9.4 6V4c0-.7.3-1 1-1h3.2c.7 0 1 .3 1 1v2M10.5 10.5v6m3-6v6`,
                }),
              }),
            }),
            jsx(`span`, { className: `divider` }),
            jsx(`button`, {
              type: `button`,
              id: `back`,
              "aria-label": `回到画廊`,
              title: `回到画廊`,
              children: jsx(`svg`, {
                viewBox: `0 0 24 24`,
                children: jsx(`path`, {
                  d: `M5.5 5.5l13 13m0-13-13 13`,
                }),
              }),
            }),
          ],
        }),
        jsxs(`div`, {
          id: `confirm`,
          role: `alertdialog`,
          "aria-label": `确认取下这幅画`,
          hidden: !0,
          children: [
            jsx(`span`, { children: `取下这幅画？` }),
            jsx(`button`, {
              type: `button`,
              id: `yes`,
              children: `取下`,
            }),
            jsx(`button`, {
              type: `button`,
              id: `no`,
              children: `取消`,
            }),
          ],
        }),
        jsx(`div`, {
          id: `message`,
          role: `status`,
          "aria-live": `polite`,
          hidden: !0,
        }),
      ],
    })
  );
});
export { Qt as default };
