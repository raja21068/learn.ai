/* Topic illustrations for course cards. Each one is a small inline SVG
   (400x200) that draws the subject itself, so a card never shows a bare
   letter code. Structure is white; highlights use the course accent. */
(function () {
  const W = 'stroke="url(#lg)" stroke-opacity=".95" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  const A = 'stroke="url(#lg2)" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const FA = 'fill="url(#lg2)"';
  const FW = 'fill="#bfe9df" fill-opacity=".9"';
  const FG = 'fill="url(#lg)" fill-opacity=".2"';
  const T = (x, y, s, t, extra = '') => `<text x="${x}" y="${y}" font-family="JetBrains Mono,ui-monospace,monospace" font-size="${s}" font-weight="600" ${extra}>${t}</text>`;
  const svg = body => `<svg class="pic" style="overflow:visible" viewBox="0 28 400 144" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6f9be0"/><stop offset="1" stop-color="#7fd6a8"/></linearGradient><linearGradient id="lg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fb4f0"/><stop offset="1" stop-color="#8ce6b4"/></linearGradient></defs>${body}</svg>`;

  const art = {
    /* Large language model: tokens in, attention across them, next token out */
    llm: () => svg(`
      ${[['The', 14], ['cat', 64], ['sat', 114], ['on', 164]].map(([s, x]) => `<rect x="${x}" y="124" width="44" height="28" rx="8" ${FG} ${W}/>${T(x + 22, 143, 12, s, 'fill="#fff" text-anchor="middle"')}`).join('')}
      <path d="M36 124Q74 76 108 124M86 124Q118 82 158 124M136 124Q158 96 186 124" ${A} stroke-opacity=".9"/>
      <rect x="226" y="58" width="80" height="78" rx="14" ${FG} ${W}/>
      ${[0, 1, 2].map(i => `<rect x="238" y="${72 + i * 20}" width="56" height="11" rx="5.5" ${i === 1 ? FA : FW} fill-opacity="${i === 1 ? 1 : .55}"/>`).join('')}
      ${T(266, 154, 9, 'TRANSFORMER', 'fill="#fff" fill-opacity=".7" text-anchor="middle" letter-spacing="1.2"')}
      <path d="M208 138H226" ${W}/><path d="M306 97H326" ${A}/><path d="M320 91l7 6-7 6" ${A}/>
      <rect x="330" y="82" width="56" height="30" rx="9" ${FA}/>${T(358, 102, 13, 'mat', 'fill="#fff" text-anchor="middle"')}`),

    /* Agentic AI: a model at the centre of a plan-act-observe loop, calling tools */
    agent: () => svg(`
      <circle cx="200" cy="98" r="54" ${W} stroke-dasharray="4 8" stroke-opacity=".45"/>
      <path d="M200 44A54 54 0 0 1 254 98" ${A}/><path d="M248 89l6 11 10-9" ${A}/>
      <path d="M200 152A54 54 0 0 1 146 98" ${A}/><path d="M140 107l6-11 10 9" ${A}/>
      <circle cx="200" cy="98" r="28" ${FA}/>
      <circle cx="190" cy="94" r="4.5" ${FW}/><circle cx="210" cy="94" r="4.5" ${FW}/>
      <path d="M190 107Q200 115 210 107" stroke="#fff" fill="none" stroke-width="3" stroke-linecap="round"/>
      <path d="M200 70V62" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="200" cy="58" r="4.5" ${FW}/>
      <rect x="50" y="76" width="66" height="40" rx="10" ${FG} ${W}/>${T(83, 101, 12, 'search', 'fill="#fff" text-anchor="middle"')}
      <rect x="284" y="76" width="66" height="40" rx="10" ${FG} ${W}/>${T(317, 101, 12, 'code', 'fill="#fff" text-anchor="middle"')}
      <path d="M116 96H146M254 96H284" ${W} stroke-dasharray="3 5"/>
      ${T(200, 168, 9, 'PLAN · ACT · OBSERVE', 'fill="#fff" fill-opacity=".75" text-anchor="middle" letter-spacing="1.6"')}`),

    python: () => svg(`
      <rect x="86" y="34" width="228" height="132" rx="14" ${FG} ${W}/>
      <path d="M86 58H314" ${W} stroke-opacity=".35"/>
      <circle cx="104" cy="46" r="4" ${FA}/><circle cx="118" cy="46" r="4" ${FW} fill-opacity=".5"/><circle cx="132" cy="46" r="4" ${FW} fill-opacity=".5"/>
      <rect x="104" y="72" width="30" height="9" rx="4.5" ${FA}/><rect x="142" y="72" width="76" height="9" rx="4.5" ${FW} fill-opacity=".8"/>
      <rect x="122" y="94" width="58" height="9" rx="4.5" ${FW} fill-opacity=".55"/><rect x="188" y="94" width="40" height="9" rx="4.5" ${FA} fill-opacity=".75"/>
      <rect x="122" y="116" width="92" height="9" rx="4.5" ${FW} fill-opacity=".55"/>
      <rect x="104" y="138" width="38" height="9" rx="4.5" ${FA}/><rect x="150" y="138" width="52" height="9" rx="4.5" ${FW} fill-opacity=".8"/>
      <circle cx="292" cy="148" r="20" ${FA}/><path d="M286 138l16 10-16 10z" ${FW}/>`),

    ml: () => svg(`
      <path d="M50 160H350M50 160V36" ${W} stroke-opacity=".5"/>
      ${[[90, 132], [118, 120], [140, 138], [170, 108], [104, 100], [152, 90], [132, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" ${FW}/>`).join('')}
      ${[[230, 80], [262, 62], [290, 84], [250, 100], [318, 66], [276, 112], [300, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" ${FA}/>`).join('')}
      <path d="M190 160C196 120 206 90 232 36" ${A} stroke-dasharray="2 7"/>
      <path d="M60 148L340 52" ${W} stroke-opacity=".5"/>`),

    chain: () => svg(`
      ${[[200,52],[140,84],[260,84],[200,100],[140,134],[260,134],[200,160]].map(([x,y],k)=>`<path d="M${x} ${y-16}l15 8v17l-15 8-15-8v-17z M${x-15} ${y-8}l15 8 15-8 M${x} ${y}v17" ${k===3?A:W} stroke-width="2"/>`).join('')}
      <path d="M200 68V84M155 76L185 92M245 76L215 92M155 92V118M245 92V118M155 142L185 152M245 142L215 152M185 108L155 118M215 108L245 118" ${W} stroke-opacity=".5" stroke-width="1.6"/>`),

    db: () => svg(`
      ${[0, 1, 2].map(k => { const y = 122 - k * 30; return `<path d="M96 ${y}v26c0 12 34 20 76 20s76-8 76-20v-26z" fill="url(#lg)" fill-opacity="${.55 - k * .1}"/><ellipse cx="172" cy="${y}" rx="76" ry="20" fill="url(#lg2)" fill-opacity="${k === 2 ? .95 : .7}" stroke="#fff" stroke-opacity=".35"/><circle cx="116" cy="${y + 22}" r="3.2" fill="#fff" fill-opacity=".85"/><circle cx="128" cy="${y + 24}" r="3.2" fill="#fff" fill-opacity=".5"/>`; }).join('')}
      <path d="M262 100H282" ${A} stroke-dasharray="3 5"/>
      <rect x="288" y="56" width="92" height="88" rx="10" ${FG} fill-opacity=".2" ${W}/>
      <path d="M288 80H380M288 104H380M318 56V144M349 56V144" ${W} stroke-opacity=".4"/>
      <rect x="290" y="82" width="26" height="20" rx="3" fill="url(#lg2)"/>
      ${T(334, 164, 10, 'SELECT *', 'fill="#fff" fill-opacity=".8" text-anchor="middle" letter-spacing="1.5"')}`),

    aif: () => svg(`
      <path d="M200 46L128 100M200 46L272 100M128 100L92 160M128 100L164 160M272 100L236 160M272 100L308 160" ${W}/>
      <path d="M200 46L272 100L308 160" ${A}/>
      ${[[200, 46], [128, 100], [272, 100], [92, 160], [164, 160], [236, 160], [308, 160]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 0 ? 13 : 10}" ${[0, 2, 6].includes(i) ? FA : FW}/>`).join('')}`),

    prompt: () => svg(`
      <rect x="40" y="36" width="200" height="56" rx="14" ${FG} ${W}/>
      ${T(58, 72, 26, '“', FA.replace('fill', 'fill'))}
      <rect x="84" y="56" width="104" height="8" rx="4" ${FW} fill-opacity=".8"/><rect x="84" y="72" width="74" height="8" rx="4" ${FW} fill-opacity=".5"/>
      <rect x="160" y="108" width="200" height="60" rx="14" ${FA} fill-opacity=".92"/>
      <rect x="180" y="126" width="120" height="8" rx="4" ${FW}/><rect x="180" y="142" width="84" height="8" rx="4" ${FW} fill-opacity=".7"/>
      <rect x="270" y="142" width="3" height="10" ${FW}/>`),

    dl: () => svg(`
      ${[[70, 4], [150, 5], [230, 5], [310, 3]].map(([x, n], c, a) => Array.from({ length: n }, (_, i) => {
        const y = 100 + (i - (n - 1) / 2) * 26; return `<circle cx="${x}" cy="${y}" r="9" ${c === 3 ? FA : FW} fill-opacity="${c === 3 ? 1 : .9}"/>`;
      }).join('')).join('')}
      ${(() => { const L = [[70, 4], [150, 5], [230, 5], [310, 3]]; let s = ''; for (let c = 0; c < 3; c++) for (let i = 0; i < L[c][1]; i++) for (let j = 0; j < L[c + 1][1]; j++) { s += `<path d="M${L[c][0]} ${100 + (i - (L[c][1] - 1) / 2) * 26}L${L[c + 1][0]} ${100 + (j - (L[c + 1][1] - 1) / 2) * 26}" ${W} stroke-width="1" stroke-opacity=".28"/>`; } return s; })()}`),

    os: () => svg(`
      <rect x="40" y="52" width="96" height="96" rx="14" ${FG} ${W}/><rect x="64" y="76" width="48" height="48" rx="6" ${FA}/>
      ${[0, 1, 2, 3].map(i => `<path d="M${52 + i * 24} 52v-14M${52 + i * 24} 148v14M40 ${64 + i * 24}h-14M136 ${64 + i * 24}h14" ${W} stroke-opacity=".55"/>`).join('')}
      ${T(88, 106, 13, 'CPU', 'fill="#fff" text-anchor="middle"')}
      ${[[190, 70, 70], [190, 96, 110], [190, 122, 50], [190, 148, 90]].map(([x, y, w], i) => `<rect x="${x + (i % 2) * 40}" y="${y - 22}" width="${w}" height="16" rx="8" ${i === 1 ? FA : FW} fill-opacity="${i === 1 ? 1 : .7}"/>`).join('')}`),

    net: () => svg(`
      <path d="M70 60L200 100L330 56M70 60L120 150M200 100L120 150M200 100L290 150M330 56L290 150M120 150L290 150" ${W} stroke-opacity=".55"/>
      <path d="M70 60L200 100L330 56" ${A}/>
      ${[[70, 60], [200, 100], [330, 56], [120, 150], [290, 150]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 1 ? 17 : 12}" ${i === 1 ? FA : FW}/>`).join('')}
      <rect x="128" y="70" width="14" height="10" rx="2" ${FA} transform="rotate(14 135 75)"/><rect x="254" y="68" width="14" height="10" rx="2" ${FW} transform="rotate(-14 261 73)"/>`),

    stat: () => svg(`
      <path d="M44 160H356" ${W} stroke-opacity=".5"/>
      ${[24, 44, 70, 104, 130, 104, 70, 44, 24].map((h, i) => `<rect x="${58 + i * 32}" y="${160 - h}" width="26" height="${h}" rx="4" ${FW} fill-opacity=".28"/>`).join('')}
      <path d="M58 156C110 150 150 40 202 40S290 150 342 156" ${A}/>
      <path d="M60 140L340 70" ${W} stroke-dasharray="2 7" stroke-opacity=".6"/>`),

    algo: () => svg(`
      <path d="M60 100L140 50M60 100L140 150M140 50L240 60M140 150L240 140M140 50L140 150M240 60L340 100M240 140L340 100M240 60L240 140" ${W} stroke-opacity=".5"/>
      <path d="M60 100L140 50L240 60L340 100" ${A} stroke-width="4"/>
      ${[[60, 100], [140, 50], [140, 150], [240, 60], [240, 140], [340, 100]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="12" ${[0, 1, 3, 5].includes(i) ? FA : FW}/>`).join('')}
      ${T(100, 68, 11, '2', 'fill="#fff" text-anchor="middle"')}${T(190, 46, 11, '3', 'fill="#fff" text-anchor="middle"')}`)
  };

  const key = {
    python: 'python', ml: 'ml', 'machine-learning': 'ml', blockchain: 'chain', llms: 'llm', 'llm-engineering': 'llm',
    agents: 'agent', 'ai-agents': 'agent', databases: 'db', 'ai-foundations': 'aif', 'prompt-engineering': 'prompt',
    'deep-learning': 'dl', 'operating-systems': 'os', 'computer-networking': 'net', 'statistical-learning': 'stat',
    'algorithm-design': 'algo'
  };
  /* one colour family per subject: [ground, line start, line end, highlight] */
  const pal = {
    python: ['#0f2a4a', '#ffd24a', '#5aa9ff'], ml: ['#3a1c10', '#ff9a4a', '#ffd27a'], chain: ['#0d2036', '#6f9be0', '#7fd6a8'],
    llm: ['#1d1740', '#c59bff', '#7fd6ff'], agent: ['#06203a', '#4de1ff', '#8ab4ff'], db: ['#082a3a', '#3ec6e0', '#7fe0a0'],
    aif: ['#2a1038', '#ff7ad9', '#ffb86b'], prompt: ['#2a1430', '#ffcf5a', '#ff6f91'], dl: ['#4a1f14', '#ff8a5c', '#ffd0b0'],
    os: ['#0b2a1c', '#6fe07a', '#d6f56a'], net: ['#10223f', '#ff6b5b', '#ffd24a'], stat: ['#1a2340', '#7aa2ff', '#ff9ad0'],
    algo: ['#12303a', '#ffb347', '#5ad1a0']
  };
  window.courseArt = c => {
    const k = key[c && c.id]; const f = art[k]; if (!f) return '';
    const [g, a, b] = pal[k] || pal.chain;
    return f().replace(/url\(#(lg2|lg)\)/g, `url(#$1${k})`).replace(/id="(lg2|lg)"/g, `id="$1${k}"`).replace(/#6f9be0/g, a).replace(/#7fd6a8/g, b).replace(/#7fb4f0/g, b).replace(/#8ce6b4/g, a)
      .replace(/#7fd6c6/g, b).replace(/#bfe9df/g, b)
      .replace('<defs>', `<rect x="-600" y="-600" width="1600" height="1600" fill="${g}"/><defs><radialGradient id="glow${k}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${b}" stop-opacity=".28"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient><pattern id="dots${k}" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" fill-opacity=".13"/></pattern><filter id="soft${k}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`)
      .replace('</defs>', `</defs><rect x="-600" y="-600" width="1600" height="1600" fill="url(#dots${k})"/><ellipse cx="205" cy="100" rx="190" ry="95" fill="url(#glow${k})"/><g filter="url(#soft${k})">`).replace(/<\/svg>$/, '</g></svg>');
  };
})();
