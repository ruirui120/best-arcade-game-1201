'use strict';

// Print a banded ice giant into an offscreen plate once, including its stippled night side.
function engravePlanet(diameter) {
  const plate = Ink.canvas(diameter, diameter), g = plate.getContext('2d');
  const img = g.createImageData(diameter, diameter), data = img.data;
  const palette = [[17,35,49],[21,48,59],[27,66,73],[38,86,85],[58,111,101],[91,137,115],[133,163,133],[171,184,144]];
  const r = diameter / 2 - 1;
  for (let py = 0; py < diameter; py++) {
    for (let px = 0; px < diameter; px++) {
      const x = (px + 0.5 - diameter / 2) / r, y = (py + 0.5 - diameter / 2) / r;
      const depth = 1 - x*x - y*y;
      if (depth < 0) continue;
      const z = Math.sqrt(depth), u = Math.atan2(x, z);
      const lat = y * 0.97 + x * 0.19 + 0.07 * Math.sin(3.2*u + y*4.7);
      const curl = 0.022 * Math.sin(7*u + 11*y) + 0.012 * Math.sin(15*u - y*9);
      const belt = lat + curl;
      const bands = 0.058 * Math.sin(belt * 56) + 0.039 * Math.sin(belt*116) + 0.031 * Math.sin(belt*24 + 1.3);
      const light = clamp(0.24 - 0.39*x - 0.56*y + 0.22*z + bands, 0, 1);
      const tint = Math.min(6.99, light * 7);
      const level = Math.floor(tint), fraction = tint - level;
      const dither = ((px & 3) * 3 + (py & 3) * 5) % 16 / 16;
      const rgb = palette[level + (fraction > dither + 0.12 ? 1 : 0)];
      const edge = Math.max(0, 1-z*9) * (0.6 - 0.36*x - 0.42*y);
      const grain = ((px * 71 ^ py * 337 ^ px * py) & 7) - 3;
      const idx = (py*diameter + px)*4;
      for (let k = 0; k < 3; k++) data[idx+k] = rgb[k] + grain + edge * (k === 0 ? 75 : 79);
      data[idx+3] = Math.min(255, depth * r * 142);
    }
  }
  g.putImageData(img, 0, 0);
  return plate;
}

function planetRings(g, x, y, r, near) {
  g.save(); g.translate(x,y); g.rotate(-0.285);
  const start = near ? 0 : Math.PI, end = near ? Math.PI : TAU;
  const rings = [[1.33,1,'#516b69'],[1.38,1.5,'#536f71'],[1.43,3,'#71867c'],
    [1.47,6,'#778981'],[1.50,2,'#b8b08b'],[1.54,1,'#8c9685'],[1.60,2,'#47636b'],[1.67,1,'#638182']];
  for (const [scale, width, color] of rings) {
    g.beginPath(); g.ellipse(0,0,r*scale,r*scale*0.22,0,start,end);
    g.strokeStyle = color; g.lineWidth = width * r / 196; g.stroke();
  }
  g.restore();
}

function deepSpacePlate(moon, variant) {
  const board = Ink.canvas(1280,720), g = board.getContext('2d');
  const show = variant !== 'field';
  const space = g.createLinearGradient(0,110,1180,650);
  space.addColorStop(0,'#091620'); space.addColorStop(0.47,'#102430'); space.addColorStop(1,'#172d38');
  g.fillStyle = space; g.fillRect(0,0,1280,720);
  const rng = new OrbitRandom(variant === 'field' ? 941 : 592);
  // A powdered diagonal star cloud. Clusters leave pockets of clear sky between them.
  for (let i = 0; i < 1250; i++) {
    const x = rng.between(0,1300);
    const spread = (rng.next()+rng.next()+rng.next()-1.5) * 125;
    const y = 590 - x*0.36 + 48*Math.sin(x/190) + spread;
    const b = rng.next();
    Ink.box(g,x,y,b>0.95?2:1,b>0.95?2:1,b>0.9?'#38606b':'#203946');
  }
  for (let i = 0; i < 485; i++) {
    const x = rng.between(0,1280), y = rng.between(35,690), b = rng.next();
    if (b > 0.985) {
      Ink.spark(g,x,y,rng.between(2.5,4.8),'#91b2ad');
    } else {
      const size = b > 0.89 ? 1.8 : 1;
      Ink.box(g,x,y,size,size,b>0.89?'#94b6b6':b>0.52?'#58767e':'#304d5b');
    }
  }
  const x = show ? 1080 : 1102, y = show ? 244 : 259, r = show ? 190 : 166;
  const haze = g.createRadialGradient(x-0.35*r,y-0.3*r,r*0.5,x,y,r*1.77);
  haze.addColorStop(0,'rgba(107,151,117,.17)'); haze.addColorStop(1,'rgba(43,81,82,0)');
  g.fillStyle = haze; g.fillRect(x-r*2,y-r*2,4*r,4*r);
  g.save();
  g.globalAlpha = show ? 0.94 : 0.42;
  planetRings(g,x,y,r,false);
  g.drawImage(moon,x-r,y-r,r*2,r*2);
  planetRings(g,x,y,r,true);
  g.restore();
  if (show) {
    const veil = g.createLinearGradient(0,0,800,0);
    veil.addColorStop(0,'rgba(9,22,31,.64)'); veil.addColorStop(0.65,'rgba(9,22,31,.42)'); veil.addColorStop(1,'rgba(9,22,31,0)');
    g.fillStyle = veil; g.fillRect(0,0,800,720);
  }
  // The planet's small companion casts its own crescent.
  const mx = show ? 757 : 293, my = show ? 148 : 226, radius = show ? 12 : 9;
  Ink.dot(g,mx,my,radius,show?'#94aaa2':'#45616b');
  Ink.dot(g,mx+3,my+1,radius-0.8,show?'#243e49':'#233a48');
  return board;
}

class OrbitSky {
  constructor() {
    const moon = engravePlanet(392);
    this.cover = deepSpacePlate(moon,'cover');
    this.field = deepSpacePlate(moon,'field');
  }
  draw(g, inFlight, time) {
    g.drawImage(inFlight ? this.field : this.cover,0,0);
    const stars = [[666,192,3],[1180,478,4],[180,446,2.5],[811,549,3.2],[459,120,2]];
    for (const [x,y,scale] of stars) {
      g.globalAlpha = 0.25 + (0.5 + 0.5*Math.sin(time*1.3+x))*0.45;
      Ink.spark(g,x,y,scale,'#c2d6cb');
    }
    g.globalAlpha = 1;
  }
}
