// Hand-drawn-feel SVG art, generated in code: Wick the keeper, foe silhouettes
// tinted per creature, and the tower backdrop. No image files anywhere.
export function keeperSvg(size = 150) {
  return `<svg viewBox="0 0 120 150" width="${size}" height="${size * 1.25}" aria-hidden="true">
    <defs><radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffd97a" stop-opacity=".95"/>
      <stop offset="55%" stop-color="#ffb347" stop-opacity=".45"/>
      <stop offset="100%" stop-color="#ffb347" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="88" cy="78" r="42" fill="url(#glow)"/>
    <path d="M38 148 L46 74 Q48 52 60 50 Q72 52 74 74 L82 148 Z" fill="#2e6f73"/>
    <path d="M46 74 Q60 84 74 74 L76 96 Q60 104 44 96 Z" fill="#255a5e"/>
    <circle cx="60" cy="38" r="17" fill="#f2c99a"/>
    <path d="M40 34 Q44 12 60 12 Q78 12 80 34 L86 38 L34 38 Z" fill="#8a4b2a"/>
    <rect x="34" y="36" width="52" height="5" rx="2" fill="#6f3a20"/>
    <circle cx="54" cy="40" r="2.2" fill="#263238"/><circle cx="66" cy="40" r="2.2" fill="#263238"/>
    <path d="M55 48 Q60 52 65 48" stroke="#8a5a33" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M72 82 Q86 76 88 64" stroke="#2e6f73" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M48 84 Q36 96 34 112" stroke="#2e6f73" stroke-width="9" fill="none" stroke-linecap="round"/>
    <rect x="79" y="58" width="18" height="24" rx="3" fill="#3a2c1c"/>
    <rect x="82" y="61" width="12" height="18" rx="2" fill="#ffca66"/>
    <path d="M88 64 Q92 70 88 76 Q84 70 88 64" fill="#fff3c4"/>
    <path d="M82 58 Q88 50 94 58" stroke="#3a2c1c" stroke-width="3" fill="none"/>
    <rect x="52" y="104" width="16" height="7" rx="2" fill="#c98a3d"/>
  </svg>`;
}

export function foeSvg(foe, size = 130) {
  const h = foe.hue;
  const body = `hsl(${h} 45% 34%)`;
  const dark = `hsl(${h} 50% 22%)`;
  const light = `hsl(${h} 70% 62%)`;
  const shapes = {
    moth: `<ellipse cx="34" cy="52" rx="30" ry="18" fill="${light}" opacity=".8" transform="rotate(-24 34 52)"/>
      <ellipse cx="86" cy="52" rx="30" ry="18" fill="${light}" opacity=".8" transform="rotate(24 86 52)"/>
      <ellipse cx="60" cy="66" rx="15" ry="30" fill="${body}"/>
      <circle cx="53" cy="42" r="5" fill="#ffe9a8"/><circle cx="67" cy="42" r="5" fill="#ffe9a8"/>
      <path d="M52 30 Q44 14 34 12 M68 30 Q76 14 86 12" stroke="${dark}" stroke-width="3" fill="none"/>`,
    crab: `<ellipse cx="60" cy="70" rx="34" ry="24" fill="${body}"/>
      <circle cx="22" cy="48" r="15" fill="${dark}"/><circle cx="98" cy="48" r="15" fill="${dark}"/>
      <path d="M30 88 L14 104 M44 92 L34 108 M76 92 L86 108 M90 88 L106 104" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="50" cy="58" r="4" fill="#fff"/><circle cx="70" cy="58" r="4" fill="#fff"/>`,
    eel: `<path d="M18 96 Q40 40 62 78 Q82 112 102 44" stroke="${body}" stroke-width="17" fill="none" stroke-linecap="round"/>
      <circle cx="102" cy="40" r="12" fill="${dark}"/><circle cx="106" cy="36" r="3" fill="#ffe9a8"/>
      <circle cx="44" cy="58" r="6" fill="#ffd97a" opacity=".9"/>`,
    wisp: `<path d="M34 104 Q28 44 60 30 Q92 44 86 104 L74 92 L62 104 L50 92 L40 104 Z" fill="${light}" opacity=".85"/>
      <circle cx="50" cy="58" r="5" fill="${dark}"/><circle cx="70" cy="58" r="5" fill="${dark}"/>
      <ellipse cx="60" cy="76" rx="6" ry="9" fill="${dark}"/>`,
    urchin: `<circle cx="60" cy="66" r="30" fill="${body}"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return `<line x1="${60 + Math.cos(a) * 26}" y1="${66 + Math.sin(a) * 26}" x2="${60 + Math.cos(a) * 44}" y2="${66 + Math.sin(a) * 44}" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>`;
      }).join('')}
      <circle cx="51" cy="60" r="4" fill="#ffe9a8"/><circle cx="69" cy="60" r="4" fill="#ffe9a8"/>`,
    heron: `<path d="M52 108 L54 66 Q54 40 74 30" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <ellipse cx="48" cy="76" rx="26" ry="17" fill="${light}"/>
      <path d="M80 28 L112 36 L80 42 Z" fill="#e8a13c"/><circle cx="76" cy="31" r="3.4" fill="${dark}"/>
      <path d="M46 92 L42 116 M58 92 L60 116" stroke="${dark}" stroke-width="4"/>`,
    slug: `<path d="M14 104 Q16 66 52 60 Q96 54 104 84 Q108 104 92 104 Z" fill="${body}"/>
      <path d="M88 62 Q92 40 104 34 M76 60 Q76 40 86 30" stroke="${dark}" stroke-width="4" fill="none"/>
      <circle cx="105" cy="33" r="4" fill="${light}"/><circle cx="87" cy="29" r="4" fill="${light}"/>
      <path d="M30 84 Q52 74 78 84" stroke="${dark}" stroke-width="4" fill="none" opacity=".5"/>`,
    mimic: `<rect x="38" y="34" width="44" height="62" rx="8" fill="${dark}"/>
      <rect x="46" y="42" width="28" height="46" rx="5" fill="#ffca66"/>
      <path d="M48 60 L58 68 L48 76 M72 60 L62 68 L72 76" stroke="${dark}" stroke-width="4" fill="none"/>
      <path d="M50 34 Q60 18 70 34" stroke="${dark}" stroke-width="4" fill="none"/>
      <path d="M38 70 Q18 78 14 96 M82 70 Q102 78 106 96" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    keeper: `<path d="M36 116 L44 52 Q60 40 76 52 L84 116 Z" fill="${dark}"/>
      <ellipse cx="60" cy="38" rx="19" ry="23" fill="#e8e0cc"/>
      <circle cx="52" cy="36" r="4" fill="#1c1c28"/><circle cx="68" cy="36" r="4" fill="#1c1c28"/>
      <path d="M50 54 Q60 48 70 54" stroke="#1c1c28" stroke-width="3" fill="none"/>
      <path d="M44 66 Q24 76 20 96 M76 66 Q96 76 100 96" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    levi: `<path d="M20 110 Q14 62 44 58 Q34 34 58 30 Q76 27 78 46 Q104 44 102 74 Q100 104 76 110" fill="${body}"/>
      ${[30, 52, 74, 94].map((x) => `<path d="M${x} 108 Q${x - 8} 84 ${x + 4} 74" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}
      <circle cx="62" cy="44" r="5" fill="#ffe9a8"/>`,
    tide: `<path d="M8 112 Q10 58 40 44 Q52 18 78 30 Q112 44 110 88 Q109 112 92 112 Q84 92 66 96 Q46 100 40 112 Z" fill="${body}"/>
      <path d="M24 78 Q44 62 66 76 Q88 90 104 72" stroke="${light}" stroke-width="5" fill="none" opacity=".8"/>
      <circle cx="56" cy="48" r="5" fill="#dff6ff"/><circle cx="78" cy="48" r="5" fill="#dff6ff"/>
      <path d="M56 66 Q67 74 78 66" stroke="#dff6ff" stroke-width="3" fill="none"/>`,
  };
  const inner = shapes[foe.id] || shapes.wisp;
  return `<svg viewBox="0 0 120 124" width="${size}" height="${size * 1.03}" aria-hidden="true">${inner}</svg>`;
}

export function towerBackdrop() {
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0b2536"/><stop offset="60%" stop-color="#0e3a4a"/>
      <stop offset="100%" stop-color="#08202e"/></linearGradient></defs>
    <rect width="1280" height="720" fill="url(#sea)"/>
    <circle cx="1110" cy="96" r="46" fill="#f4ead0" opacity=".9"/>
    <circle cx="1092" cy="84" r="42" fill="#0b2536" opacity=".55"/>
    ${Array.from({ length: 70 }, (_, i) => {
      const x = (i * 173) % 1280, y = (i * 97) % 330, r = 1 + (i % 3) * 0.7;
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfe8ef" opacity="${0.25 + (i % 5) * 0.12}"/>`;
    }).join('')}
    <path d="M470 720 L520 210 L760 210 L810 720 Z" fill="#12303e"/>
    <path d="M500 720 L540 300 L740 300 L780 720 Z" fill="#173c4c"/>
    ${[250, 330, 410, 490, 570].map((y, r) =>
      [575, 640, 705].map((x, c) =>
        `<rect x="${x - 13}" y="${y}" width="26" height="36" rx="12" fill="${(r + c) % 3 ? '#ffd97a' : '#274b5c'}" opacity="${(r + c) % 3 ? 0.9 : 1}"/>`).join('')).join('')}
    <path d="M505 212 L640 128 L775 212 Z" fill="#0d2a38"/>
    <rect x="612" y="86" width="56" height="52" rx="6" fill="#3a2c1c"/>
    <rect x="622" y="94" width="36" height="36" rx="4" fill="#ffca66"/>
    <path d="M0 640 Q160 606 320 640 T640 640 T960 640 T1280 640 L1280 720 L0 720 Z" fill="#0a3247" opacity=".92"/>
    <path d="M0 676 Q200 646 400 676 T800 676 T1280 676 L1280 720 L0 720 Z" fill="#072636"/>
  </svg>`;
}
