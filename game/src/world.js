'use strict';

// The flight recorder and the live controls both feed this fixed-step simulation.
class SalvageRun {
  constructor(seed) {
    this.route = new OrbitRandom(seed);
    this.sparks = new OrbitRandom(seed ^ 0x137ac);
    this.t = 0;
    this.wave = 1;
    this.hull = Sector.hull;
    this.banked = 0;
    this.loose = 0;
    this.bestHaul = 0;
    this.bestCount = 0;
    this.banks = 0;
    this.collected = 0;
    this.lost = 0;
    this.lastImpact = null;
    this.tug = { x: 580, y: 456, vx: 0, vy: 0, angle: -0.85, burn: 0, shield: 1.05 };
    this.pods = [];
    this.rocks = [];
    this.tow = [];
    this.dust = [];
    this.ripples = [];
    this.words = [];
    this.events = [];
    this.shake = 0;
    this.dockLight = 0;
    this.pickFlash = 0;
    this.magnet = null;
    this.engineTick = 0;
    this.nextPod = 0;
    this.waveFlash = 0;
    const berths = [[637,408],[760,337],[865,480],[384,303],[246,510],[1030,232],[473,204],[1081,545],[351,590]];
    for (const [i, berth] of berths.entries()) this.releasePod(berth[0], berth[1], i === 5);
    const belt = [[191,265],[915,165],[1080,400],[862,603],[469,544],[357,159],[120,548]];
    for (const berth of belt) this.releaseRock(berth[0], berth[1]);
  }

  get score() { return this.banked + this.loose; }
  get payout() { return this.loose * this.tow.length; }

  releasePod(x, y, gold) {
    const orbit = this.route;
    const speed = orbit.between(8, 19) * this.driftScale();
    const heading = orbit.between(0, TAU);
    const pos = (x === undefined) ? this.clearPosition(124) : { x, y };
    const rare = gold ?? (orbit.next() < Math.min(0.38, 0.065 + 0.024 * this.wave));
    this.pods.push({ ...pos, vx: Math.cos(heading) * speed, vy: Math.sin(heading) * speed,
      gold: rare, spin: orbit.between(-0.24, 0.24), phase: orbit.between(0, TAU) });
  }

  clearPosition(distance) {
    const orbit = this.route;
    let x, y;
    for (let i = 0; i < 32; i++) {
      x = orbit.between(47, Sector.width - 47);
      y = orbit.between(Sector.top + 30, Sector.bottom - 25);
      if (Math.hypot(x - this.tug.x, y - this.tug.y) > distance &&
          Math.hypot(x - Sector.dockX, y - Sector.dockY) > 115) break;
    }
    return { x, y };
  }

  driftScale() { return 1 + 0.115 * (this.wave - 1); }

  releaseRock(x, y, edge = false) {
    const orbit = this.route;
    const heading = orbit.between(0, TAU);
    const radius = orbit.between(21, 37);
    const speed = orbit.between(40, 66) * this.driftScale();
    const vx = Math.cos(heading) * speed;
    if (edge) {
      x = vx > 0 ? -radius - 5 : Sector.width + radius + 5;
      y = orbit.between(Sector.top + radius, Sector.bottom - radius);
    }
    this.rocks.push({ x, y, vx, vy: Math.sin(heading) * speed,
      r: radius, style: orbit.index(7), a: orbit.between(0, TAU), spin: orbit.between(-0.8, 0.8) });
  }

  advanceWave() {
    this.wave++;
    this.waveFlash = 2.3;
    const ratio = this.driftScale() / (this.driftScale() - 0.115);
    for (const body of [...this.pods, ...this.rocks]) { body.vx *= ratio; body.vy *= ratio; }
    for (let i = 0; i < 2; i++) this.releaseRock(0, 0, true);
    // Each fresh asteroid current also brings a visible gold opportunity.
    const silver = this.pods.filter(pod => !pod.gold);
    if (silver.length) silver[this.route.index(silver.length)].gold = true;
    this.events.push('wave');
  }

  steer(dt, control) {
    const tug = this.tug;
    let dx = control.x, dy = control.y;
    const aimX = control.aimX - tug.x, aimY = control.aimY - tug.y;
    const hasAim = Number.isFinite(aimX) && Math.hypot(aimX, aimY) > 4;
    if (control.fly && !dx && !dy && hasAim) {
      const distance = Math.hypot(aimX, aimY);
      const pressure = Math.min(1, distance / 88);
      dx = aimX / distance * pressure;
      dy = aimY / distance * pressure;
    }
    const length = Math.max(1, Math.hypot(dx, dy));
    const drag = Math.exp(-Sector.drag * dt);
    tug.vx = tug.vx * drag + dx / length * Sector.thrust * dt;
    tug.vy = tug.vy * drag + dy / length * Sector.thrust * dt;
    const limit = Math.max(1, Math.hypot(tug.vx, tug.vy) / Sector.maxSpeed);
    tug.vx /= limit;
    tug.vy /= limit;
    tug.x = clamp(tug.x + tug.vx * dt, Sector.left, Sector.right);
    tug.y = clamp(tug.y + tug.vy * dt, Sector.top, Sector.bottom);
    if (tug.x === Sector.left || tug.x === Sector.right) tug.vx *= 0.66;
    if (tug.y === Sector.top || tug.y === Sector.bottom) tug.vy *= 0.66;
    if (hasAim || dx || dy) {
      const wanted = hasAim ? Math.atan2(aimY, aimX) : Math.atan2(dy, dx);
      tug.angle += clamp(wrapAngle(wanted - tug.angle), -11 * dt, 11 * dt);
    }
    tug.burn += (Math.min(1, Math.hypot(dx, dy)) - tug.burn) * Math.min(1, dt * 11);
    tug.shield = Math.max(0, tug.shield - dt);
  }

  driftBodies(dt) {
    for (const rock of this.rocks) {
      rock.x += rock.vx * dt;
      rock.y += rock.vy * dt;
      rock.a += rock.spin * dt;
      const rim = rock.r + 18;
      if (rock.x < -rim && rock.vx < 0) rock.x = Sector.width + rim;
      if (rock.x > Sector.width + rim && rock.vx > 0) rock.x = -rim;
      if (rock.y < Sector.top && rock.vy < 0) rock.vy *= -1;
      if (rock.y > Sector.bottom && rock.vy > 0) rock.vy *= -1;
    }
    for (const pod of this.pods) {
      pod.x += pod.vx * dt;
      pod.y += pod.vy * dt;
      pod.phase += dt;
      if ((pod.x < 40 && pod.vx < 0) || (pod.x > 1240 && pod.vx > 0)) pod.vx *= -1;
      if ((pod.y < 112 && pod.vy < 0) || (pod.y > 631 && pod.vy > 0)) pod.vy *= -1;
    }
  }

  particles(x, y, color, count, speed, size = 3) {
    for (let i = 0; i < count; i++) {
      const a = this.sparks.between(0, TAU), v = this.sparks.between(speed * 0.18, speed);
      const life = this.sparks.between(0.24, 0.76);
      this.dust.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life,
        size: this.sparks.between(1.2, size), color });
    }
  }

  echo(x, y, color, radius, life = 0.48) {
    this.ripples.push({ x, y, color, radius, life, max: life });
  }

  label(text, color, x, y, life = 1.1) {
    this.words.push({ text, color, x: clamp(x, 100, 1180), y: clamp(y, 136, 602), life, max: life });
    if (this.words.length > 4) this.words.shift();
  }

  catchPod(index) {
    const pod = this.pods[index];
    this.pods.splice(index, 1);
    this.tow.push({ x: pod.x, y: pod.y, gold: pod.gold, a: this.tug.angle });
    const value = Sector.podValue * (pod.gold ? 5 : 1);
    this.loose += value;
    this.collected++;
    this.pickFlash = 0.38;
    const color = pod.gold ? Paint.gold : Paint.teal;
    this.echo(pod.x, pod.y, color, 40);
    this.particles(pod.x, pod.y, color, 13, 104);
    this.label('+' + value + '  /  ×' + this.tow.length, color, pod.x, pod.y - 24);
    this.events.push(pod.gold ? 'gold' : 'catch');
  }

  tractorPods(dt) {
    const tug = this.tug;
    this.magnet = null;
    for (let i = this.pods.length - 1; i >= 0; i--) {
      const pod = this.pods[i], dx = pod.x - tug.x, dy = pod.y - tug.y;
      const distance = Math.hypot(dx, dy);
      if (distance < Sector.contact) { this.catchPod(i); continue; }
      if (distance >= Sector.tractorReach || Math.abs(wrapAngle(Math.atan2(dy, dx) - tug.angle)) > Sector.tractorAngle) continue;
      const pull = (1.42 - distance / Sector.tractorReach) * 328 * dt / distance;
      pod.x -= dx * pull;
      pod.y -= dy * pull;
      this.magnet = pod;
    }
    if (this.pods.length < 9) {
      this.nextPod -= dt;
      if (this.nextPod <= 0) { this.releasePod(); this.nextPod = 0.7; }
    }
  }

  followTowline(dt) {
    let leader = this.tug;
    for (const pod of this.tow) {
      const dx = leader.x - pod.x, dy = leader.y - pod.y;
      const gap = Math.hypot(dx, dy);
      const spacing = leader === this.tug ? 38 : 26;
      if (gap > spacing) {
        const tension = (gap - spacing) / gap * Math.min(1, dt * 32);
        pod.x += dx * tension; pod.y += dy * tension;
      }
      if (gap > 1) pod.a = Math.atan2(dy, dx);
      leader = pod;
    }
  }

  bankAtMothership() {
    if (!this.tow.length || Math.hypot(this.tug.x - Sector.dockX, this.tug.y - Sector.dockY) > Sector.dockRadius) return;
    const credits = this.payout, count = this.tow.length;
    this.banked += credits;
    this.banks++;
    if (credits > this.bestHaul) { this.bestHaul = credits; this.bestCount = count; }
    for (const pod of this.tow) this.particles(pod.x, pod.y, pod.gold ? Paint.gold : Paint.teal, 4, 60);
    this.tow.length = 0;
    this.loose = 0;
    this.dockLight = 1.05;
    this.echo(Sector.dockX, Sector.dockY, Paint.lime, 102, 0.8);
    this.particles(Sector.dockX, Sector.dockY, Paint.lime, 32, 125, 4);
    this.label('BANKED +' + credits, Paint.lime, Sector.dockX, Sector.dockY + 78, 1.6);
    this.events.push('bank');
  }

  strikeRock(rock) {
    const tug = this.tug;
    this.hull--;
    this.lastImpact = { x: rock.x, y: rock.y, style: rock.style, lost: this.loose, count: this.tow.length };
    this.lost += this.loose;
    this.shake = 1;
    this.magnet = null;
    this.particles(tug.x, tug.y, Paint.coral, 43, 210, 5);
    this.echo(tug.x, tug.y, Paint.coral, 88, 0.66);
    for (const pod of this.tow) this.particles(pod.x, pod.y, Paint.gold, 4, 110);
    this.label(this.loose ? 'TOW LOST  −' + this.loose : 'HULL BREACH', Paint.coral, tug.x, tug.y - 34, 1.35);
    this.loose = 0;
    this.tow.length = 0;
    const direction = Math.atan2(tug.y - rock.y, tug.x - rock.x);
    tug.vx = Math.cos(direction) * 265; tug.vy = Math.sin(direction) * 265;
    tug.shield = Sector.shieldSeconds;
    this.events.push(this.hull ? 'hit' : 'over');
  }

  ageEffects(dt) {
    const tug = this.tug;
    this.engineTick -= dt;
    if (this.engineTick <= 0 && tug.burn > 0.13) {
      this.engineTick = 0.026;
      const a = tug.angle + Math.PI + this.sparks.between(-0.2, 0.2);
      const life = this.sparks.between(0.23, 0.5);
      this.dust.push({ x: tug.x + Math.cos(a) * 22, y: tug.y + Math.sin(a) * 22,
        vx: Math.cos(a) * 85 - tug.vx * 0.12, vy: Math.sin(a) * 85 - tug.vy * 0.12,
        size: 3.2 * tug.burn, life, max: life, color: Paint.teal });
    }
    for (const fleck of this.dust) {
      fleck.x += fleck.vx * dt; fleck.y += fleck.vy * dt;
      fleck.vx *= 0.983; fleck.vy *= 0.983;
    }
    for (const word of this.words) word.y -= dt * 16;
    for (const pool of [this.dust, this.words, this.ripples]) {
      for (let i = pool.length - 1; i >= 0; i--) {
        pool[i].life -= dt;
        if (pool[i].life <= 0) pool.splice(i, 1);
      }
    }
    this.shake = Math.max(0, this.shake - dt * 2.45);
    this.pickFlash = Math.max(0, this.pickFlash - dt);
    this.dockLight = Math.max(0, this.dockLight - dt);
    this.waveFlash = Math.max(0, this.waveFlash - dt);
  }

  step(dt, control) {
    this.events.length = 0;
    if (!this.hull) return;
    this.t += dt;
    if (this.t >= this.wave * Sector.waveSeconds) this.advanceWave();
    this.steer(dt, control);
    this.driftBodies(dt);
    this.tractorPods(dt);
    this.followTowline(dt);
    this.bankAtMothership();
    if (this.tug.shield <= 0) {
      const hit = this.rocks.find(rock => Math.hypot(rock.x - this.tug.x, rock.y - this.tug.y) < rock.r * 0.88 + 12);
      if (hit) this.strikeRock(hit);
    }
    this.ageEffects(dt);
  }
}
