import { TL } from '../core.js';
import { bakeIcon } from './soft3d/icons.js';
let S = null;
const list = [
  ['heart', '#FF8FB8', '#F0457E', '#fff', null], ['star', '#FFE27A', '#FFAA2B', '#fff', null], ['cloudsun', '#FFFFFF', '#CFE0FF', '#FFC94D', null],
  ['bell', '#FFD36E', '#F5A623', '#FF7A59', null], ['play', '#FFFFFF', '#E6E9FF', '#fff', ['#9C8CFF', '#6D5BF0']], ['chat', '#8FD8FF', '#3FA2F0', '#FFFFFF', null],
  ['note', '#B9A6FF', '#7B5CF5', '#fff', null], ['sphere', '#9FF0D0', '#2FC79A', '#fff', null], ['torus', '#FFB8A0', '#FF7A59', '#fff', null],
  ['capsule', '#C9B8FF', '#8D74F5', '#fff', null], ['puck', '#F2F4FF', '#C9CFF0', '#fff', ['#FFFFFF', '#D6DBF5']], ['bolt', '#FFE27A', '#FFAA2B', '#fff', ['#FF9FC4', '#F0568C']], ['lens', '#9FB4FF', '#5B78F0', '#E8F4FF', null],
  ['star', '#FFFFFF', '#F2F2FF', '#fff', ['#FFD86B', '#FF9E3D']]];
export default { t0: TL.soft3d[0], t1: TL.soft3d[1],
  async setup() { const t0 = performance.now(); S = list.map(([shape, col, colB, col2, tile]) => bakeIcon({ shape, size: 240, col, colB, col2, tile, plate: shape === 'puck', pitch: shape === 'puck' ? 0.5 : 0.22 })); console.warn('bake ms', performance.now() - t0); },
  render(ctx) { const g = ctx.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#E4E0FA'); g.addColorStop(1, '#F7E9EE'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
    S.forEach((c, i) => ctx.drawImage(c, 40 + (i % 7) * 260, 80 + Math.floor(i / 7) * 300)); } };
