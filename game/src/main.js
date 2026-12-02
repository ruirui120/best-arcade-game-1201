'use strict';

// A headless display can leave animation frames pending while its canvas is still drawable.
// Use the browser's presentation clock when it ticks, and a wall-clock tick if it stalls.
function nextDisplayFrame(paint) {
  const frame = requestAnimationFrame(now => {
    clearTimeout(watchdog);
    paint(now);
  });
  const watchdog = setTimeout(() => {
    cancelAnimationFrame(frame);
    paint(performance.now());
  }, 64);
}

class FlightDeck {
  constructor(surface,status) {
    this.surface=surface;
    this.status=status;
    this.display=new FlightDisplay(surface);
    this.radio=new TugRadio();
    const params=new URLSearchParams(location.search), seedText=params.get('seed');
    this.fixedSeed=seedText!==null && Number.isFinite(Number(seedText)) ? Number(seedText) : null;
    this.mode='title';
    this.run=new SalvageRun(this.seed());
    this.clock=0;
    this.debt=0;
    this.previous=performance.now();
    const shot=params.get('shot');
    if(['start','play','end'].includes(shot)) {
      const reel=recordSector(shot,this.fixedSeed??1);
      this.mode=reel.mode; this.run=reel.run;
      const paint=()=>this.display.paint(this.mode,this.run,reel.clock,false,reel.aim);
      paint();
      nextDisplayFrame(()=>{paint(); window.__shotReady=true;});
      this.announce();
      return;
    }
    this.controls=new FlightControls(surface,(kind,x,y)=>this.command(kind,x,y));
    this.announce();
    this.display.paint(this.mode,this.run,0,false,{x:NaN,y:NaN});
    nextDisplayFrame(now=>this.frame(now));
  }

  seed() { return this.fixedSeed ?? Math.floor(Math.random()*0xffffffff); }

  announce(message) {
    const r=this.run;
    const panels={
      title:'Starlight Salvage. Enter or click to launch the tug.',
      play:'Flying. Score '+r.score+'. Hull '+r.hull+' of 3. Wave '+r.wave+'.',
      paused:'Flight paused. Press P or click to resume.',
      end:'Game over. Final score '+r.score+'. Best haul '+r.bestHaul+'. Press R or click to relaunch.'
    };
    this.status.textContent=message||panels[this.mode];
  }

  launch() {
    this.radio.unlock(); this.radio.beat=0; this.radio.signal('launch');
    this.run=new SalvageRun(this.seed());
    this.setMode('play');
  }

  setMode(next) {
    this.mode=next; this.debt=0; this.previous=performance.now();
    this.announce();
  }

  command(kind,x,y) {
    const inField=this.mode==='play'||this.mode==='paused';
    const soundButton=kind==='pointer'&&(inField?y>665&&x>1100:y<63&&x>1088);
    if(kind==='sound'||soundButton) { this.radio.toggle(); return; }
    if(kind==='away') { if(this.mode==='play') this.setMode('paused'); return; }
    if((this.mode==='title'||this.mode==='end') && (kind==='pointer'||kind==='launch'||(kind==='restart'&&this.mode==='end'))) {
      this.launch(); return;
    }
    if(this.mode==='paused' && ['pause','pointer','launch'].includes(kind)) {
      this.radio.unlock(); this.setMode('play'); return;
    }
    if(this.mode==='play') {
      if(kind==='pause'||(kind==='pointer'&&x>=970&&x<=1100&&y>665)) this.setMode('paused');
      else if(kind==='pointer'&&y>76&&y<665) return 'thrust';
    }
  }

  react() {
    const r=this.run;
    for(const event of r.events) {
      this.radio.signal(event,r.tow.length);
      if(event==='over') { this.setMode('end'); continue; }
      const messages={
        wave:'Wave '+r.wave+'. More asteroids and gold cargo.',
        bank:'Cargo banked. Score '+r.score+'.',
        hit:'Asteroid impact. Tow lost. Hull '+r.hull+' of 3.',
        catch:'Pod caught. Haul '+r.loose+'.',
        gold:'Gold pod caught. Haul '+r.loose+'.'
      };
      this.announce(messages[event]);
    }
  }

  frame(now) {
    const elapsed=clamp((now-this.previous)/1000,0,.12);
    this.previous=now;
    if(this.mode!=='paused') this.clock+=elapsed;
    if(this.mode==='play') {
      this.debt+=elapsed;
      const control=this.controls.read();
      while(this.debt>=Sector.step && this.mode==='play') {
        this.debt-=Sector.step;
        this.run.step(Sector.step,control);
        if(this.run.events.length) this.react();
      }
    }
    const p=this.controls, aim={x:p.inside?p.aimX:NaN,y:p.inside?p.aimY:NaN};
    this.surface.style.cursor=this.mode==='play'&&aim.y>76&&aim.y<665?'none':'pointer';
    this.radio.soundtrack(this.mode==='play',this.run.wave);
    this.display.paint(this.mode,this.run,this.clock,this.radio.muted,aim);
    nextDisplayFrame(next=>this.frame(next));
  }
}

const deck=new FlightDeck(document.getElementById('flight'),document.getElementById('flight-status'));
