'use strict';

// Lumen's split-chevron tug emblem is also stamped on the dock and flight controls.
function towEmblem(g,x,y,s,color) {
  g.save(); g.translate(x,y); g.scale(s,s);
  Ink.poly(g,[0,18,9,1,16,1,7,18],color);
  Ink.poly(g,[11,18,17,7,22,15,30,15,26,21,14,21],color);
  Ink.spark(g,25,3,3.6,color); g.restore();
}

function keyCap(g,key,x,y,w=25,h=22,light=false) {
  Ink.plate(g,x,y,w,h,3,light?'#c1dd57':'#223641',light?'#879d39':'#59727a',1);
  Ink.mono(g,key,x+w/2,y+h*.71,Math.min(13,h*.62),light?Paint.ink:Paint.ivory,'center',0);
}

function soundBars(g,x,y,on,color) {
  for (let i=0;i<4;i++) {
    const h=on?[5,11,16,8][i]:2;
    Ink.box(g,x+i*4,y-h,2.3,h,color);
  }
}

function stationHeader(g,muted) {
  Ink.box(g,0,0,1280,63,'#0a1721');
  Ink.line(g,[0,62.5,1280,62.5],Paint.line);
  towEmblem(g,48,23,.97,Paint.lime);
  Ink.text(g,'LUMEN',89,40,19,Paint.ivory,{weight:900,track:1.4});
  Ink.text(g,'TOW CO.',174,40,17,Paint.mist,{weight:700,track:1.3});
  soundBars(g,1099,40,!muted,muted?Paint.faint:Paint.lime);
  Ink.mono(g,muted?'SOUND OFF':'SOUND ON',1125,38,12,Paint.mist,'left',.65);
  keyCap(g,'M',1210,22,22,20);
}

function launchPlate(g,x,y,label,key,hover) {
  const w=270,h=58;
  Ink.plate(g,x+3,y+4,w,h,10,'#09121c');
  Ink.plate(g,x,y,w,h,10,hover?Paint.white:Paint.lime);
  Ink.poly(g,[x+22,y+19,x+22,y+39,x+36,y+29],Paint.ink);
  Ink.text(g,label,x+51,y+37,22,Paint.ink,{weight:900,track:.45});
  keyCap(g,key,x+w-(key.length>1?62:43),y+16,key.length>1?48:26,25,true);
}

function tagRule(g,x,y,label,color) {
  Ink.line(g,[x,y-4,x+24,y-4],color,2);
  Ink.mono(g,label,x+35,y,12.5,color,'left',1.7);
}

function cockpitFooter(g) {
  Ink.box(g,0,614,1280,106,'#0c1b25');
  Ink.line(g,[0,614.5,1280,614.5],Paint.line);
  const groups=[357,691,981];
  for (const x of groups) Ink.line(g,[x,636,x,697],'#2a414c');
  const text=(x,heading,detail)=>{
    Ink.mono(g,heading,x,656,12,Paint.mist,'left',1.35);
    Ink.text(g,detail,x,680,18,Paint.ivory,{weight:650});
  };
  for (const [name,dx,dy] of [['W',21,0],['A',0,20],['S',21,20],['D',42,20]]) keyCap(g,name,61+dx,643+dy,18,17);
  text(146,'THRUST','WASD or arrows');
  g.save(); g.translate(391,647);
  g.beginPath(); g.roundRect(0,0,24,35,10); g.strokeStyle=Paint.teal; g.lineWidth=1.65; g.stroke();
  Ink.line(g,[12,1,12,13],Paint.teal,1.5); Ink.line(g,[2,15,22,15],Paint.teal,1); g.restore();
  text(434,'AIM TRACTOR','Point at a pod');
  cargoPod(g,733,663,1.25,true,-.12,true);
  text(772,'GOLD POD','Worth 5× cargo');
  keyCap(g,'P',1026,649,31,30);
  text(1077,'PAUSE','Hold position');
}

function registrationMarks(g) {
  for (const [x,y] of [[35,88],[1244,88],[35,590],[1244,590]]) Ink.cross(g,x,y,4,'#3f5b64');
}

function coverIllustration(g,sprites,time) {
  const lift=Math.sin(time*1.06)*3.7, x=971,y=351+lift,ang=-.235+Math.sin(time*.58)*.008;
  sprites.asteroid(g,825,114+lift*.35,21,time*.09+.5,2);
  sprites.asteroid(g,1226,526-lift*.5,43,time*.05-.3,4);
  sprites.asteroid(g,1187,552,11,time*.13+.4,1);
  // Two lengths of tow cable sag away from the grappling shoe.
  g.save(); g.setLineDash([6,6]); g.strokeStyle='#759e9b'; g.lineWidth=1.25;
  g.beginPath(); g.moveTo(x-70,y+68); g.quadraticCurveTo(856,463+lift,765,496+lift*.4);
  g.quadraticCurveTo(718,529,647,526-lift); g.stroke(); g.restore();
  cargoPod(g,759,497+lift*.4,1.67,false,-.22+Math.sin(time)*.025,true);
  cargoPod(g,648,526-lift,1.02,true,.20,true);
  hangarTug(g,x,y,1.53,ang,time);
  Ink.line(g,[1018,413+lift,1051,468,1131,468],'#8fa9a4',1);
  Ink.dot(g,1018,413+lift,2,Paint.mist);
  Ink.mono(g,'LT–07',1053,488,14,Paint.ivory,'left',1.4);
  Ink.mono(g,'SALVAGE TUG',1053,505,10.5,Paint.mist,'left',.9);
}

function titleScreen(g,art,t,muted,pointer) {
  art.sky.draw(g,false,t); registrationMarks(g);
  coverIllustration(g,art.sprites,t);
  tagRule(g,63,144,'BELT FLIGHT MANUAL',Paint.teal);
  Lettering.draw(g,'STARLIGHT',59,173,76,Paint.ivory);
  Lettering.draw(g,'SALVAGE',58,261,99,Paint.lime);
  Ink.text(g,'Catch drifting pods. Bank them at the ring.',64,413,23,Paint.ivory,{weight:600});
  Ink.text(g,'A longer tow earns a bigger payout.',65,446,21,Paint.mist,{weight:400});
  launchPlate(g,63,492,'LAUNCH TUG','ENTER',pointer.x>=63&&pointer.x<=333&&pointer.y>=492&&pointer.y<=550);
  stationHeader(g,muted); cockpitFooter(g);
}

function flightHud(g,run,muted) {
  Ink.box(g,0,0,1280,76,'#0a1822');
  Ink.line(g,[0,75.5,1280,75.5],'#42616a');
  towEmblem(g,29,24,1.12,Paint.lime);
  Ink.text(g,'LUMEN',76,35,17,Paint.ivory,{weight:900,track:1.1});
  Ink.mono(g,'TOW CO.',77,54,12,Paint.mist,'left',1.05);
  for (const x of [176,454,733,1004]) Ink.line(g,[x,16,x,60],'#304753');
  const label=(s,x)=>Ink.mono(g,s,x,25,12,Paint.mist,'left',1.25);
  label('SCORE',207);
  Ink.mono(g,scoreDigits(run.score),204,62,35,run.pickFlash>0?Paint.lime:Paint.ivory,'left',1.2);
  label('BANKED',485);
  Ink.mono(g,scoreDigits(run.banked),483,57,26,Paint.teal,'left',1);
  label('WAVE',762);
  Ink.mono(g,String(run.wave).padStart(2,'0'),760,59,30,Paint.ivory);
  const progress=(run.t % Sector.waveSeconds)/Sector.waveSeconds;
  for(let i=0;i<12;i++) Ink.box(g,829+i*10,44,7,7,i/12<progress?Paint.lime:'#314853');
  label('HULL',1034);
  for(let i=0;i<3;i++) {
    const x=1037+i*42,y=39,c=i<run.hull?Paint.ivory:'#344953';
    Ink.poly(g,[x,y+15,x+5,y+3,x+15,y,x+25,y+3,x+29,y+15,x+20,y+13,x+15,y+6,x+11,y+13],c);
    Ink.box(g,x+12,y+15,6,3,i<run.hull?Paint.orange:'#344953');
  }
  Ink.mono(g,run.hull+'/3',1171,52,15,Paint.mist);
  Ink.box(g,0,665,1280,55,'#0a1923');
  Ink.line(g,[0,665.5,1280,665.5],Paint.line);
  cargoPod(g,45,692,1.02,false,-.1);
  Ink.mono(g,'TOW',72,685,10.5,Paint.mist,'left',1.3);
  Ink.mono(g,run.tow.length+' POD'+(run.tow.length===1?'':'S'),71,706,17,Paint.ivory);
  Ink.line(g,[182,676,182,709],Paint.line);
  Ink.mono(g,'LOOSE VALUE',207,685,10.5,Paint.mist);
  Ink.mono(g,String(run.loose),207,706,17,Paint.ivory);
  Ink.line(g,[344,676,344,709],Paint.line);
  Ink.mono(g,'DOCK PAYOUT',371,685,10.5,Paint.mist);
  Ink.mono(g,(run.tow.length ? run.loose+' × '+run.tow.length+' = '+run.payout : '0'),370,706,17,run.tow.length?Paint.lime:Paint.faint);
  keyCap(g,'P',984,681,23,22); Ink.mono(g,'PAUSE',1016,697,11.5,Paint.mist);
  soundBars(g,1122,700,!muted,muted?Paint.faint:Paint.lime);
  keyCap(g,'M',1150,681,23,22); Ink.mono(g,muted?'MUTED':'SOUND',1180,697,11.5,Paint.mist);
}

function fieldEffects(g,run) {
  for(const trail of run.dust) {
    g.globalAlpha=clamp(trail.life/trail.max,0,1);
    const size=trail.size*(0.45+.55*g.globalAlpha);
    Ink.line(g,[trail.x,trail.y,trail.x-trail.vx*.027,trail.y-trail.vy*.027],trail.color,Math.max(1,size));
  }
  for(const ring of run.ripples) {
    g.globalAlpha=ring.life/ring.max;
    Ink.arc(g,ring.x,ring.y,Math.max(2,(1-g.globalAlpha)*ring.radius),0,TAU,ring.color,1.7);
  }
  g.globalAlpha=1;
}

function fieldCargo(g,run) {
  for (const pod of run.pods) {
    const a=Math.sin(pod.phase*.78)*.2;
    if(pod.gold) {
      const k=pod.phase*.62;
      for(let i=0;i<4;i++) Ink.arc(g,pod.x,pod.y,22+Math.sin(pod.phase)*1.3,k+i*Math.PI/2,k+i*Math.PI/2+.42,'#cfab68',1.5);
      Ink.mono(g,'×5',pod.x,pod.y-27,12,Paint.gold,'center',0);
    }
    cargoPod(g,pod.x,pod.y,1.11,pod.gold,a,true);
  }
  let last=run.tug;
  for (const crate of run.tow) {
    Ink.line(g,[last.x,last.y,crate.x,crate.y],'#17333e',4);
    Ink.line(g,[last.x,last.y,crate.x,crate.y],crate.gold?Paint.gold:'#71bcae',1.5);
    last=crate;
  }
  for (const crate of run.tow) cargoPod(g,crate.x,crate.y,.73,crate.gold,crate.a*.12);
}

function flightField(g,art,run,pointer) {
  g.save();
  if (run.shake>0) g.translate(Math.sin(run.t*145)*6*run.shake,Math.cos(run.t*119)*5*run.shake);
  art.sky.draw(g,true,run.t);
  for(let i=0;i<18;i++){
    const y=99+i*32;
    Ink.line(g,[0,y,i%4===0?12:5,y],'#35505a');
    Ink.line(g,[1280,y,1280-(i%4===0?12:5),y],'#35505a');
  }
  mooringRing(g,run);
  fieldCargo(g,run);
  for(const rock of run.rocks) art.sprites.asteroid(g,rock.x,rock.y,rock.r,rock.a,rock.style);
  fieldEffects(g,run);
  const tug=run.tug;
  if (run.magnet) {
    const m=run.magnet, a=tug.angle, x=tug.x+18*Math.cos(a),y=tug.y+18*Math.sin(a);
    Ink.poly(g,[x-3*Math.sin(a),y+3*Math.cos(a),m.x-8*Math.sin(a),m.y+8*Math.cos(a),m.x+8*Math.sin(a),m.y-8*Math.cos(a),x+3*Math.sin(a),y-3*Math.cos(a)],'#87edcd31');
    Ink.line(g,[x,y,m.x,m.y],Paint.teal,1.4);
  }
  if(run.hull) flightTug(g,tug,run.t);
  if(run.t<4.1) {
    Ink.mono(g,'TUG 07',tug.x,tug.y+42,11,Paint.ivory,'center',1);
    Ink.line(g,[tug.x-4,tug.y+26,tug.x,tug.y+29,tug.x+4,tug.y+26],Paint.teal,1);
  }
  if (Number.isFinite(pointer.x) && pointer.y>80 && pointer.y<660) {
    const x=pointer.x,y=pointer.y;
    for(let i=0;i<4;i++) Ink.arc(g,x,y,8,i*TAU/4+.1,i*TAU/4+.82,'#acd2c8',1);
    Ink.dot(g,x,y,1.3,Paint.teal);
  }
  for(const word of run.words) {
    g.globalAlpha=clamp(word.life*4,0,1);
    const w=word.text.length*8.35+16;
    Ink.plate(g,word.x-w/2,word.y-15,w,21,3,'#0a1925e8');
    Ink.mono(g,word.text,word.x,word.y,13,word.color,'center',.6);
  }
  g.globalAlpha=1; g.restore();
  if(run.shake>.6) {
    g.globalAlpha=(run.shake-.6)*.21; Ink.box(g,0,76,1280,589,Paint.coral); g.globalAlpha=1;
  }
  if(run.waveFlash>0) {
    g.globalAlpha=Math.min(1,run.waveFlash*3);
    Ink.plate(g,33,100,239,44,6,Paint.deep,Paint.orange);
    Ink.mono(g,'WAVE '+String(run.wave).padStart(2,'0')+'  /  RISING DRIFT',49,127,12,Paint.orange,'left',.6);
    g.globalAlpha=1;
  }
}

function distressScene(g,art,t) {
  const x=948,y=327+3*Math.sin(t);
  const glow=g.createRadialGradient(x,y,22,x,y,212);
  glow.addColorStop(0,'#ef87522b'); glow.addColorStop(1,'transparent');
  g.fillStyle=glow; g.fillRect(x-220,y-220,440,440);
  for (const r of [131,157,187]) {
    g.save(); g.setLineDash(r===157?[2,8]:[]);
    Ink.arc(g,x,y,r,-2.67,-.32,'#945e54',1); Ink.arc(g,x,y,r,.46,2.7,'#92655b',1); g.restore();
  }
  for (let i=0;i<16;i++) {
    const a=i/16*TAU+.31, r=135+(i*31)%103;
    const fx=x+Math.cos(a)*r,fy=y+Math.sin(a)*r*.70;
    if(i%4===0) {
      g.save(); g.translate(fx,fy); g.rotate(a+.3);
      Ink.poly(g,[-9,-3,6,-5,12,2,-2,5],'#a08269',Paint.ink,1.6); g.restore();
    } else Ink.line(g,[fx,fy,fx+Math.cos(a)*7,fy+Math.sin(a)*7],i%3?Paint.orange:Paint.mist,1.5);
  }
  hangarTug(g,x,y,1.31,.22+.014*Math.sin(t),t,true);
  cargoPod(g,742,445,1.15,false,.61);
  art.sprites.asteroid(g,1144,456,59,-.32,4);
  art.sprites.asteroid(g,1204,496,17,.56,2);
  Ink.line(g,[1002,384,1040,490,1119,490],'#c98874',1);
  Ink.dot(g,1002,384,2,Paint.coral);
  Ink.mono(g,'ASTEROID IMPACT',1041,512,12,Paint.orange,'left',.7);
}

function flightReport(g,art,run,t,muted,pointer) {
  art.sky.draw(g,false,t); registrationMarks(g); distressScene(g,art,t);
  tagRule(g,63,135,'FLIGHT RECORDER  /  TUG 07',Paint.coral);
  Lettering.draw(g,'GAME OVER',59,161,72,Paint.ivory);
  Ink.mono(g,'FINAL SCORE',65,289,16,Paint.mist,'left',2);
  Ink.mono(g,scoreDigits(run.score),58,366,84,Paint.lime,'left',2);
  Ink.line(g,[64,392,555,392],Paint.line);
  Ink.mono(g,'BEST HAUL',65,425,12,Paint.mist);
  Ink.mono(g,String(run.bestHaul),63,458,29,Paint.ivory,'left',.3);
  Ink.line(g,[311,406,311,460],Paint.line);
  Ink.mono(g,'WAVE REACHED',339,425,12,Paint.mist);
  Ink.mono(g,String(run.wave).padStart(2,'0'),338,458,29,Paint.ivory,'left',.3);
  launchPlate(g,63,504,'RELAUNCH','R',pointer.x>=63&&pointer.x<=333&&pointer.y>=504&&pointer.y<=562);
  stationHeader(g,muted);
  Ink.box(g,0,614,1280,106,'#0c1b25'); Ink.line(g,[0,614.5,1280,614.5],Paint.line);
  const stats=[['PODS CAUGHT',run.collected],['SUCCESSFUL BANKS',run.banks],['BEST HAUL SIZE',run.bestCount+' PODS'],['LAST IMPACT',run.lastImpact?.count?run.lastImpact.count+' PODS LOST':'HULL LOST']];
  for(let i=0;i<stats.length;i++){
    const x=64+i*313;
    if(i) Ink.line(g,[x-32,637,x-32,692],Paint.line);
    Ink.mono(g,stats[i][0],x,652,12,Paint.mist,'left',1);
    Ink.mono(g,String(stats[i][1]),x,683,24,i===3?Paint.orange:Paint.ivory,'left',.4);
  }
}

function pausePanel(g) {
  Ink.box(g,0,76,1280,589,'rgba(5,14,21,.72)');
  Ink.plate(g,416,226,448,228,13,Paint.deep,Paint.line,2);
  tagRule(g,450,272,'FLIGHT ON HOLD',Paint.teal);
  Lettering.draw(g,'PAUSED',452,297,52,Paint.ivory);
  keyCap(g,'P',456,384,30,27);
  Ink.text(g,'Resume flight',500,405,20,Paint.lime,{weight:700});
}

class FlightDisplay {
  constructor(canvas) {
    this.g=canvas.getContext('2d',{alpha:false});
    this.sky=new OrbitSky(); this.sprites=new BeltSprites();
  }
  paint(mode,run,t,muted,pointer) {
    const g=this.g;
    if(mode==='title') titleScreen(g,this,t,muted,pointer);
    else if(mode==='end') flightReport(g,this,run,t,muted,pointer);
    else {
      flightField(g,this,run,pointer); flightHud(g,run,muted);
      if(mode==='paused') pausePanel(g);
    }
  }
}
