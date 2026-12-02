'use strict';

// All outlines are drawn on the same logical page, from avionics labels to hull plates.
const Ink = {
  poly(g, pts, fill, stroke, width = 2) {
    g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  },
  line(g, pts, color, width = 1) {
    g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.strokeStyle = color; g.lineWidth = width; g.stroke();
  },
  box(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); },
  arc(g, x, y, r, a, b, color, width = 1) {
    g.beginPath(); g.arc(x, y, r, a, b); g.strokeStyle = color; g.lineWidth = width; g.stroke();
  },
  dot(g, x, y, r, color) {
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = color; g.fill();
  },
  text(g, value, x, y, size, color, opt = {}) {
    g.font = (opt.weight || 600) + ' ' + size + 'px ' +
      (opt.mono ? '"Courier Prime","Liberation Mono","Courier New",monospace' : 'Inter,Arial,sans-serif');
    g.textBaseline = 'alphabetic'; g.textAlign = opt.align || 'left'; g.fillStyle = color;
    g.letterSpacing = (opt.track || 0) + 'px';
    g.fillText(value, x, y);
    g.letterSpacing = '0px';
  },
  mono(g, value, x, y, size, color, align = 'left', track = 1) {
    Ink.text(g, value, x, y, size, color, { mono: true, weight: 700, align, track });
  },
  cross(g, x, y, size, color) {
    Ink.line(g, [x-size,y,x+size,y], color);
    Ink.line(g, [x,y-size,x,y+size], color);
  },
  spark(g, x, y, r, color) {
    Ink.poly(g, [x,y-r*1.3,x+r*0.2,y-r*0.2,x+r,y,x+r*0.2,y+r*0.2,x,y+r*1.3,x-r*0.2,y+r*0.2,x-r,y,x-r*0.2,y-r*0.2], color);
  },
  plate(g, x, y, w, h, cut, fill, stroke, width = 1) {
    Ink.poly(g, [x+cut,y,x+w,y,x+w,y+h-cut,x+w-cut,y+h,x,y+h,x,y+cut], fill, stroke, width);
  },
  canvas(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
};
