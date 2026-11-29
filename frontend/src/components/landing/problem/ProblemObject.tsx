import type { ReactNode } from 'react';
import type { ProblemObjectKind } from './problemObjects';

const glyphs: Record<ProblemObjectKind, ReactNode> = {
  task: (
    <>
      <path className="problem-object__shade" d="M33 18h53v49H33z" />
      <path className="problem-object__face" d="M26 12h55v49H26z" />
      <path className="problem-object__accent" d="M42 8h24v12H42z" />
      <path className="problem-object__ink" d="M35 29h5v4h4v-4h4v-4h4v6h-4v5h-8v-3h-5zM57 29h15v3H57zM35 43h11v3H35zM51 43h21v3H51zM35 52h27v3H35z" />
    </>
  ),
  folder: (
    <>
      <path className="problem-object__shade" d="M19 26h73v38H19z" />
      <path className="problem-object__face" d="M23 12h27v8h34v36H23z" />
      <path className="problem-object__ink" d="M29 23h38v3H29z" />
      <path className="problem-object__accent" d="M18 31h75v8h-5v20H22V41h-4z" />
      <path className="problem-object__highlight" d="M25 36h59v3H25zM32 51h13v3H32z" />
    </>
  ),
  date: (
    <>
      <path className="problem-object__shade" d="M25 20h68v47H25z" />
      <path className="problem-object__face" d="M20 14h66v48H20z" />
      <path className="problem-object__accent" d="M20 14h66v12H20z" />
      <path className="problem-object__ink" d="M30 9h6v10h-6zM70 9h6v10h-6zM30 34h8v5h-8zM48 34h8v5h-8zM65 34h8v5h-8zM30 46h8v5h-8zM65 46h8v5h-8z" />
      <path className="problem-object__accent" d="M47 43h10v10H47z" />
    </>
  ),
  clock: (
    <>
      <path className="problem-object__shade" d="M39 17h36v7h11v12h6v20h-7v11H40v-7H28V33h10z" />
      <path className="problem-object__face" d="M39 16h33v6h10v9h6v21h-6v9H31v-8h-6V31h6v-9h8z" />
      <path className="problem-object__accent" d="M48 7h15v6H48zM53 14h5v9h-5zM53 27h5v15h15v5H53z" />
      <path className="problem-object__ink" d="M40 38h5v4h-5zM54 50h5v4h-5z" />
    </>
  ),
  team: (
    <>
      <path className="problem-object__shade" d="M58 20l16 9v20l23 12v8L57 85 20 65v-7l22-11V30z" />
      <path className="problem-object__accent" d="M54 23h5v17l22 12-3 5-22-13-25 13-2-5 25-14z" />
      <path className="problem-object__face" d="M56 8l14 8v14l-14 8-14-8V16zM30 43l14 8v13l-14 8-14-8V51zM82 43l14 8v13l-14 8-14-8V51z" />
      <path className="problem-object__accent" d="M53 20h6v6h-6zM27 54h6v6h-6zM79 54h6v6h-6z" />
    </>
  ),
};

export const ProblemObject = ({ kind, label }: { kind: ProblemObjectKind; label: string }) => (
  <>
    <g className={`problem-object problem-object--${kind}`}>{glyphs[kind]}</g>
    <text className="problem-object__label" x="56" y="88" textAnchor="middle">{label}</text>
  </>
);
