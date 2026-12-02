'use strict';

const Sector = Object.freeze({
  width: 1280, height: 720, left: 22, right: 1258, top: 92, bottom: 646,
  dockX: 640, dockY: 157, dockRadius: 52, waveSeconds: 19, step: 1 / 60,
  thrust: 880, drag: 2.05, maxSpeed: 344, hull: 3, podValue: 100,
  contact: 27, tractorReach: 96, tractorAngle: 0.67, shieldSeconds: 1.85
});

const Paint = Object.freeze({
  ink: '#0a1720', deep: '#0b1b25', panel: '#10242f', line: '#34505b',
  faint: '#78959d', mist: '#b5c8c8', ivory: '#f4f0d8', white: '#fffbe6',
  lime: '#ddfa64', teal: '#70e8d5', blue: '#406778', orange: '#ff9159',
  coral: '#ff7960', gold: '#ffd16d'
});

const TAU = Math.PI * 2;
const clamp = (number, low, high) => Math.min(high, Math.max(low, number));
const wrapAngle = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
const scoreDigits = value => String(value).padStart(6, '0');
