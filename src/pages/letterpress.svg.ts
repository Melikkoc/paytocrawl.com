// The three parts share one cached vector drawing. Stacking the outlines at
// build time keeps the extrusion independent of browser fonts and WebGL.
const letters = {
  P: 'M0 0H75Q144 0 144 64Q144 130 75 130H48V180H0ZM48 41V89H73Q96 89 96 65Q96 41 73 41Z',
  A: 'M0 180L64 0H117L181 180H130L120 149H59L49 180ZM71 110H108L90 53Z',
  Y: 'M0 0H54L86 67L118 0H171L110 113V180H62V113Z',
  T: 'M0 0H152V43H100V180H52V43H0Z',
  O: 'M0 90C0 36 40 -4 96 -4S192 36 192 90S152 184 96 184S0 144 0 90ZM49 90C49 119 68 139 96 139S143 119 143 90S124 41 96 41S49 61 49 90Z',
  C: 'M183 55L139 73C132 52 118 41 96 41C68 41 49 62 49 90S68 139 96 139Q129 139 140 107L184 124Q161 184 96 184C40 184 0 144 0 90S40 -4 96 -4Q161 -4 183 55Z',
  R: 'M0 0H79Q147 0 147 61Q147 101 114 116L158 180H102L65 124H48V180H0ZM48 41V84H77Q99 84 99 62Q99 41 77 41Z',
  W: 'M0 0H51L76 108L103 0H145L172 108L197 0H248L198 180H149L124 78L98 180H50Z',
  L: 'M0 0H48V137H134V180H0Z',
};

const outlines: [keyof typeof letters, number][] = [
  ['P',0], ['A',110], ['Y',241], ['T',423], ['O',569], ['C',769], ['R',962], ['A',1121], ['W',1246], ['L',1500],
];

const gradients = {
  pearl: ['#d3def3','#fcfdff','#c6d6f1','#b5ccff','#c2d0ee','#e9effb','#fafbff','#c4d2ec'],
  cobalt: ['#94eaff','#4c8cff','#143ffc','#204ff5','#153bea','#315fec','#101eb9','#4f9dff'],
  side: ['#edf4ff','#becfec','#b4c6ea','#85a4e7','#99add8','#b6c8e6','#ebf2ff','#c6d4ed'],
  edge: ['#518eff','#275cf6','#102bbb','#071c93','#102ed2','#072ba4','#0b1ea3','#366ad4'],
};

function gradient(id: string, colors: string[]) {
  const stops = colors.map((color,i) => '<stop offset="' + (i / (colors.length - 1)).toFixed(3) + '" stop-color="' + color + '"/>');
  return '<linearGradient id="' + id + '">' + stops.join('') + '</linearGradient>';
}

export function GET() {
  const body = outlines.map(([letter,x]) => '<path transform="translate(' + x + ')" d="' + letters[letter] + '"/>');
  const white = body.filter((_,i) => i !== 3 && i !== 4).join('');
  const blue = body.slice(3,5).join('');
  const depth = Array.from({length: 55}, (_,i) => '<use href="#layer" y="' + (55-i)*9 + '"/>').join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1634 504" fill-rule="evenodd">
    <defs>
      ${Object.entries(gradients).map(([id,colors]) => gradient(id,colors)).join('')}
      <linearGradient id="light" x2="0.07" y2="1">
        <stop stop-color="#fff" stop-opacity=".92"/>
        <stop offset=".45" stop-color="#fff" stop-opacity=".38"/>
        <stop offset=".9" stop-color="#d5e0f9" stop-opacity=".14"/>
        <stop offset="1" stop-color="#fff" stop-opacity=".37"/>
      </linearGradient>
      <linearGradient id="shine" x2=".8" y2=".6">
        <stop stop-color="#83f2ff" stop-opacity=".85"/>
        <stop offset=".43" stop-color="#36c8ff" stop-opacity=".08"/>
        <stop offset=".96" stop-color="#091189" stop-opacity=".27"/>
        <stop offset="1" stop-color="#228cff" stop-opacity=".31"/>
      </linearGradient>
      <linearGradient id="haze" x2="0" y2="1">
        <stop stop-color="#f6faff" stop-opacity=".91"/>
        <stop offset=".5" stop-color="#fff" stop-opacity=".03"/>
        <stop offset="1" stop-color="#7a90ba" stop-opacity=".16"/>
      </linearGradient>
      <g id="pearlFace">${white}</g>
      <g id="blueFace">${blue}</g>
      <g id="form"><use href="#pearlFace"/><use href="#blueFace"/></g>
      <g id="layer">
        <use href="#form" stroke="#f0fcff" stroke-width="2.5" opacity=".50"/>
        <use href="#pearlFace" fill="url(#side)"/>
        <use href="#blueFace" fill="url(#edge)"/>
        <use href="#form" fill="url(#haze)"/>
        <use href="#form" y="-3" fill="#192d81" opacity=".07"/>
        <use href="#form" y="-6" fill="#132764" opacity=".07"/>
      </g>
    </defs>
    <g transform="translate(0 10)" stroke-linejoin="round">
      ${depth}
      <use href="#layer"/>
      <use href="#form" y="-1" stroke-width="3" stroke="#f6feff" stroke-opacity=".85"/>
      <use href="#pearlFace" fill="url(#pearl)"/>
      <use href="#pearlFace" fill="url(#light)"/>
      <use href="#blueFace" fill="url(#cobalt)"/>
      <use href="#blueFace" fill="url(#shine)"/>
      <use href="#form" fill="none" stroke="#e5f6ff" stroke-width="2" opacity=".54"/>
    </g>
  </svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
