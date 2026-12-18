// Small line icons for the studio chrome. Paths are constant, never supplied by adapters.
const shapes = {
  layers:'M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17',
  search:'M16 16L21 21 M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 0 1 18 10.5Z',
  down:'M6 9L12 15L18 9',right:'M9 6L15 12L9 18',back:'M20 12H4M11 5L4 12L11 19',arrow:'M4 12H20M13 5L20 12L13 19',
  close:'M5 5L19 19M5 19L19 5',download:'M12 3V15M7 10L12 15L17 10M4 15V20H20V15',
  expand:'M3 9V3H9M21 15V21H15M9 9L3 3M15 15L21 21',
  screen:'M4 4H20Q22 4 22 6V16Q22 18 20 18H4Q2 18 2 16V6Q2 4 4 4ZM12 18V21M8 21H16',
  box:'M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22',
  foundation:'M4 3H10V10H3V4ZM14 3H20Q21 3 21 4V10H14ZM3 14H10V21H4Q3 21 3 20ZM14 14H21V20Q21 21 20 21H14Z',
  flow:'M3 3H10V10H3ZM14 14H21V21H14ZM6 10V14Q6 18 10 18H14',
  inspect:'M3 9V4Q3 3 4 3H9M15 3H20Q21 3 21 4V9M3 15V20Q3 21 4 21H9M10 10L21 14L16 16L14 21Z',
  audit:'M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6ZM8 12L11 15L16 9',
  history:'M3 4V10H9M3 10A9 9 0 1 1 5 18M12 7V12L16 14',
  list:'M8 5H21M8 12H21M8 19H21M3 5H4M3 12H4M3 19H4',
  moon:'M20.5 14A9 9 0 0 1 10 3A9.2 9.2 0 1 0 20.5 14Z',
  sun:'M17 12A5 5 0 1 1 7 12A5 5 0 0 1 17 12ZM12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M19 5L18 6M6 18L5 19',
  grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  check:'M4 12L9 17L20 6',copy:'M9 8H20V21H9ZM15 5V3H4V15H6',
  plus:'M12 5V19M5 12H19',minus:'M5 12H19',menu:'M3 6H21M3 12H21M3 18H21',
  help:'M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12M9 10C9 6 15 6 15 10C15 12 12 12 12 14 M12 17V17.1',
  code:'M7 7L2 12L7 17M17 7L22 12L17 17M14 3L10 21',
  fit:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15M8 8H16V16H8Z',
  dots:'M4 12H4.1M12 12H12.1M20 12H20.1'
};

export function icon(name, size = 18) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  for (const [key,value] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',
    fill:'none', stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round',
    'stroke-linejoin':'round','aria-hidden':true})) svg.setAttribute(key,value);
  const p = document.createElementNS(ns,'path');
  p.setAttribute('d',shapes[name]);
  svg.append(p);
  return svg;
}
