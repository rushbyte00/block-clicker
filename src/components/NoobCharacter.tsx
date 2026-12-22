import { memo } from 'react';
import { cn } from '../utils/cn';

/** The classic noob palette, drawn as a small isometric mining mascot. */
export const NoobCharacter = memo(function NoobCharacter({ className }: { className?: string }) {
  return (
    <div className={cn('anim-bobble', className)}>
      <svg aria-hidden="true" viewBox="0 0 250 262" className="h-full w-full" style={{ filter: 'drop-shadow(0 12px 7px #08161680)' }}>
        {/* Boots and legs */}
        <path fill="#3d7422" d="m81 163 38 15v56l-38-15Zm52 19 37 11v48l-37-12Z" />
        <path fill="#77be37" d="m119 178 18-9v56l-18 9Zm51 15 20-11v47l-20 12Z" />
        <path fill="#1c4532" d="m81 212 38 15 18-9v10l-18 10-38-15Zm52 9 37 12 20-12v12l-20 12-37-12Z" />
        {/* Far arm, blue work shirt and near arm */}
        <path fill="#f9c14e" d="m53 105 24 9v57l-24-10Z" />
        <path fill="#ffe291" d="m53 105 22-11 24 9-22 11Z" />
        <path fill="#d68b31" d="m77 114 22-11v58l-22 10Z" />
        <path fill="#299ee2" d="m77 98 38-18 63 24-39 18Z" />
        <path fill="#357fca" d="m77 98 62 24v69l-62-24Z" />
        <path fill="#1b5295" d="m139 122 39-18v68l-39 19Z" />
        <path fill="#56baf2" d="m88 112 40 15v6l-40-15Z" opacity=".8" />
        <path fill="#bce8fc" d="m94 136 22 8v12l-22-8Z" opacity=".87" />
        <path fill="#b77a29" d="m171 154 24-13 7 49-22 14Z" />
        <path fill="#ffe291" d="m155 132 23-12 24 10-22 13Z" />
        <path fill="#ffcb5b" d="m155 132 25 11v61l-25-11Z" />
        <path fill="#e09c37" d="m180 143 22-13v61l-22 13Z" />
        {/* Face and two-tone helmet */}
        <path fill="#ffcf62" d="m84 50 61 23v53l-61-22Z" />
        <path fill="#dfa340" d="m145 73 37-19v52l-37 20Z" />
        <path fill="#291e25" d="M99 79q0-4 4-3t4 6v6q0 4-4 3t-4-6Zm22 8q0-4 4-3t4 6v6q0 4-4 3t-4-6Z" />
        <path d="M102 97q10 15 21 8" fill="none" stroke="#583426" strokeWidth="3.5" strokeLinecap="round" />
        <path fill="#ffed9d" d="m78 47 40-22 66 24-40 22Z" />
        <path fill="#ffb83e" d="m78 47 66 24v12L78 59Z" />
        <path fill="#d68126" d="m144 71 40-22v12l-40 22Z" />
        <path fill="#fff1b0" d="m90 42 31-17 48 17-31 17Z" />
        <path fill="#ffc550" d="m90 42 48 17v8L90 50Z" />
        <path fill="#ef9e2b" d="m138 59 31-17v8l-31 17Z" />
        <path fill="#fff6cd" d="m107 49 15 5-7 4-15-5Z" />
      </svg>
    </div>
  );
});
