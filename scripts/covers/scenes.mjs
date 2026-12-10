// Ảnh minh hoạ cho quán chưa có ảnh thật. Vẽ tay bằng SVG, không dùng ảnh của ai.
// Mỗi cảnh là hàm nhận bảng màu, trả SVG 600x400.

const W = 600;
const H = 400;
const wrap = (bg, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
  `<rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;

// Đốm trang trí nền.
const blobs = (c) =>
  `<circle cx="70" cy="60" r="90" fill="${c}" opacity=".5"/><circle cx="560" cy="350" r="120" fill="${c}" opacity=".45"/>` +
  `<circle cx="520" cy="70" r="26" fill="${c}" opacity=".7"/>`;
const table = (c, y = 320) => `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${c}"/><rect x="0" y="${y}" width="${W}" height="8" fill="#000" opacity=".06"/>`;
const beans = (x, y, c) =>
  [[0, 0, 20], [26, 8, -30], [10, 22, 60], [44, -6, 10]].map(([dx, dy, r]) =>
    `<g transform="translate(${x + dx} ${y + dy}) rotate(${r})"><ellipse rx="11" ry="7.5" fill="${c}"/><path d="M-9 0 Q0 -3 9 0" stroke="#00000055" stroke-width="2" fill="none"/></g>`).join('');
const steam = (x, y, c = '#ffffff') =>
  [0, 22, 44].map((d) => `<path d="M${x + d} ${y} q-12 -18 0 -34 q12 -16 0 -34" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`).join('');
const leaf = (x, y, s, r, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0 C20 -30 60 -30 80 0 C60 30 20 30 0 0Z" fill="${c}"/><path d="M0 0 L78 0" stroke="#00000022" stroke-width="3"/></g>`;
const plant = (x, y, p) =>
  `<rect x="${x - 26}" y="${y}" width="52" height="56" rx="8" fill="${p.accent}"/>` +
  leaf(x, y, 0.8, -110, p.leaf) + leaf(x, y, 0.9, -70, p.leaf) + leaf(x, y, 0.7, -150, p.leaf2) + leaf(x, y, 0.7, -30, p.leaf2);

export const scenes = {
  // Pour-over V60 và ly thuỷ tinh: specialty.
  pourover: (p) => wrap(p.bg, blobs(p.soft) + table(p.table) +
    `<rect x="230" y="220" width="140" height="100" rx="14" fill="#ffffff" opacity=".55"/>` +
    `<rect x="236" y="250" width="128" height="68" rx="10" fill="${p.coffee}"/>` +
    `<rect x="220" y="205" width="160" height="16" rx="8" fill="${p.ink}"/>` +
    `<path d="M215 120 L385 120 L330 205 L270 205 Z" fill="${p.main}"/>` +
    `<path d="M235 132 L365 132" stroke="#ffffff" stroke-width="5" opacity=".6"/>` +
    `<path d="M385 140 q40 0 36 30 q-4 24 -40 20" stroke="${p.main}" stroke-width="12" fill="none"/>` +
    `<path d="M150 70 q40 -20 70 30" stroke="${p.ink}" stroke-width="14" fill="none" stroke-linecap="round"/>` +
    `<path d="M80 90 h80 v70 h-80z" fill="${p.ink}" transform="rotate(-18 120 120)"/>` +
    `<path d="M300 205 v40" stroke="${p.coffee}" stroke-width="5" opacity=".8"/>` +
    beans(430, 300, p.coffee) + beans(120, 305, p.coffee)),

  // Phin trên ly: cà phê truyền thống.
  phin: (p) => wrap(p.bg, blobs(p.soft) + table(p.table) +
    `<path d="M230 200 L370 200 L355 318 L245 318 Z" fill="#ffffff" opacity=".6"/>` +
    `<path d="M240 250 L360 250 L355 318 L245 318 Z" fill="${p.coffee}"/>` +
    `<path d="M244 236 L356 236 L360 250 L240 250 Z" fill="#f3e3c8"/>` +
    `<ellipse cx="300" cy="200" rx="95" ry="14" fill="${p.metal}"/>` +
    `<path d="M245 110 L355 110 L345 196 L255 196 Z" fill="${p.metal}"/>` +
    `<path d="M255 120 L345 120" stroke="#ffffff" stroke-width="6" opacity=".7"/>` +
    `<ellipse cx="300" cy="104" rx="62" ry="12" fill="${p.metal}"/><rect x="288" y="80" width="24" height="22" rx="6" fill="${p.metal}"/>` +
    `<path d="M300 200 v34" stroke="${p.coffee}" stroke-width="6" stroke-dasharray="6 6"/>` +
    steam(270, 70) + plant(500, 264, p) + beans(110, 300, p.coffee)),

  // Cà phê trứng: tách sứ, lớp kem vàng.
  egg: (p) => wrap(p.bg, blobs(p.soft) + table(p.table) +
    `<ellipse cx="300" cy="312" rx="150" ry="24" fill="#ffffff"/><ellipse cx="300" cy="306" rx="120" ry="16" fill="${p.soft}"/>` +
    `<path d="M200 200 Q200 310 300 310 Q400 310 400 200 Z" fill="#ffffff"/>` +
    `<path d="M398 220 q58 0 50 40 q-8 30 -62 22" stroke="#ffffff" stroke-width="16" fill="none"/>` +
    `<ellipse cx="300" cy="200" rx="100" ry="22" fill="#f7d77a"/>` +
    `<path d="M240 196 q30 -18 60 0 q30 18 60 0" stroke="#e9b949" stroke-width="6" fill="none"/>` +
    `<circle cx="300" cy="196" r="6" fill="${p.coffee}"/>` +
    `<path d="M200 230 Q200 300 300 304" stroke="${p.main}" stroke-width="8" fill="none" opacity=".5"/>` +
    steam(270, 165) +
    `<g transform="translate(110 250)"><ellipse rx="34" ry="44" fill="#fff6e0"/><ellipse rx="34" ry="44" fill="none" stroke="#e8d9b8" stroke-width="4"/></g>`),

  // Ly nhựa đá, ống hút: đồ uống mang đi, quán chuỗi.
  iced: (p) => wrap(p.bg, blobs(p.soft) + table(p.table) +
    `<path d="M225 120 L375 120 L355 320 L245 320 Z" fill="#ffffff" opacity=".7"/>` +
    `<path d="M233 190 L367 190 L355 320 L245 320 Z" fill="${p.coffee}"/>` +
    `<path d="M235 170 L365 170 L367 190 L233 190 Z" fill="#f3e3c8"/>` +
    [[260, 220], [320, 240], [285, 270], [335, 290]].map(([x, y]) => `<rect x="${x}" y="${y}" width="30" height="30" rx="6" fill="#ffffff" opacity=".45"/>`).join('') +
    `<rect x="215" y="105" width="170" height="22" rx="11" fill="${p.main}"/>` +
    `<path d="M320 110 L360 30" stroke="${p.accent}" stroke-width="12" stroke-linecap="round"/>` +
    `<circle cx="300" cy="245" r="26" fill="${p.main}" opacity=".9"/><path d="M290 245 l8 8 l14 -16" stroke="#fff" stroke-width="5" fill="none"/>` +
    plant(110, 264, p) + `<rect x="440" y="250" width="70" height="70" rx="10" fill="${p.accent}" opacity=".7"/>`),

  // Trà, ấm và chén.
  tea: (p) => wrap(p.bg, blobs(p.soft) + table(p.table) +
    `<ellipse cx="260" cy="250" rx="100" ry="80" fill="${p.main}"/>` +
    `<rect x="215" y="160" width="90" height="16" rx="8" fill="${p.ink}"/><circle cx="260" cy="150" r="12" fill="${p.ink}"/>` +
    `<path d="M160 230 q-50 -10 -60 -50" stroke="${p.main}" stroke-width="20" fill="none" stroke-linecap="round"/>` +
    `<path d="M355 210 q50 0 45 45 q-5 35 -50 35" stroke="${p.ink}" stroke-width="12" fill="none"/>` +
    `<path d="M190 250 h140" stroke="#ffffff" stroke-width="8" opacity=".5"/>` +
    [[420, 290], [500, 290]].map(([x, y]) => `<path d="M${x - 32} ${y - 40} h64 l-8 48 h-48z" fill="#ffffff"/><ellipse cx="${x}" cy="${y - 40}" rx="32" ry="7" fill="${p.leaf}"/>`).join('') +
    leaf(80, 300, 0.7, -40, p.leaf) + leaf(95, 305, 0.6, -80, p.leaf2) + steam(410, 220)),

  // Mặt tiền nhà phố có mái hiên.
  storefront: (p) => wrap(p.sky, `<circle cx="500" cy="80" r="40" fill="#fff4c2"/>` +
    `<rect x="120" y="60" width="360" height="300" fill="${p.wall}"/>` +
    `<rect x="160" y="90" width="70" height="80" rx="6" fill="${p.window}"/><rect x="370" y="90" width="70" height="80" rx="6" fill="${p.window}"/>` +
    `<path d="M160 130 h70 M195 90 v80 M370 130 h70 M405 90 v80" stroke="${p.wall}" stroke-width="5"/>` +
    `<rect x="250" y="95" width="100" height="70" rx="6" fill="${p.ink}"/><circle cx="300" cy="130" r="20" fill="${p.accent}"/>` +
    `<path d="M120 200 h360 l-20 50 h-320 z" fill="${p.main}"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${140 + i * 40} 250 q20 20 40 0" fill="${i % 2 ? p.main : '#ffffff'}"/>`).join('') +
    `<rect x="170" y="270" width="260" height="90" fill="${p.window}"/><rect x="270" y="270" width="60" height="90" fill="${p.ink}"/>` +
    `<rect x="0" y="360" width="${W}" height="40" fill="${p.table}"/>` + plant(110, 300, p) + plant(490, 300, p)),

  // Ngõ nhỏ: tường hai bên, dây điện, đèn lồng.
  alley: (p) => wrap(p.sky,
    `<path d="M0 0 L230 80 L230 330 L0 400 Z" fill="${p.wall}"/><path d="M600 0 L370 80 L370 330 L600 400 Z" fill="${p.main}"/>` +
    `<path d="M230 330 L370 330 L600 400 L0 400 Z" fill="${p.table}"/>` +
    `<rect x="250" y="200" width="100" height="130" fill="${p.ink}"/><rect x="262" y="214" width="76" height="60" fill="${p.window}"/>` +
    `<path d="M0 60 Q300 160 600 50 M0 90 Q300 190 600 80" stroke="${p.ink}" stroke-width="3" fill="none"/>` +
    [[150, 125], [300, 160], [450, 120]].map(([x, y]) => `<line x1="${x}" y1="${y - 20}" x2="${x}" y2="${y}" stroke="${p.ink}" stroke-width="3"/><ellipse cx="${x}" cy="${y + 22}" rx="20" ry="26" fill="${p.accent}"/><rect x="${x - 10}" y="${y - 4}" width="20" height="6" fill="${p.ink}"/>`).join('') +
    `<path d="M60 230 l60 -12 v70 l-60 14z" fill="${p.window}"/><path d="M540 230 l-60 -12 v70 l60 14z" fill="${p.window}"/>` +
    `<path d="M285 300 h30 v-20 h-30z" fill="${p.accent}"/><circle cx="300" cy="245" r="10" fill="#fff4c2"/>`),

  // Vỉa hè: ghế nhựa thấp, ô che.
  terrace: (p) => wrap(p.sky, `<circle cx="480" cy="90" r="46" fill="#fff4c2"/>` +
    `<rect x="0" y="250" width="${W}" height="150" fill="${p.table}"/>` +
    `<path d="M300 70 L460 150 L140 150 Z" fill="${p.main}"/><path d="M220 110 L300 150 M380 110 L300 150" stroke="#ffffff" stroke-width="5" opacity=".5"/>` +
    `<line x1="300" y1="150" x2="300" y2="300" stroke="${p.ink}" stroke-width="8"/>` +
    `<rect x="230" y="260" width="140" height="18" rx="6" fill="${p.accent}"/><rect x="245" y="276" width="10" height="50" fill="${p.accent}"/><rect x="345" y="276" width="10" height="50" fill="${p.accent}"/>` +
    [[140, 300], [460, 300], [200, 340], [410, 345]].map(([x, y], i) => `<rect x="${x - 28}" y="${y - 10}" width="56" height="12" rx="4" fill="${i % 2 ? p.stool : p.stool2}"/><path d="M${x - 24} ${y} l-6 34 M${x + 24} ${y} l6 34" stroke="${i % 2 ? p.stool : p.stool2}" stroke-width="7"/>`).join('') +
    `<path d="M270 255 h24 v-24 h-24z M310 255 h24 v-30 h-24z" fill="#ffffff"/><rect x="274" y="236" width="16" height="16" fill="${p.coffee}"/><rect x="314" y="232" width="16" height="20" fill="${p.coffee}"/>` +
    leaf(40, 250, 1.1, -70, p.leaf) + leaf(40, 250, 1, -110, p.leaf2) + leaf(560, 250, 1.1, -110, p.leaf) + leaf(560, 250, 1, -70, p.leaf2)),

  // Bàn làm việc: laptop, cà phê, sổ.
  work: (p) => wrap(p.bg, blobs(p.soft) + table(p.table, 290) +
    `<path d="M170 120 h220 a10 10 0 0 1 10 10 v150 h-240 v-150 a10 10 0 0 1 10 -10z" fill="${p.ink}"/>` +
    `<rect x="180" y="132" width="200" height="138" rx="4" fill="${p.window}"/>` +
    `<rect x="200" y="155" width="110" height="10" rx="5" fill="#ffffff" opacity=".8"/><rect x="200" y="178" width="150" height="10" rx="5" fill="#ffffff" opacity=".6"/><rect x="200" y="201" width="90" height="10" rx="5" fill="#ffffff" opacity=".6"/>` +
    `<path d="M130 280 h300 l-20 22 h-260z" fill="${p.metal}"/>` +
    `<path d="M445 220 h60 l-6 70 h-48z" fill="#ffffff"/><path d="M505 236 q26 0 22 22 q-4 18 -26 16" stroke="#ffffff" stroke-width="9" fill="none"/><ellipse cx="475" cy="222" rx="30" ry="6" fill="${p.coffee}"/>` +
    steam(458, 200) + `<rect x="40" y="262" width="90" height="34" rx="4" fill="${p.accent}" transform="rotate(-8 85 280)"/>` + plant(90, 190, p)),

  // Bát phở, đũa: quán ăn.
  bowl: (p) => wrap(p.bg, blobs(p.soft) + table(p.table) +
    `<path d="M150 200 Q150 330 300 330 Q450 330 450 200 Z" fill="#ffffff"/>` +
    `<path d="M160 230 Q300 260 440 230" stroke="${p.main}" stroke-width="10" fill="none"/>` +
    `<ellipse cx="300" cy="200" rx="150" ry="34" fill="#f2c27b"/>` +
    `<path d="M190 198 q30 -14 60 0 t60 0 t60 0 t40 0" stroke="#fff3d6" stroke-width="7" fill="none"/>` +
    `<ellipse cx="260" cy="192" rx="34" ry="12" fill="#a0522d"/><ellipse cx="330" cy="198" rx="30" ry="10" fill="#8b4513"/>` +
    leaf(350, 186, 0.35, -20, p.leaf) + leaf(220, 196, 0.3, 200, p.leaf) + `<circle cx="300" cy="186" r="7" fill="#e04b3a"/>` +
    `<path d="M380 60 L270 190 M405 70 L290 196" stroke="${p.ink}" stroke-width="9" stroke-linecap="round"/>` + steam(250, 150)),

  // Đĩa và ly vang: nhà hàng.
  plate: (p) => wrap(p.bg, blobs(p.soft) + table(p.table, 300) +
    `<ellipse cx="270" cy="290" rx="140" ry="44" fill="#ffffff"/><ellipse cx="270" cy="286" rx="96" ry="28" fill="${p.soft}"/>` +
    `<ellipse cx="255" cy="278" rx="50" ry="16" fill="${p.accent}"/>` + leaf(280, 270, 0.4, -30, p.leaf) + leaf(240, 272, 0.35, 190, p.leaf2) +
    `<path d="M430 120 h60 q0 70 -30 80 q-30 -10 -30 -80z" fill="#ffffff" opacity=".8"/><path d="M432 150 h56 q-4 44 -28 50 q-24 -6 -28 -50z" fill="${p.main}"/>` +
    `<line x1="460" y1="200" x2="460" y2="290" stroke="#ffffff" stroke-width="6"/><ellipse cx="460" cy="292" rx="30" ry="7" fill="#ffffff"/>` +
    `<path d="M110 220 v100 M95 220 v30 q15 15 30 0 v-30" stroke="${p.metal}" stroke-width="7" fill="none"/>` +
    `<circle cx="140" cy="90" r="26" fill="#fff4c2"/><path d="M140 116 v30" stroke="${p.ink}" stroke-width="3"/>`),

  // Ly bia: quán bar.
  beer: (p) => wrap(p.bg, blobs(p.soft) + table(p.table) +
    [[220, 0], [370, 16]].map(([x, dy]) =>
      `<path d="M${x - 55} ${140 + dy} h110 l-10 180 h-90z" fill="#f2b33d"/><path d="M${x - 55} ${140 + dy} h110 l-2 30 h-106z" fill="#ffffff"/>` +
      `<circle cx="${x - 40}" cy="${132 + dy}" r="20" fill="#ffffff"/><circle cx="${x}" cy="${126 + dy}" r="24" fill="#ffffff"/><circle cx="${x + 38}" cy="${134 + dy}" r="18" fill="#ffffff"/>` +
      `<path d="M${x + 55} ${190 + dy} q40 0 36 40 q-4 34 -40 30" stroke="#ffffff" stroke-width="12" fill="none" opacity=".8"/>` +
      `<path d="M${x - 30} ${200 + dy} v90" stroke="#ffffff" stroke-width="8" opacity=".4"/>`).join('') +
    [[120, 80], [480, 70], [540, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${p.accent}"/>`).join('')),

  // Kem ốc quế: quán tráng miệng.
  dessert: (p) => wrap(p.bg, blobs(p.soft) + table(p.table) +
    `<path d="M250 200 L300 330 L350 200 Z" fill="#e3a857"/><path d="M262 220 l60 40 M276 250 l40 30 M338 220 l-60 40 M324 250 l-40 30" stroke="#c4873a" stroke-width="4"/>` +
    `<circle cx="300" cy="180" r="56" fill="${p.accent}"/><circle cx="265" cy="150" r="44" fill="#fff6e0"/><circle cx="335" cy="148" r="44" fill="${p.main}"/>` +
    `<circle cx="300" cy="104" r="14" fill="#e04b3a"/><path d="M300 92 q6 -20 20 -24" stroke="${p.leaf}" stroke-width="4" fill="none"/>` +
    [[200, 120], [420, 110], [180, 230], [430, 240]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="14" height="6" rx="3" fill="${i % 2 ? p.main : p.accent}" transform="rotate(${i * 40} ${x} ${y})"/>`).join('')),

  // Hoàng hôn trên cầu sắt bên sông.
  sunset: (p) => wrap(p.sunsetTop,
    `<rect y="200" width="${W}" height="200" fill="${p.sunsetBottom}"/><circle cx="300" cy="230" r="70" fill="#ffd36e"/>` +
    `<rect y="250" width="${W}" height="150" fill="${p.water}"/>` +
    [270, 290, 310, 330].map((y, i) => `<rect x="${230 + i * 12}" y="${y}" width="${140 - i * 24}" height="5" rx="2" fill="#ffd36e" opacity=".6"/>`).join('') +
    `<rect y="236" width="${W}" height="14" fill="${p.ink}"/>` +
    [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 120} 236 L${i * 120 + 60} 170 L${i * 120 + 120} 236" stroke="${p.ink}" stroke-width="8" fill="none"/><path d="M${i * 120 + 30} 236 L${i * 120 + 60} 200 L${i * 120 + 90} 236" stroke="${p.ink}" stroke-width="5" fill="none"/>`).join('') +
    `<rect y="170" width="${W}" height="6" fill="${p.ink}"/>` +
    [0, 1, 2, 3, 4].map((i) => `<rect x="${i * 130 + 50}" y="250" width="16" height="150" fill="${p.ink}"/>`).join('') +
    `<path d="M120 90 q10 -8 20 0 q10 -8 20 0 M420 60 q8 -6 16 0 q8 -6 16 0" stroke="${p.ink}" stroke-width="3" fill="none"/>`),

  // Bình minh trên biển.
  sunrise: (p) => wrap(p.sky,
    `<circle cx="300" cy="230" r="80" fill="#ffcf73"/><rect y="230" width="${W}" height="170" fill="${p.water}"/>` +
    [250, 275, 300].map((y, i) => `<path d="M${120 + i * 40} ${y} q30 -10 60 0 t60 0 t60 0 t60 0" stroke="#ffffff" stroke-width="5" fill="none" opacity=".6"/>`).join('') +
    `<path d="M0 340 Q200 300 400 340 T${W} 330 V400 H0Z" fill="#f4dba5"/>` +
    `<path d="M80 340 q-10 -90 30 -170" stroke="${p.ink}" stroke-width="10" fill="none"/>` +
    leaf(110, 170, 1, -150, p.leaf) + leaf(110, 170, 1, -30, p.leaf) + leaf(110, 170, 0.9, -90, p.leaf2) + leaf(110, 170, 0.9, 160, p.leaf2) +
    `<path d="M430 120 q10 -8 20 0 q10 -8 20 0 M480 90 q8 -6 16 0 q8 -6 16 0" stroke="${p.ink}" stroke-width="3" fill="none"/>`),
};

// Hai bảng màu cho mỗi cảnh: kem ấm và xanh nhạt (hợp màu chủ đạo của app).
export const palettes = {
  a: {
    bg: '#FBEFD9', soft: '#F5DDB4', table: '#D9A86C', main: '#E07A5F', ink: '#3D2C2E', coffee: '#5B3A29', accent: '#F2B705',
    metal: '#9AA5B1', leaf: '#5E9E6E', leaf2: '#87BF8E', sky: '#FFE3C2', wall: '#F6C99B', window: '#9CC9E8',
    stool: '#E04B3A', stool2: '#2F80ED', sunsetTop: '#FF9F6E', sunsetBottom: '#FFC27A', water: '#E67E5A',
  },
  b: {
    bg: '#EAF3FF', soft: '#D3E6FF', table: '#B9CBE3', main: '#2F80ED', ink: '#13233A', coffee: '#6B4226', accent: '#F2B705',
    metal: '#7D8FA6', leaf: '#3F8F5E', leaf2: '#7CC08F', sky: '#CFE6FF', wall: '#F3E9DC', window: '#7FB3E8',
    stool: '#2F80ED', stool2: '#E04B3A', sunsetTop: '#7B6CF6', sunsetBottom: '#F59E8B', water: '#5A6FD8',
  },
};
