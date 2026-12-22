import type { ReactNode } from 'react';

const paths = {
  shop: <><path d="M3 7h18l-1 13H4L3 7Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></>,
  pets: <><path d="M12 20c-2.2 0-2.8 1-4.7 1-2.8 0-3.5-3.2-1.6-5.1l3.2-3.3a4.2 4.2 0 0 1 6.2 0l3.2 3.3c1.9 1.9 1.2 5.1-1.6 5.1-1.9 0-2.5-1-4.7-1Z"/><ellipse cx="4.3" cy="9.1" rx="1.7" ry="2.2"/><ellipse cx="9" cy="5.4" rx="1.7" ry="2.3"/><ellipse cx="15" cy="5.4" rx="1.7" ry="2.3"/><ellipse cx="19.7" cy="9.1" rx="1.7" ry="2.2"/></>,
  worlds: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
  boosts: <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>,
  rebirth: <><path d="M20 7v5h-5m5 0a8 8 0 0 0-14-5M4 17v-5h5m-5 0a8 8 0 0 0 14 5"/></>,
  ascend: <><path d="M12 2c0 6-3 9-9 10 6 1 9 4 9 10 0-6 3-9 9-10-6-1-9-4-9-10Z"/><path d="M19 3v4m-2-2h4"/></>,
  goals: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  trophy: <><path d="M8 4h8v7a4 4 0 0 1-8 0V4Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 3v5m-4 0h8"/></>,
  sound: <><path d="M4 9h4l5-4v14l-5-4H4V9Zm13-1a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/></>,
  muted: <><path d="M4 9h4l5-4v14l-5-4H4V9Zm13 1 4 4m0-4-4 4"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="m9 4 1-2h4l1 2 2 1 2-.2 2 3-1 2v4l1 2-2 3-2-.2-2 1-1 2h-4l-1-2-2-1-2 .2-2-3 1-2v-4l-1-2 2-3 2 .2 2-1Z"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  cube: <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9"/>,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></>,
  pick: <><path d="m3 20 10-10m-7-6c6-2 13 2 15 9l-4-3-4-2-7-4Z"/></>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></>,
  moon: <path d="M20.5 14.6A8.7 8.7 0 1 1 9.4 3.5a6.9 6.9 0 0 0 11.1 11.1Z"/>,
} satisfies Record<string, ReactNode>;

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
