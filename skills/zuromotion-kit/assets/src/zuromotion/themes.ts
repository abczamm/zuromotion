import type { SpringName } from './springs';
import type { CaptionVariant } from './Captions';

export type ZTheme = {
  name: string;
  bg: string;
  bg2: string;
  text: string;
  textDim: string;
  accent: string;
  accent2: string;
  fontDisplay: string;
  fontBody: string;
  radius: number;
  captionStroke: string;
  captionVariant: CaptionVariant;
  motion: { enter: SpringName; emphasis: SpringName; ui: SpringName };
  camera: { intensity: number; sway: number };
};

const sans = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

export const THEMES = {
  'flat-vector': {
    name: 'flat-vector', bg: '#FFF8EC', bg2: '#FFE9C2', text: '#1F2A44', textDim: '#8A94A8', accent: '#FF6B35', accent2: '#2EC4B6',
    fontDisplay: `Poppins, ${sans}`, fontBody: `Poppins, ${sans}`, radius: 28, captionStroke: '#1F2A44', captionVariant: 'highlight',
    motion: { enter: 'gentle', emphasis: 'pop', ui: 'snappy' }, camera: { intensity: 0.9, sway: 0 },
  },
  'kinetic-bold': {
    name: 'kinetic-bold', bg: '#0B0B0F', bg2: '#16161D', text: '#FFFFFF', textDim: '#9A9AA8', accent: '#C6FF00', accent2: '#FF2E93',
    fontDisplay: `Montserrat, ${sans}`, fontBody: `Inter, ${sans}`, radius: 12, captionStroke: '#000000', captionVariant: 'pop',
    motion: { enter: 'snappy', emphasis: 'pop', ui: 'snappy' }, camera: { intensity: 1.3, sway: 0.2 },
  },
  'cinematic-dark': {
    name: 'cinematic-dark', bg: '#0A0E14', bg2: '#141B26', text: '#F2EDE4', textDim: '#8B93A1', accent: '#E0A458', accent2: '#4FB3BF',
    fontDisplay: `"Playfair Display", Georgia, serif`, fontBody: `Inter, ${sans}`, radius: 8, captionStroke: '#000000', captionVariant: 'highlight',
    motion: { enter: 'smooth', emphasis: 'heavy', ui: 'smooth' }, camera: { intensity: 1.3, sway: 0.5 },
  },
  storybook: {
    name: 'storybook', bg: '#F6EBD9', bg2: '#EAD7B7', text: '#3B2A1E', textDim: '#9C8468', accent: '#D1495B', accent2: '#00798C',
    fontDisplay: `Fredoka, ${sans}`, fontBody: `Nunito, ${sans}`, radius: 32, captionStroke: '#3B2A1E', captionVariant: 'pop',
    motion: { enter: 'bouncy', emphasis: 'bouncy', ui: 'gentle' }, camera: { intensity: 1, sway: 0.15 },
  },
  'clean-corporate': {
    name: 'clean-corporate', bg: '#F5F7FA', bg2: '#FFFFFF', text: '#0F172A', textDim: '#64748B', accent: '#2563EB', accent2: '#0EA5E9',
    fontDisplay: `"Plus Jakarta Sans", ${sans}`, fontBody: `Inter, ${sans}`, radius: 16, captionStroke: '#0F172A', captionVariant: 'highlight',
    motion: { enter: 'smooth', emphasis: 'snappy', ui: 'snappy' }, camera: { intensity: 0.6, sway: 0 },
  },
  'neo-brutalist': {
    name: 'neo-brutalist', bg: '#FFE14D', bg2: '#FFFFFF', text: '#111111', textDim: '#444444', accent: '#FF4D8D', accent2: '#2D6CFF',
    fontDisplay: `"Space Grotesk", ${sans}`, fontBody: `"Space Grotesk", ${sans}`, radius: 6, captionStroke: '#111111', captionVariant: 'pop',
    motion: { enter: 'pop', emphasis: 'pop', ui: 'snappy' }, camera: { intensity: 1.4, sway: 0 },
  },
} as const satisfies Record<string, ZTheme>;

export type ThemeName = keyof typeof THEMES;

export function getTheme(name: string | null | undefined): ZTheme {
  return (THEMES as Record<string, ZTheme>)[name ?? ''] ?? THEMES['flat-vector'];
}
