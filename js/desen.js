// Desene comune scenelor.

export const DRUM = 500; // înălțimea drumului, văzut din lateral

// Mâna care arată gestul.
// Runda următoare: săgeată cu coadă, ca să nu semene cu un buton de redare.
export const MAI_DEPARTE = '<circle r="76" fill="#2f9e58"/><path d="M-34 0H32M6 -28L34 0L6 28" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>';
export const MANA = `<g id="mana"><path class="manusa" d="M-9 4 Q-9 -8 0 -8 Q9 -8 9 4 V38 Q16 32 23 38 Q31 34 36 42 Q46 40 46 52 V74 Q46 100 20 100 H8 Q-6 100 -14 84 L-30 58 Q-32 46 -20 48 L-9 58Z"/></g>`;

// Atelierul văzut din lateral.
export const FUNDAL = `
  <rect class="perete" x="-2000" y="-1500" width="5200" height="2000"/>
  <g id="ferestre">${[-3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => `
    <g transform="translate(${i * 520 + 60} 70)">
      <rect class="rama" width="300" height="170" rx="14"/>
      <rect class="cer" x="12" y="12" width="276" height="146" rx="6"/>
      <path class="deal" d="M12 128 Q80 78 150 116 T288 96 V152 Q288 158 282 158 H18 Q12 158 12 152Z"/>
      <path class="cercevea" d="M150 12V158"/>
      <path class="cablu" d="M410 -1500V44"/>
      <path class="abajur" d="M372 84 Q376 42 410 42 Q444 42 448 84Z"/>
      <ellipse class="bec" cx="410" cy="85" rx="20" ry="8"/>
    </g>`).join('')}</g>
  <rect class="soclu" x="-2000" y="440" width="5200" height="60"/>
  <rect class="drum" x="-2000" y="${DRUM}" width="5200" height="44"/>
  <g id="dungi">${Array.from({ length: 40 }, (_, i) => `<rect class="dunga" x="${(i - 14) * 130}" y="${DRUM + 19}" width="70" height="7" rx="3.5"/>`).join('')}</g>
  <rect class="banc" x="-2000" y="544" width="5200" height="2000"/>
  <rect class="muchie" x="-2000" y="544" width="5200" height="10"/>`;

export const URS = `
  <g id="urs">
    <path class="blana" d="M-62 -70 Q-66 -128 -22 -132 Q22 -128 20 -70Z"/>
    <path class="fular" d="M-52 -124 Q-20 -106 12 -124 L10 -108 Q-20 -92 -50 -108Z"/>
    <g id="cap">
      <circle class="blana" cx="-54" cy="-204" r="16"/><circle class="ureche" cx="-54" cy="-204" r="8"/>
      <circle class="blana" cx="14" cy="-204" r="16"/><circle class="ureche" cx="14" cy="-204" r="8"/>
      <ellipse class="blana" cx="-20" cy="-166" rx="48" ry="44"/>
      <ellipse class="bot" cx="-4" cy="-150" rx="25" ry="19"/>
      <ellipse class="ochi" cx="0" cy="-161" rx="8" ry="6"/>
      <g id="vesel"><circle class="ochi" cx="-24" cy="-176" r="5"/><circle class="ochi" cx="12" cy="-176" r="5"/>
        <path class="zambet" d="M-14 -147 Q-3 -136 8 -147"/></g>
      <g id="mirat"><circle class="alb" cx="-24" cy="-178" r="11"/><circle class="alb" cx="13" cy="-178" r="11"/>
        <circle class="ochi" cx="-22" cy="-178" r="5"/><circle class="ochi" cx="15" cy="-178" r="5"/>
        <ellipse class="gura" cx="-3" cy="-142" rx="7" ry="9"/></g>
      <g id="sapca"><path class="sapca" d="M-58 -188 Q-56 -224 -18 -224 Q20 -224 22 -190Z"/><path class="cozoroc" d="M8 -196 H50 Q54 -186 44 -186 H8Z"/></g>
    </g>
  </g>`;
