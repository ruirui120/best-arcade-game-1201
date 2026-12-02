'use strict';

// Replay a courier steering with ordinary thrust and tractor inputs. All scores, cargo and damage
// in the three recorder views result from SalvageRun.step, just as they do in live flight.
function recorderControls(run, returnDisabled = false) {
  const tug=run.tug;
  const near=body=>Math.hypot(body.x-tug.x,body.y-tug.y);
  let target;
  if (returnDisabled) {
    target=run.rocks.reduce((a,b)=>near(a)<near(b)?a:b);
  } else if (run.tow.length >= [3,5,6,4][run.banks%4] || !run.pods.length) {
    target={x:Sector.dockX,y:Sector.dockY};
  } else {
    const cost=pod=>{
      let value=near(pod)/(pod.gold?1.22:1);
      for (const rock of run.rocks) {
        if (Math.hypot(pod.x-rock.x,pod.y-rock.y)<rock.r+72) value+=113;
      }
      return value;
    };
    target=run.pods.reduce((a,b)=>cost(a)<cost(b)?a:b);
  }
  const ax=target.x+(target.vx||0)*.18, ay=target.y+(target.vy||0)*.18;
  let dx=ax-tug.x-tug.vx*.29, dy=ay-tug.y-tug.vy*.29;
  if(!returnDisabled) {
    for(const rock of run.rocks) {
      const x=tug.x+tug.vx*.21-rock.x-rock.vx*.21, y=tug.y+tug.vy*.21-rock.y-rock.vy*.21;
      const d=Math.max(1,Math.hypot(x,y)), room=rock.r+65-d;
      if(room>0) { dx+=x/d*room*5.6; dy+=y/d*room*5.6; }
    }
  }
  return {x:clamp(dx/49,-1,1),y:clamp(dy/49,-1,1),aimX:ax,aimY:ay,fly:false};
}

function highlightValue(run) {
  const tug=run.tug;
  if (run.wave<2 || !run.banked || !run.tow.length || tug.shield>0 || !run.hull) return -Infinity;
  const margin=Math.min(tug.x,1280-tug.x,tug.y-78,662-tug.y);
  const tail=run.tow[run.tow.length-1], spread=Math.hypot(tug.x-tail.x,tug.y-tail.y);
  return 3*Math.min(6,run.tow.length)+Math.min(3,margin/65)+Math.min(3,spread/43)
    +2*tug.burn+(run.words.length?2:0)+Math.min(2,run.wave/2)-Math.abs(tug.x-642)/450;
}

function recordSector(name,seed) {
  let run=new SalvageRun(seed);
  if(name==='start') return {run,mode:'title',clock:1.5,aim:{x:NaN,y:NaN}};
  let best=-Infinity,mark=0,control=null;
  // Record the best-stretched tow in the first minute, or follow an entire shift to its last hit.
  const ticks=name==='end'?60*300:60*61;
  for(let frame=0;frame<ticks&&run.hull;frame++) {
    control=recorderControls(run,name==='end' && run.t>=61);
    run.step(Sector.step,control);
    if(name==='play') {
      const value=highlightValue(run);
      if(value>best) { best=value; mark=frame+1; }
      if(best===-Infinity && frame<60*16 && run.hull) mark=frame+1;
    }
  }
  if(name==='end') return {run,mode:run.hull?'play':'end',clock:3.6,aim:{x:NaN,y:NaN}};
  run=new SalvageRun(seed);
  for(let frame=0;frame<mark;frame++) {
    control=recorderControls(run);
    run.step(Sector.step,control);
  }
  return {run,mode:'play',clock:run.t,aim:{x:control.aimX,y:control.aimY}};
}
