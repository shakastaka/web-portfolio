"use strict";

const diagramMetres = new Intl.NumberFormat("sl-SI", { maximumFractionDigits: 2 });

// Draw a schematic envelope from model coordinates, without structural calculations.
function makeKovinaDrawing(model, mode, id) {
  const { width, depth, height, kind, color, variant, posts, extra, surface } = model;
  const technical = mode === "technical";
  const scale = Math.min(312 / (width + depth * .58), 151 / (height + depth * .38 + width * .16));
  const w = width * scale;
  const d = depth * scale;
  const h = height * scale;
  const project = ([x, y, z]) => [Math.round(240 - w / 2 + d * .29 + x - y * .58), Math.round(193 - w * .16 + x * .16 - y * .38 - z)];
  const pointList = (points) => points.map((point) => project(point).join(",")).join(" ");
  const metal = technical ? "#34362e" : color;
  const edge = technical ? "#34362e" : "#404038";
  const parts = [];

  function member(start, end, size = 3.5, stroke = metal, dash = "") {
    parts.push(`<polyline points="${pointList([start, end])}" fill="none" stroke="${stroke}" stroke-width="${size}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`);
  }
  function face(points, fill, opacity = 1, stroke = edge) {
    parts.push(`<polygon points="${pointList(points)}" fill="${fill}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="1"/>`);
  }
  function post(x, y, to = h) {
    member([x, y, 0], [x, y, to], 5.5, edge);
    member([x, y, 0], [x, y, to], 3.2);
  }
  function frame(z, dx = d) {
    const corners = [[0, 0, z], [w, 0, z], [w, dx, z], [0, dx, z]];
    corners.forEach((point, index) => member(point, corners[(index + 1) % 4], 4));
  }

  face([[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0]], "#a6aa98", .15, "#9d9c8d");
  if (kind === "canopy" || kind === "frame") {
    const wall = kind === "canopy" && variant === "Pritrditev na objekt";
    if (wall) {
      face([[0, d, 0], [w, d, 0], [w, d, h], [0, d, h]], "#b4b1a2", .46, "#969583");
    } else {
      post(0, d);
      post(w, d);
      if (posts === 6) post(w / 2, d);
    }
    post(0, 0);
    post(w, 0);
    if (posts === 6) post(w / 2, 0);
    frame(h);
    if (kind === "canopy" || variant === "Podest") {
      face([[0, 0, h], [w, 0, h], [w, d, h], [0, d, h]], metal, technical ? .09 : .35);
      for (let i = 1; i < 6; i++) member([w * i / 6, 0, h], [w * i / 6, d, h], 1, edge);
    }
    if (kind === "frame" && variant === "Stopnišče") {
      const start = [w * .25, 0, 0];
      const end = [w * .25, d, h];
      member(start, end, 3.5);
      member([w * .73, 0, 0], [w * .73, d, h], 3.5);
      for (let i = 1; i <= 8; i++) {
        const ratio = i / 8;
        member([w * .25, d * ratio, h * ratio], [w * .73, d * ratio, h * ratio], 2.8);
      }
    }
    if (extra && kind === "canopy") {
      member([0, 0, h], [w, 0, h], 5, "#a85d33");
      member([w, 0, h], [w, 0, 0], 2, "#a85d33");
    }
    if (extra && kind === "frame") {
      const centre = h * .55;
      member([0, 0, centre], [w, 0, centre], 2.1, "#a85d33");
      [0, w / 2, w].forEach((x) => member([x, 0, centre], [x, 0, h], 2, "#a85d33"));
    }
  } else {
    const z0 = h * .09;
    const z1 = h * .9;
    const front = [[0, 0, z0], [w, 0, z0], [w, 0, z1], [0, 0, z1]];
    face(front, metal, variant === "Perforirana pločevina" ? .45 : .12);
    post(0, 0);
    post(w, 0);
    if (kind === "fence" && posts === 3) post(w / 2, 0);
    if (kind === "gate" && variant === "Krilna vrata") member([w / 2, 0, z0], [w / 2, 0, z1], 3.5);
    const horizontal = variant === "Vodoravne letve" || (kind === "gate" && variant !== "Vrata za osebni prehod");
    const mesh = variant === "Mrežno polnilo";
    const divisions = horizontal ? 7 : 12;
    for (let i = 1; i < divisions; i++) {
      const t = i / divisions;
      const z = z0 + (z1 - z0) * t;
      if (horizontal || mesh) member([0, 0, z], [w, 0, z], mesh ? .8 : 2);
      if (!horizontal) member([w * t, 0, z0], [w * t, 0, z1], mesh ? .8 : 2);
    }
    if (kind === "gate" && variant === "Drsna vrata") member([0, 0, 0], [w, 0, 0], 1.7, "#7f8075", "4 3");
    if (extra && kind === "gate") face([[w * .87, 0, 0], [w, 0, 0], [w, 0, h * .18], [w * .87, 0, h * .18]], "#a85d33", .9);
  }

  function dimension(start, end, ox, oy, value, label) {
    const [x1, y1] = project(start);
    const [x2, y2] = project(end);
    const a = [x1 + ox, y1 + oy];
    const b = [x2 + ox, y2 + oy];
    const tx = Math.min(425, Math.max(62, (a[0] + b[0]) / 2 + (ox > 0 ? 8 : ox < 0 ? -8 : 0)));
    const ty = (a[1] + b[1]) / 2 + (oy ? 13 : 4);
    const anchor = ox > 0 ? "start" : ox < 0 ? "end" : "middle";
    return `<path d="M${x1} ${y1}L${a.join(" ")} M${x2} ${y2}L${b.join(" ")} M${a.join(" ")}L${b.join(" ")}" fill="none" stroke="#925126" stroke-width="1"/><circle cx="${a[0]}" cy="${a[1]}" r="2" fill="#925126"/><circle cx="${b[0]}" cy="${b[1]}" r="2" fill="#925126"/><text x="${tx}" y="${ty}" text-anchor="${anchor}" font-family="Arial,sans-serif" font-size="15" font-weight="700" fill="#733d21" paint-order="stroke" stroke="#f0eee6" stroke-width="3">${label} ${diagramMetres.format(value)} m</text>`;
  }

  const measures = technical ?
    dimension([0, 0, 0], [w, 0, 0], 0, 18, width, "Š") +
    dimension([w, 0, 0], [w, 0, h], 20, 0, height, "V") +
    dimension([0, 0, 0], [0, d, 0], -11, 6, depth, "D") : "";
  const pattern = `grid-${id}`;
  const title = `title-${id}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="245" viewBox="0 0 480 245" role="img" aria-labelledby="${title}"><title id="${title}">${model.type}: ${diagramMetres.format(width)} × ${diagramMetres.format(depth)} × ${diagramMetres.format(height)} m</title><defs><pattern id="${pattern}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#d8d6ca" stroke-width="1"/></pattern></defs><rect width="480" height="245" fill="#f0eee6"/><rect width="480" height="245" fill="url(#${pattern})"/><g data-construction="${kind}" data-surface="${surface}">${parts.join("")}</g><g data-measures="${technical}">${measures}</g></svg>`;
}
