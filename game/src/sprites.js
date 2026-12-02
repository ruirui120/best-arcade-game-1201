'use strict';

function plume(g, x, y, size, time, burn) {
  g.save(); g.translate(x,y); g.scale(size,size);
  const l = (28 + burn*63) * (1 + 0.09*Math.sin(time*34+y));
  Ink.poly(g,[0,-9,-l*.26,-10,-l*.47,-6,-l*.79,-6,-l*.7,-3,-l,1,-l*.55,4,-l*.68,7,-l*.29,7,0,10],'#397b86');
  Ink.poly(g,[0,-7,-l*.29,-7,-l*.44,-3,-l*.76,0,-l*.43,2,-l*.51,4,-l*.23,5,0,7],Paint.teal);
  Ink.poly(g,[0,-5,-l*.27,-4,-l*.50,0,-l*.23,2,0,5],Paint.white);
  g.restore();
}

function engineBell(g, x, y, size) {
  g.save(); g.translate(x,y); g.scale(size,size);
  const face = (v,c,w=2) => Ink.poly(g,v,c,Paint.ink,w);
  face([-15,-11,4,-13,15,-8,15,10,3,15,-16,11],'#495e68');
  face([-14,-11,-7,-14,-6,11,-15,12],'#a8bbba');
  face([-19,-10,-13,-12,-13,12,-19,10],'#243c48');
  Ink.line(g,[-20,-8,-20,8],Paint.teal,2.6);
  for (const k of [-4,2,8]) Ink.line(g,[k,-8,k+1,9],'#24313b',2.2);
  g.restore();
}

// Three-quarter hangar view. The two tow jaws, numbered cab and striped pontoons recur on the flight sprite.
function hangarTug(g, x, y, scale, angle, time, wreck = false) {
  g.save(); g.translate(x,y); g.rotate(angle); g.scale(scale,scale); g.lineJoin = 'round';
  const dark = '#14232d', ivory = '#e7e5cc', steel = '#76929a', shade = '#536873', orange = '#ee9254';
  const part = (v,c,w=2) => Ink.poly(g,v,c,dark,w);
  const seam = (v,c=dark,w=1.3) => Ink.line(g,v,c,w);
  if (!wreck) { plume(g,-117,-32,0.89,time,1); plume(g,-119,39,1.17,time+1,1); }
  // Far drive, canted radiator fin and exposed hoses between the drives.
  part([-108,-38,-86,-43,-96,-61,-91,-66,-65,-65,-39,-38,-25,-31,-37,-23,-103,-24],shade,2.6);
  part([-94,-61,-92,-66,-66,-65,-46,-44,-59,-43,-72,-55],orange);
  seam([-86,-61,-73,-60,-62,-50],'#f6c28a',1.5);
  engineBell(g,-110,-27,0.83);
  part([-97,-44,-82,-52,-42,-52,-20,-41,-26,-23,-91,-22],ivory);
  part([-91,-22,-26,-23,-20,-41,-14,-32,-24,-17,-85,-15,-96,-20],shade);
  part([-75,-51,-61,-51,-50,-44,-66,-44],orange,1);
  for (let i = 0; i < 4; i++) seam([-90+i*5,-39,-86+i*5,-30],'#536471',2.2);
  part([-83,-20,-21,-20,-2,4,-19,29,-86,25,-101,9],dark);
  for (let i=0;i<3;i++) {
    g.beginPath(); g.moveTo(-90,-12+i*9); g.bezierCurveTo(-64,-17+i*7,-75,24+i*6,-42,19+i*7);
    g.strokeStyle = i===1?orange:steel; g.lineWidth=3.6; g.stroke();
  }
  // A small independent antenna, with a painted locator tip.
  seam([8,-42,14,-68,21,-79],dark,3.8);
  seam([9,-43,15,-69,21,-78],'#b8c4b7',1.1);
  Ink.dot(g,21,-78,2.4,wreck?Paint.coral:Paint.lime);
  // Far half of the magnetic grapple, visible above the cab.
  part([66,-27,93,-42,128,-43,141,-38,140,-31,110,-30,95,-16,69,-8],shade,2.5);
  part([97,-39,129,-40,138,-37,135,-33,105,-32],orange,1);
  // Central chassis: pale upper deck, darker keel and the painted cabin side.
  part([-55,-25,-28,-37,40,-38,77,-24,108,-6,110,12,83,32,16,44,-40,34,-64,13],'#435762',3.1);
  part([-54,-26,-25,-41,34,-44,73,-32,104,-12,86,6,10,16,-44,1],ivory,2.5);
  part([-44,1,10,16,86,6,104,-12,103,9,80,27,17,39,-41,27],steel,2);
  part([15,15,83,4,104,-12,103,4,80,21,16,32],'#c5cfbd',1.4);
  part([43,12,60,9,57,25,40,28],orange,1);
  seam([70,6,68,17,75,18,91,6],'#556c73',1.4);
  part([-9,-35,11,-39,28,-35,29,-26,4,-21,-14,-26],'#82969a',1.7);
  seam([-11,-28,4,-24,23,-29],'#c6d1bd',1);
  // Raised pilot glass: a broad, raked mint windshield with two dark corner posts.
  part([17,-37,27,-54,46,-59,69,-55,90,-38,93,-28,72,-18,39,-23],'#283e48',2.7);
  part([29,-51,46,-56,61,-53,43,-40,23,-35],'#a2d9c4',1.5);
  part([47,-39,64,-52,72,-48,86,-36,70,-29,49,-30],'#58a5a3',1.5);
  part([52,-36,64,-45,73,-46,80,-40,67,-34],'#8ed3bb',0.8);
  part([32,-30,45,-34,69,-25,90,-34,90,-29,72,-21,48,-23],'#69858b',1);
  seam([29,-51,46,-56,60,-54],Paint.white,1.4);
  seam([48,-40,63,-52],'#d5e7cd',1.1);
  if (wreck) { seam([60,-51,57,-42,63,-41,59,-33],Paint.coral,2.4); }
  // A high, bolted dorsal service hatch.
  part([-50,-31,-34,-48,-6,-53,9,-47,8,-36,-18,-23,-43,-21],'#c9d1bf');
  part([-47,-32,-31,-45,-7,-49,4,-46,-20,-36],'#e8e6ce',1);
  part([-40,-32,-19,-33,5,-43,5,-36,-20,-25,-42,-24],shade,1);
  for (let i=0;i<4;i++) seam([-32+i*6,-39-i*1.3,-27+i*6,-36-i*1.3],'#4c626c',2);
  // Forward bumper and the nearer, open tow jaw.
  part([90,-16,107,-20,119,-12,122,-2,108,8,97,6],dark);
  part([94,-16,108,-18,115,-13,109,-8,98,-6],ivory,1.5);
  part([85,15,105,7,126,10,141,4,146,8,141,18,126,25,108,22,95,30,81,27],shade,2.2);
  part([94,16,106,10,125,13,140,7,144,9,139,15,124,20,106,17,96,24,88,24],orange,1.2);
  seam([132,13,134,16,139,14],'#ffe3af',1.4);
  // Near pontoon has its own dark underside, orange identification stripe and replaceable shoe.
  part([-107,25,-86,13,-52,11,-20,20,4,32,-4,53,-26,61,-87,56,-110,45],dark,2.8);
  engineBell(g,-108,39,1.05);
  part([-96,22,-85,12,-56,10,-27,17,-8,27,-24,39,-74,38],ivory,2.2);
  part([-95,23,-74,37,-24,39,-8,27,-10,43,-27,55,-76,52,-98,40],'#9aaead',2);
  part([-24,40,-10,29,-11,40,-26,52,-35,52],'#667e83',1);
  part([-71,12,-58,11,-31,18,-47,22],orange,1.2);
  part([-78,16,-72,14,-49,23,-55,27],'#f2ae6f',1);
  for (let i=0;i<5;i++) seam([-89+i*3.5,23+i*1.7,-89+i*3.5,32+i*1.6],'#344c58',1.8);
  part([-79,45,-62,47,-56,54,-76,52],'#435863',1.1);
  part([-30,55,-13,48,-1,48,-5,55,-26,63,-43,62,-44,58],'#233944',1.6);
  // Recovery number stencilled into the side panel.
  g.save(); g.transform(1,-0.14,0,1,0,0);
  Ink.text(g,'07',18,31,16,dark,{weight:900}); g.restore();
  seam([-39,3,-19,10,-15,21,-31,25],shade,1.1);
  for (const [a,b] of [[-92,20],[-57,15],[-26,21],[-29,46],[-69,42],[11,16],[75,14],[89,-9],[-18,-32],[-3,-42],[102,14]]) {
    Ink.dot(g,a,b,1.45,dark); Ink.dot(g,a-.27,b-.35,.55,'#e8e5cf');
  }
  Ink.line(g,[77,-16,85,-19],wreck?Paint.coral:Paint.lime,2.7);
  g.restore();
}

function flightTug(g, tug, time) {
  g.save(); g.translate(tug.x,tug.y); g.rotate(tug.angle); g.lineJoin='round';
  const p = (pts,fill,w=1.5) => Ink.poly(g,pts,fill,Paint.ink,w);
  const burn = 0.12+tug.burn*0.88;
  plume(g,-16,-9,0.33,time,burn);
  plume(g,-16,9,0.33,time+.3,burn);
  for (const side of [-1,1]) {
    g.save(); g.scale(1,side);
    p([-6,5,-13,9,-18,8,-18,13,-12,16,5,15,11,10,8,6],'#82989c');
    p([-14,8,-9,6,5,8,8,11,4,13,-10,13],Paint.ivory,1.2);
    Ink.poly(g,[-8,6,-4,7,-3,13,-7,13],Paint.orange);
    p([7,5,14,6,23,11,25,9,22,6,13,2],Paint.ivory,1.1);
    Ink.line(g,[22,10,25,9],Paint.orange,2.4);
    g.restore();
  }
  p([-14,-5,-6,-10,8,-8,17,-4,18,4,7,8,-8,8,-15,4],Paint.ivory);
  p([2,-6,9,-5,15,-2,15,2,8,4,2,4],'#276577',1.3);
  Ink.line(g,[5,-5,10,-4,14,-2],Paint.teal,1.7);
  Ink.box(g,-10,-4,4,8,Paint.orange);
  Ink.line(g,[-14,-3,-14,3],Paint.teal,2.2);
  g.restore();
  if (tug.shield > 0) {
    const a = time*3.1, col = Math.sin(time*17)>0?Paint.mist:'#648e98';
    for (let i=0;i<3;i++) Ink.arc(g,tug.x,tug.y,30,a+i*TAU/3,a+i*TAU/3+1.25,col,1.6);
  }
}

function cargoPod(g, x, y, size, gold, angle = 0, halo = false) {
  g.save(); g.translate(x,y); g.rotate(angle); g.scale(size,size); g.lineJoin='round';
  const bright = gold ? Paint.gold : Paint.teal, top = gold ? '#fff0b8' : '#c6eee0';
  const mid = gold ? '#c18242' : '#549b97', shadow = gold ? '#6d543f' : '#385c68';
  if (halo) {
    const v = g.createRadialGradient(0,0,4,0,0,30);
    v.addColorStop(0,gold?'#d9a14c47':'#6be9d028'); v.addColorStop(1,'transparent');
    g.fillStyle=v; g.fillRect(-30,-30,60,60);
  }
  const p = (verts,color,w=1.4) => Ink.poly(g,verts,color,Paint.ink,w);
  p([-12,-7,1,-12,13,-6,14,7,2,13,-12,7],shadow,2);
  p([-12,-7,0,-13,13,-7,1,-1],top,1.3);
  p([-11,-6,1,0,1,12,-11,6],mid,1.3);
  p([1,0,13,-6,13,6,1,12],shadow,1.3);
  p([-5,-10,-1,-12,10,-7,6,-5],darkPodBand(gold),0.8);
  Ink.line(g,[-7,-3,-7,4,-2,7],bright,2.2);
  Ink.line(g,[5,1,9,-1,9,4,5,6],bright,2.7);
  Ink.line(g,[-10,7,1,13,13,7],bright,1);
  if (gold) Ink.spark(g,0,-4,3,Paint.white);
  g.restore();
}

function darkPodBand(gold) { return gold ? '#8d673e' : '#598181'; }

function cutAsteroid(style) {
  const rng = new OrbitRandom(4122+style*719);
  const points = [], inner = [];
  const n = 10 + (style % 3);
  for (let i=0;i<n;i++) {
    const a = i/n*TAU + rng.between(-0.09,0.09);
    const r = rng.between(.81,1.07), x = Math.cos(a)*r, y=Math.sin(a)*r;
    points.push([x,y]); inner.push([x*rng.between(.44,.62)-.10,y*rng.between(.48,.66)-.14]);
  }
  const img=Ink.canvas(136,136), g=img.getContext('2d');
  g.translate(68,68); g.scale(54,54); g.lineJoin='round';
  const tones=['#343f50','#485063','#696775','#8a7c7d','#a99487'];
  Ink.poly(g,points.flat(),'#425063',Paint.ink,0.12);
  for (let j=0;j<n;j++) {
    const k=(j+1)%n, q=points[j], e=points[k];
    const lit = clamp(Math.floor(2.15 - 1.5*q[1] - 1.05*q[0]+rng.between(-.65,.65)),0,4);
    Ink.poly(g,[...q,...e,...inner[k],...inner[j]],tones[lit],'#37454e',.021);
    if (lit>=3) Ink.line(g,[...q,...e],'#c6ae9a',.035);
  }
  Ink.poly(g,inner.flat(),'#817b82','#495464',.026);
  for (let j=0;j<12;j++) {
    const x=rng.between(-.46,.35), y=rng.between(-.51,.30), s=rng.between(.015,.065);
    Ink.poly(g,[x,y,x+s,y-s*.34,x+s*1.4,y+s*.4,x+s*.2,y+s*.55],j%3?'#5f626d':'#b3a19a');
  }
  // The exposed hot ore seam gives danger a distinct silhouette and colour at flight size.
  const seam=[-.81,.02,-.46,.09,-.26,-.12,-.02,-.04,.13,-.19,.38,-.16,.67,-.4];
  Ink.line(g,seam,'#493f49',.115); Ink.line(g,seam,'#d67a65',.054);
  Ink.line(g,[-.46,.09,-.26,-.12,-.02,-.04],Paint.orange,.032);
  Ink.line(g,[-.26,-.12,-.34,-.35,-.27,-.46],'#e1997b',.036);
  return img;
}

class BeltSprites {
  constructor() { this.rocks = Array.from({length:7},(_,i)=>cutAsteroid(i)); }
  asteroid(g,x,y,radius,angle,style) {
    g.save(); g.translate(x,y); g.rotate(angle);
    const e=radius*136/108; g.drawImage(this.rocks[style],-e,-e,e*2,e*2); g.restore();
  }
}

function mooringRing(g, run) {
  const x=Sector.dockX,y=Sector.dockY,t=run.t;
  g.save(); g.translate(x,y); g.lineJoin='round';
  const live=run.tow.length>0, c=live?Paint.lime:'#95bbb2';
  const halo=g.createRadialGradient(0,0,5,0,0,83);
  halo.addColorStop(0,live?'#bedb6c21':'#80baab16'); halo.addColorStop(.63,'#9bce9825'); halo.addColorStop(1,'transparent');
  g.fillStyle=halo; g.fillRect(-85,-85,170,170);
  for (const sign of [-1,1]) {
    g.save(); g.scale(sign,1);
    Ink.poly(g,[35,-36,48,-43,74,-39,84,-28,82,-21,63,-21,50,-26,43,-18],'#4d6770',Paint.ink,2.4);
    Ink.poly(g,[49,-42,73,-37,79,-31,63,-32,53,-33],'#b2c0b4',Paint.ink,1.4);
    Ink.line(g,[69,-34,77,-32],Paint.orange,3);
    Ink.poly(g,[45,22,55,22,65,27,64,33,48,36,37,30],'#68838a',Paint.ink,2);
    g.restore();
  }
  Ink.arc(g,0,0,43,0,TAU,Paint.ink,13);
  for (let j=0;j<10;j++) {
    const a=j*TAU/10+0.035;
    Ink.arc(g,0,0,44,a,a+0.52,j%3===0?'#e1dfc1':'#6a8282',6);
    Ink.arc(g,0,0,39,a,a+0.52,c,2.6);
  }
  g.setLineDash([2,7]); Ink.arc(g,0,0,53,t*.17,TAU+t*.17,'#78968a',1); g.setLineDash([]);
  const blink=0.3+0.26*(1+Math.sin(t*4));
  g.globalAlpha=blink;
  for (const dy of [-8,1]) Ink.line(g,[-10,dy+3,0,dy-3,10,dy+3],c,2.7);
  g.globalAlpha=1;
  Ink.plate(g,-51,49,102,19,4,Paint.deep,'#53766e');
  Ink.mono(g,'BANK DOCK',0,62,10.5,c,'center',.9);
  g.restore();
}
