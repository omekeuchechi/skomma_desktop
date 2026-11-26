import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDate(value: string | number | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function debounce<A extends unknown[]>(fn: (...args: A) => void, wait = 250): (...args: A) => void {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  return (...args: A) => {
    if (timeout !== undefined) clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), wait);
  };
}

export interface TimeOfDay {
  darkness: number; // 0-1 scale
  shadowLength: number; // Multiplier for shadow length
  shadowOpacity: number; // Shadow opacity
  groundTint: string; // Color tint for ground (hex)
  ambientLight: number; // Ambient light level
  isNight: boolean; // Whether it's night time
}

/**
 * Gets current time of day properties based on system time
 * @returns TimeOfDay object with current lighting properties
 */
export function getTimeOfDay(): TimeOfDay {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  let darkness = 0;
  let shadowLength = 1;
  let shadowOpacity = 0.15;
  let groundTint = '#218727'; // Default green
  let ambientLight = 1;
  let isNight = false;

  if (totalMinutes >= 360 && totalMinutes < 1080) {
    // Daytime
    if (totalMinutes >= 360 && totalMinutes < 480) {
      // Dawn
      const progress = (totalMinutes - 360) / 120;
      darkness = 0.3 * (1 - progress);
      shadowLength = 1.5 - (progress * 0.5);
      shadowOpacity = 0.2 - (progress * 0.05);
      groundTint = interpolateColor('#1a5a1f', '#218727', progress);
      ambientLight = 0.7 + (progress * 0.3);
    } else if (totalMinutes >= 480 && totalMinutes < 960) {
      // Full day
      darkness = 0;
      shadowLength = 1;
      shadowOpacity = 0.15;
      groundTint = '#218727';
      ambientLight = 1;
    } else if (totalMinutes >= 960 && totalMinutes < 1080) {
      // Dusk
      const progress = (totalMinutes - 960) / 120;
      darkness = 0.3 * progress;
      shadowLength = 1 + (progress * 0.5);
      shadowOpacity = 0.15 + (progress * 0.1);
      groundTint = interpolateColor('#218727', '#1a4a1f', progress);
      ambientLight = 1 - (progress * 0.3);
    }
  } else {
    // Nighttime
    isNight = true;
    if (totalMinutes >= 1080 || totalMinutes < 60) {
      // Full night
      darkness = 0.5;
      shadowLength = 1.8;
      shadowOpacity = 0.25;
      groundTint = '#0a2a0f';
      ambientLight = 0.4;
    } else if (totalMinutes >= 60 && totalMinutes < 360) {
      // Early morning
      const progress = (totalMinutes - 60) / 300;
      darkness = 0.5 * (1 - progress);
      shadowLength = 1.8 - (progress * 0.3);
      shadowOpacity = 0.25 - (progress * 0.1);
      groundTint = interpolateColor('#0a2a0f', '#1a5a1f', progress);
      ambientLight = 0.4 + (progress * 0.3);
    }
  }

  return { darkness, shadowLength, shadowOpacity, groundTint, ambientLight, isNight };
}

/**
 * Interpolates between two hex colors
 */
function interpolateColor(color1: string, color2: string, factor: number): string {
  const c1 = hexToRgb(color1);
  const c2 = hexToRgb(color2);

  if (!c1 || !c2) return color1;

  const r = Math.round(c1.r + (c2.r - c1.r) * factor);
  const g = Math.round(c1.g + (c2.g - c1.g) * factor);
  const b = Math.round(c1.b + (c2.b - c1.b) * factor);

  return rgbToHex(r, g, b);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}
