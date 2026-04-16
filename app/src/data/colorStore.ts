import type { Color } from '@/types';

const defaultColors: Color[] = [
  { id: 'c1', name: '黑色', code: '#000000' },
  { id: 'c2', name: '白色', code: '#FFFFFF' },
  { id: 'c3', name: '红色', code: '#DC2626' },
  { id: 'c4', name: '蓝色', code: '#2563EB' },
  { id: 'c5', name: '灰色', code: '#6B7280' },
  { id: 'c6', name: '卡其', code: '#92400E' },
];

// 简单全局 store
let colorList: Color[] = [...defaultColors];
const listeners = new Set<() => void>();

export function getColors(): Color[] {
  return colorList;
}

export function setColors(colors: Color[]) {
  colorList = colors;
  listeners.forEach(fn => fn());
}

export function addColor(color: Color) {
  colorList = [...colorList, color];
  listeners.forEach(fn => fn());
}

export function updateColor(id: string, patch: Partial<Color>) {
  colorList = colorList.map(c => c.id === id ? { ...c, ...patch } : c);
  listeners.forEach(fn => fn());
}

export function deleteColor(id: string) {
  colorList = colorList.filter(c => c.id !== id);
  listeners.forEach(fn => fn());
}

export function subscribeColors(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
