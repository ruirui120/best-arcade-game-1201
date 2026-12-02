'use strict';

class FlightControls {
  constructor(surface, command) {
    this.keys = new Set();
    this.aimX = NaN;
    this.aimY = NaN;
    this.fly = false;
    this.inside = false;
    const movement = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight']);
    const actions = { Enter: 'launch', Space: 'launch', KeyR: 'restart', KeyP: 'pause', Escape: 'pause', KeyM: 'sound' };
    window.addEventListener('keydown', event => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (movement.has(event.code)) this.keys.add(event.code);
      else if (actions[event.code]) {
        if (!event.repeat) command(actions[event.code]);
      } else return;
      event.preventDefault();
    });
    window.addEventListener('keyup', event => this.keys.delete(event.code));
    const aim = event => {
      const box = surface.getBoundingClientRect();
      this.aimX = (event.clientX - box.left) * Sector.width / box.width;
      this.aimY = (event.clientY - box.top) * Sector.height / box.height;
      this.inside = true;
    };
    surface.addEventListener('pointermove', aim);
    surface.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      aim(event);
      surface.focus({ preventScroll: true });
      this.fly = command('pointer', this.aimX, this.aimY) === 'thrust';
      if (event.isTrusted) surface.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    const release = () => { this.fly = false; };
    surface.addEventListener('pointerup', release);
    surface.addEventListener('pointercancel', release);
    surface.addEventListener('lostpointercapture', release);
    surface.addEventListener('pointerleave', () => { this.inside = false; });
    window.addEventListener('blur', () => { this.keys.clear(); release(); command('away'); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this.keys.clear(); release(); command('away'); }
    });
  }

  read() {
    const held = (first, second) => Number(this.keys.has(first) || this.keys.has(second));
    return {
      x: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      y: held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
      aimX: this.inside ? this.aimX : NaN,
      aimY: this.inside ? this.aimY : NaN,
      fly: this.fly
    };
  }
}
