import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';

/** Concentric rings with a small orange dot: the background pattern used across the home page. */
export function Orbit({ style, size = 300, light = false, dot = [258, 52] as [number, number], small = true }: { style: CSSProperties; size?: number; light?: boolean; dot?: [number, number]; small?: boolean }) {
  const ink = light ? '#F5F3EC' : '#14251D';
  return (
    <svg className="orbit" style={style} width={size} height={size} viewBox="0 0 300 300" aria-hidden="true">
      <g fill="none" stroke={ink} strokeOpacity={light ? 0.14 : 0.12}>
        <circle cx="150" cy="150" r="146" />
        <circle cx="150" cy="150" r="108" strokeDasharray="3 7" />
        <circle cx="150" cy="150" r="70" />
      </g>
      <circle cx={dot[0]} cy={dot[1]} r="7" fill="#F28A3D" />
      {small && <circle cx="42" cy="200" r="4" fill={ink} fillOpacity=".4" />}
    </svg>
  );
}

export function Dots({ style, light = false }: { style: CSSProperties; light?: boolean }) {
  return <div className={`dotgrid${light ? ' light' : ''}`} style={style} aria-hidden="true" />;
}

/** Gradients shared by every ribbon on the page. Rendered once. */
export function Gradients() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="rOr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F6A35E" /><stop offset=".5" stopColor="#F28A3D" /><stop offset="1" stopColor="#C8621E" /></linearGradient>
        <linearGradient id="rOrHi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFD3A6" stopOpacity="0" /><stop offset=".5" stopColor="#FFD3A6" stopOpacity=".7" /><stop offset="1" stopColor="#FFD3A6" stopOpacity="0" /></linearGradient>
        <linearGradient id="rGr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2E5A3E" /><stop offset=".5" stopColor="#1D3529" /><stop offset="1" stopColor="#14251D" /></linearGradient>
        <linearGradient id="rSg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#DCE6D8" /><stop offset="1" stopColor="#A9BCA6" /></linearGradient>
      </defs>
    </svg>
  );
}

/** Pill button. Internal paths use the router; anything else is a plain link. */
export function Btn({ to, tone = 'orange', children, className = '', style, onClick }: { to?: string; tone?: 'orange' | 'dark'; children: ReactNode; className?: string; style?: CSSProperties; onClick?: () => void }) {
  const cls = `btn ${tone} ${className}`;
  const inner = (
    <>
      {children} <span className="ar" aria-hidden="true">→</span>
    </>
  );
  if (!to) return <button type="button" className={cls} style={style} onClick={onClick}>{inner}</button>;
  if (/^(https?:|mailto:|tel:)/.test(to)) return <a href={to} className={cls} style={style} target={to.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{inner}</a>;
  return <Link to={to} className={cls} style={style} onClick={onClick}>{inner}</Link>;
}

export function Chip({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <span className="chip" style={dark ? { background: 'rgba(245,243,236,.08)', color: '#F5F3EC' } : undefined}>
      <i />
      {children}
    </span>
  );
}

/** Splits text on newlines so admins can break headings where they want. */
export function Lines({ text }: { text: string }) {
  const parts = String(text ?? '').split('\n');
  return <>{parts.map((p, i) => <span key={i}>{i > 0 && <br />}{p}</span>)}</>;
}
