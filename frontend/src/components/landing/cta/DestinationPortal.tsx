const frame = 'M300 275V151l94-68h172l94 68v124h-48V166l-63-47H411l-63 47v109Z';
const frameLights = 'M327 262V157l74-54h158l74 54v105';
const opening = 'M348 275V166l63-47h138l63 47v109Z';

export function DestinationPortal({ logo }: { logo: string }) {
  return (
    <g>
      <path className="cta-art__portal-back" d="M281 268V148l106-78h186l106 78v120l-19 16H300Z" />
      <path className="cta-art__portal-wall" d={opening} />
      <path className="cta-art__portal-wash" data-cta-light d="M352 270V169l61-46h134l61 46v101Z" />
      <path className="cta-art__portal-grid" d="M357 233h246M357 213h246M357 193h246M374 170h212M368 260V169m20 91V154m184 106V154m20 106v-91" />
      <path className="cta-art__portal-mark" d="M387 254v-70l29-29h128l29 29v70l-21 9H408Z" />
      <path className="cta-art__portal-detail" d="M395 181v-12l16-16h25m129 28v-12l-16-16h-25M395 241v12l16 7h25m129-19v12l-16 7h-25" />
      <image href={logo} x="365" y="111" width="230" height="144" />

      <path className="cta-art__portal-front" d={frame} />
      <path className="cta-art__portal-edge" d={frame} />
      <path className="cta-art__portal-bevel" d="M281 148l19 3m379-3-19 3M387 70l7 13m179-13-7 13M300 261h48m264 0h48M302 218h26m304 0h26" />
      <path className="cta-art__portal-trim" d={frameLights} />
      <path className="cta-art__trace" data-cta-trace="frame" pathLength="1" d="M480 103h-79l-74 54v105M480 103h79l74 54v105" />
      <path className="cta-art__violet" d="M447 93h66l-8 15h-50zM305 231h11v17h-11zM644 231h11v17h-11z" />
      <path className="cta-art__beacon" data-cta-light d="M464 98h32v5h-32zM310 235h3v9h-3zM647 235h3v9h-3z" />
    </g>
  );
}
