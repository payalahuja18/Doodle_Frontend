import { memo } from 'react';

function GridBackgroundInner() {
  return (
    <div
      className="fixed inset-0 overflow-hidden bg-stone-100 pointer-events-none"
      aria-hidden
    >
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-[-100%] w-[200%] h-[200%] opacity-60 grid-move"
          style={{
            backgroundImage: `
              linear-gradient(rgba(120,113,108,0.12) 1px, transparent 1px),
              linear-gradient(90deg, rgba(120,113,108,0.12) 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
          }}
        />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(214,211,209,0.5), transparent 50%), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(231,229,228,0.3), transparent), radial-gradient(ellipse 60% 40% at 0% 100%, rgba(231,229,228,0.3), transparent)',
        }}
      />
    </div>
  );
}

export const GridBackground = memo(GridBackgroundInner);
