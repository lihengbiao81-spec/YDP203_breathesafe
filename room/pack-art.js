function packBagArt() {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="packBagArt" viewBox="0 0 180 130" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="90" cy="119" rx="67" ry="7" fill="#764233" opacity=".14"/>
    <g class="pbBody">
      <rect x="74" y="11" width="32" height="30" rx="11" fill="none" stroke="#103e4a" stroke-width="7"/>
      <path d="M65 36Q31 18 31 78M115 36Q149 18 149 78" stroke="#104953" fill="none" stroke-width="10"/>
      <path d="M32 69H148Q155 69 155 77L152 105Q150 116 137 116H43Q30 116 28 105L25 77Q25 69 32 69" fill="#104953"/>
      <path d="M28 78L42 81M152 78L138 81" stroke="#46b4a8" stroke-width="4"/>
      <rect x="36" y="31" width="108" height="89" rx="25" fill="#104953"/>
      <rect x="40" y="27" width="100" height="88" rx="23" fill="#147f7f"/>
      <path d="M47 70V90Q47 107 62 109" fill="none" stroke="#36a99f" stroke-width="3"/>
      <path d="M45 45Q45 26 90 26T135 45Q135 62 90 62T45 45" fill="#0c3441" stroke="#60c6b4" stroke-width="3"/>
      <path d="M53 44Q86 22 127 43Q88 34 53 49" fill="#1b5562"/>
      <path d="M57 49Q87 37 123 48" stroke="#347278" stroke-width="2" fill="none"/>
      <g class="pbFlap">
        <path d="M46 36Q48 22 68 22H112Q132 22 134 36L137 48Q135 65 90 65T43 48Z" fill="#18908b"/>
        <path d="M53 34Q62 27 77 28H100" stroke="#45b9aa" stroke-width="3" fill="none"/>
        <path d="M46 46C50 67 130 67 134 46" stroke="#ffe2a3" stroke-width="3" stroke-dasharray="2 4" fill="none"/>
      </g>
      <g class="pbPull">
        <circle r="4" fill="#ffdc90" stroke="#104953" stroke-width="1.5"/>
        <path d="M0 2L-3 11Q0 15 3 11L1 2Z" fill="#ffc363" stroke="#104953" stroke-width="1.5"/>
      </g>
      <rect x="54" y="74" width="72" height="35" rx="10" fill="#105862"/>
      <rect x="54" y="71" width="72" height="34" rx="10" fill="#ffc363"/>
      <path d="M58 81H122" stroke="#ca763c" stroke-width="2"/>
      <path d="M59 79H121" stroke="#ffe3a9" stroke-width="2"/>
      <path d="M115 81L118 87" stroke="#104953" stroke-width="3"/>
      <text x="90" y="98" font-size="13" font-weight="800" font-family="Arial,sans-serif" letter-spacing="1" fill="#123d4c" text-anchor="middle">USM</text>
    </g>
  </svg>`
}

// Self-contained artwork so a flying clone never references another card's SVG.
function packArt(i) {
  const drawings = [
    `<g class="pkSwing">
      <path d="M33 6l15 25h5L67 6h-9l-8 15-8-15" fill="#ee805b"/>
      <path d="M58 6l-9 16 4 7L67 6" fill="#ffbc68"/>
      <rect x="19" y="29" width="62" height="40" rx="6" fill="#f6be61"/>
      <rect x="19" y="26" width="62" height="40" rx="6" fill="#fffcdf"/>
      <path d="M20 36v-4q0-5 6-5h48q6 0 6 5v4" fill="#299698" stroke="none"/>
      <rect x="45" y="22" width="10" height="10" rx="3" fill="#fff9db"/>
      <rect x="25" y="40" width="21" height="20" rx="4" fill="#b2e2cc" stroke="none"/>
      <circle cx="35.5" cy="47" r="4.3" fill="#19626b" stroke="none"/>
      <path d="M28 59q1-13 15 0" fill="#19626b" stroke="none"/>
      <path d="M52 43h21m-21 6h14" stroke="#478385" stroke-width="3"/>
      <path d="M52 55v5m4-5v5m6-5v5m4-5v5m6-5v5" stroke-width="2"/>
    </g>`,
    `<g transform="rotate(8 50 40)">
      <path d="M57 17q20-11 16 5-2 7-11 9" fill="none" stroke-width="4"/>
      <path d="M40 14h20v6c0 5 9 6 9 14v28q0 8-9 8H40q-9 0-9-8V34c0-8 9-9 9-14Z" fill="#dbf5ec"/>
      <path d="M33 44h34v18q0 6-7 6H40q-7 0-7-6" stroke="none" fill="#45b7cb"/>
      <path class="pkTide" d="M33 39q8-6 17-1t17-1v11H33Z" stroke="none" fill="#45b7cb"/>
      <rect x="37" y="7" width="26" height="11" rx="4" fill="#ffb756"/>
      <path d="M44 10v4m6-4v4m6-4v4" stroke="#bf7036" stroke-width="2"/>
      <path d="M42 27q-5 4-5 9v18m0 6v2" stroke="white" stroke-width="3.5"/>
      <g class="pkFizz" fill="#f2ffff" stroke="none"><circle cx="57" cy="57" r="3"/><circle cx="52" cy="49" r="1.8"/><circle cx="60" cy="46" r="1.4"/></g>
    </g>`,
    `<g class="pkBounce"><g transform="rotate(-12 50 40)">
      <rect x="32" y="7" width="23" height="22" rx="5" fill="#bddbd7"/>
      <path d="M36 11h14" stroke="white" stroke-width="3"/>
      <path d="M28 23q0-4 4-4h23q4 0 4 4v24h14v20H38q-10 0-10-10Z" fill="#46b4c7"/>
      <path d="M31 54q2 10 13 10h21v-6H41q-5 0-10-4" stroke="none" fill="#2489a7"/>
      <rect x="64" y="44" width="14" height="25" rx="4" fill="#ff916c"/>
      <path d="M69 49v14" stroke="#ffcaa7"/>
      <rect x="35" y="27" width="17" height="18" rx="4" stroke="none" fill="#fbffed"/>
      <path d="M39 36h9m-4.5-4.5v9" stroke="#1c898f" stroke-width="3.6"/>
    </g></g>`,
    `<path d="M24 11l48-4 5 60-48 4Z" fill="#eaa85e"/>
    <g transform="rotate(6 50 40)">
      <path d="M26 9h35l13 13v46H26Z" fill="#fffceb"/>
      <path d="M34 21h9m-4.5-4.5v9" stroke="#ec7454" stroke-width="4"/>
      <path d="M49 21h8m-9 13h17m-17 11h17m-17 11h11" stroke="#639396" stroke-width="3"/>
      <g stroke="none"><rect x="34" y="30" width="9" height="8" rx="2" fill="#4aad88"/><rect x="34" y="41" width="9" height="8" rx="2" fill="#ffbb4e"/><rect x="34" y="52" width="9" height="8" rx="2" fill="#eb7864"/></g>
      <path class="pkFold" d="M61 9v13h13Z" fill="#9fd7ca"/>
    </g>`,
    `<g transform="rotate(14 50 38)">
      <path d="M50 6v56c0 12-15 12-15 2" fill="none" stroke-width="5"/>
      <path d="M50 56v6c0 11-15 11-15 2" stroke="#ef805c" fill="none" stroke-width="3"/>
      <g class="pkCanopy">
        <path d="M13 43Q16 12 50 10q34 2 37 33-10-10-20 0-17-11-34 0-10-10-20 0Z" fill="#ef7955"/>
        <path d="M33 43Q33 20 50 10q17 10 17 33-17-11-34 0Z" fill="#ffca62"/>
        <path d="M24 28q4-7 12-10" stroke="#ffdfae" stroke-width="3.5" fill="none"/>
      </g>
    </g>`,
    `<g transform="rotate(-8 50 40)">
      <path class="pkLoopL" d="M24 26C1 10 3 51 24 53" stroke-width="4" fill="none"/>
      <path class="pkLoopR" d="M76 26C99 10 97 51 76 53" stroke-width="4" fill="none"/>
      <path d="M21 22q29-9 58 0v33Q50 70 21 55Z" fill="#8ed9d8"/>
      <path d="M24 25q26-8 52 0v5q-26-5-52 0" stroke="none" fill="#def8e9"/>
      <path d="M30 35q20-3 40 0m-40 8q20 2 40 0m-40 8q20 5 40 0" fill="none" stroke="#398593" stroke-width="2"/>
      <path d="M25 26v26m50-26v26" stroke="#fffce6" stroke-width="2" stroke-dasharray="1 4"/>
    </g>`,
  ]
  return `<svg class="packArt" viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><ellipse cx="50" cy="72" rx="28" ry="4" fill="#164d531a"/><g stroke="#194f57" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${drawings[i] || ''}</g></svg>`
}
