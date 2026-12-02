'use strict';

// Cut-metal display alphabet for the field manual and flight recorder. Each counter is a real cutout.
const Lettering = (() => {
  const cuts = {
    A:[11,'M0 14 3.6 0H8l3 14H7.55l-.52-3H4l-.66 3ZM4.66 8h1.91L5.75 3.67Z'],
    C:[10,'M2.5 0H10v3.4H4L3.5 4v6.1l.6.6H10V14H2.5L0 11.6V2.5Z'],
    D:[10,'M0 0h6.7L10 3.4v7.1L6.7 14H0ZM3.5 3.35v7.3h2.1l.9-1V4.4l-1-1.05Z'],
    E:[9,'M0 0h9v3.3H3.5v2.1H8v3.05H3.5v2.2H9V14H0Z'],
    G:[10.5,'M2.5 0h7.8v3.3H4.25l-.75.8v5.65l.75.9h2.9v-2H5.6V5.8h4.8v5.75L8 14H2.5L0 11.45v-9Z'],
    H:[10.5,'M0 0h3.6v5.25h3.2V0h3.7v14H6.8V8.6H3.6V14H0Z'],
    I:[3.7,'M0 0h3.7v14H0Z'],
    L:[9,'M0 0h3.7v10.6H9V14H0Z'],
    M:[13,'M0 0h3.6l2.96 5.8L9.45 0H13v14H9.5V6.65L7.4 11H5.65L3.5 6.65V14H0Z'],
    N:[10.8,'M0 0h3.4l4 7.35V0h3.4v14H7.5L3.4 6.8V14H0Z'],
    O:[10.8,'M2.55 0h5.7l2.55 2.55v8.9L8.25 14h-5.7L0 11.45v-8.9ZM4.35 3.35l-.8.85v5.6l.8.85H6.5l.77-.85V4.2l-.77-.85Z'],
    P:[10,'M0 0h7.3L10 2.6v4.6L7.5 9.5H3.6V14H0ZM3.6 3.25v3.1h2l.9-.8V4.1l-.8-.85Z'],
    R:[10.7,'M0 0h7.4l2.7 2.5v4.3L7.9 8.9l2.8 5.1H6.65L4.4 9.55h-.9V14H0ZM3.5 3.2v3.1h2.2l.85-.85V3.9l-.8-.7Z'],
    S:[10,'M2.45 0H10v3.25H4.12l-.55.55v1.1l.5.55H7.7L10 7.75v3.8L7.55 14H0v-3.25h5.9l.52-.57V9l-.5-.52H2.32L0 6.23V2.4Z'],
    T:[10,'M0 0h10v3.4H6.8V14H3.2V3.4H0Z'],
    U:[10.5,'M0 0h3.55v9.8l.7.8h2l.7-.8V0h3.55v11.5L8 14H2.5L0 11.5Z'],
    V:[10.8,'M0 0h3.8l1.65 9.05L7.25 0h3.55L7.4 14H3.35Z']
  };
  const alphabet=Object.fromEntries(Object.entries(cuts).map(([key,[width,shape]])=>[key,{width,path:new Path2D(shape)}]));
  function draw(g, word, x, y, height, color, slant = .095) {
    const u=height/14;
    g.save(); g.translate(x + height*slant,y); g.transform(u,0,-u*slant,u,0,0);
    g.fillStyle=color;
    for (const ch of word) {
      const glyph=alphabet[ch];
      if (glyph) g.fill(glyph.path,'evenodd');
      g.translate((glyph?glyph.width:3.5)+1.48,0);
    }
    g.restore();
  }
  return {draw};
})();
