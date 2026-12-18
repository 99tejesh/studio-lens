// Synthetic, inert examples. Only trusted, local templates go through html().
// A control is drawn by the same function in the gallery and on a screen.
function html(markup) {
  const template = document.createElement('template');
  template.innerHTML = markup.trim();
  return template.content.firstElementChild;
}

const shapes = {
  mic: '<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-3 0h6"/>',
  wave: '<path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/>',
  send: '<path d="M3 10 21 3l-7 18-3-8-8-3Zm8 3L21 3"/>',
  listen: '<path d="M3 9h4l5-4v14l-5-4H3Zm13-1q4 4 0 8m3-11q6 7 0 14"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  book: '<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  spark: '<path d="M10 3Q9 12 2 13q7 1 8 9 1-8 9-9-8-1-9-10ZM19 2v6m-3-3h6"/>',
};

function icon(id, size = 18) {
  return `<svg aria-hidden="true" class="orb-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${shapes[id]}</svg>`;
}

// All illustrations are local vector shapes, with no external fonts or image requests.
function moon() {
  return `<svg class="orb-moon" viewBox="0 0 180 180" aria-hidden="true">
    <circle cx="90" cy="90" r="88" fill="#9A94EE"/>
    <path d="M100 3A88 88 0 0 1 100 177C30 162 30 18 100 3" fill="#F6EACD"/>
    <path d="M104 6A88 88 0 0 1 151 153Q107 184 79 150Q143 164 151 103Q160 32 104 6" fill="#E9D8B6"/>
    <g fill="#D8C4A1"><circle cx="85" cy="54" r="15"/><circle cx="99" cy="77" r="6"/>
    <circle cx="145" cy="98" r="12"/><circle cx="119" cy="131" r="8"/><circle cx="76" cy="121" r="5"/></g>
    <g fill="#7168CC"><circle cx="27" cy="94" r="10"/><circle cx="38" cy="65" r="5"/><circle cx="46" cy="128" r="6"/></g>
  </svg>`;
}

function cardArt(kind) {
  if (kind === 'sea') return `<svg viewBox="0 0 80 100" aria-hidden="true">
    <circle cx="51" cy="34" r="22" fill="#F7DF97"/>
    <path fill="#6AE0DA" d="M0 60Q22 79 41 60T81 60V100H0Z"/>
    <path fill="#4D9AFE" d="M0 76Q16 58 36 76T81 72V100H0Z"/>
    <path fill="#2568BA" d="M0 88Q20 78 41 88T81 85V100H0Z"/></svg>`;
  if (kind === 'land') return `<svg viewBox="0 0 80 100" aria-hidden="true">
    <circle cx="43" cy="33" r="20" fill="#FFE3A5"/>
    <path fill="#FC9877" d="M0 84 27 35 60 100H0Z"/><path fill="#FFCB93" d="M12 62 27 35 39 59 27 52 23 58 21 54Z"/>
    <path fill="#D45F74" d="M7 100 52 50 80 80V100Z"/><path fill="#F5B78F" d="M35 69 52 50 68 67 53 62 46 67 44 63Z"/></svg>`;
  return moon();
}

function course(kind = 'moon') {
  const [title, count] = kind === 'land' ? ['Mountains', 7] : kind === 'sea' ? ['The ocean', 5] : ['Our Moon', 8];
  return `<span class="orb-course-title">${title}<small>${count} lessons</small></span>${cardArt(kind)}`;
}

const examples = new Map([
  ['mic', state => icon(state === 'listening' ? 'wave' : 'mic', 24)],
  ['send', () => icon('send', 20)],
  ['listen', state => state === 'playing' ? icon('pause', 16) + 'Pause' : icon('listen', 17) + 'Listen'],
  ['search', () => icon('search', 17) + 'Search courses'],
  ['chapter', () => icon('book') + 'Chapter'],
  ['auto', () => 'Auto listen<span class="orb-switch"></span>'],
  ['progress', state => `<span>${state === 'complete' ? '8 of 8' : '3 of 8'} lessons</span>
    <strong>${state === 'complete' ? '100%' : '38%'}</strong><span class="orb-track"></span>`],
  ['language', () => '<span>English</span><span>Español</span>'],
  ['suggestion', () => icon('spark', 16) + 'Why does it glow?'],
  ['course', () => course()],
  ['answer', state => `<span class="orb-radio">${state === 'selected' ? icon('check', 12) : ''}</span>Sunlight`],
  ['next', () => 'Next question' + icon('arrow', 17)],
]);

function themeClass(theme) {
  return theme === 'light' ? 'orb-light' : 'orb-dark';
}

export function renderExample(id, state = 'idle', theme = 'dark') {
  const build = examples.get(id);
  if (!build) throw new RangeError('Unknown specimen');
  const element = html(`<span class="orb-control orb-${id} ${themeClass(theme)}">${build(state)}</span>`);
  element.dataset.studioId = id;
  element.dataset.state = state;
  return element;
}

function phases() {
  const views = [
    ['New moon', ''],
    ['First quarter', 'M0 -23A23 23 0 0 1 0 23Z'],
    ['Full moon', 'M0 -23A23 23 0 0 1 0 23A23 23 0 0 1 0 -23Z'],
    ['Last quarter', 'M0 -23A23 23 0 0 0 0 23Z'],
  ];
  return `<div class="orb-phases">${views.map(([label, path]) => `
    <div><svg width="52" height="52" viewBox="-26 -26 52 52" aria-hidden="true">
      <circle r="23" stroke="#A59CEF" fill="#4C467D"/>
      ${path ? `<path d="${path}" fill="#F6EACD"/>` : ''}
      <g fill="#322358" opacity=".17"><circle cx="11" cy="-7" r="5"/><circle cx="-10" cy="3" r="6"/>
      <circle cx="-2" cy="13" r="3"/><circle cx="-5" cy="-12" r="2"/></g>
    </svg>${label}</div>`).join('')}</div>`;
}

const lesson = () => `
  <div class="orb-sidebar">
    <i data-slot="chapter"></i>
    <div class="orb-subhead">Our Moon</div>
    <div class="orb-row">${icon('check',16)} Earth’s satellite</div>
    <div class="orb-row">${icon('check',16)} Spin and orbit</div>
    <div class="orb-row">${icon('check',16)} The lunar surface</div>
    <div class="orb-row orb-current">04　Moon phases</div>
    <div class="orb-row">05　Eclipses</div>
    <div class="orb-row">06　Ocean tides</div>
    <div class="orb-row">07　Gravity</div>
    <div class="orb-row">08　Lunar missions</div>
  </div>
  <div class="orb-lesson">
    <div class="orb-eyebrow">GEOGRAPHY　 /　 LESSON 04</div>
    <div class="orb-split"><div class="orb-title">Why does the Moon change shape?</div><i data-slot="listen"></i></div>
    ${phases()}
    <div class="orb-explain">The Sun lights up half of the Moon. As the Moon travels around Earth,
      we see different amounts of its sunlit half. We call these changing views <b>phases</b>.</div>
    <div class="orb-split orb-prompt"><i data-slot="suggestion"></i><i data-slot="auto"></i></div>
    <div class="orb-composer"><i data-slot="mic"></i><div>Ask about the Moon…</div><i data-slot="send"></i></div>
  </div>`;

const library = () => `
  <div class="orb-library">
    <div class="orb-split"><div class="orb-title">My learning</div><i data-slot="search"></i></div>
    <div class="orb-hero">
      <div class="orb-eyebrow">CONTINUE GEOGRAPHY</div>
      <div class="orb-title">The phases of the Moon</div>
      <i data-slot="progress"></i>
      <div class="orb-orbit"></div>${moon()}
    </div>
    <div class="orb-subhead">Explore courses</div>
    <div class="orb-course-grid">
      <i data-slot="course"></i>
      <span class="orb-control orb-course orb-land">${course('land')}</span>
      <span class="orb-control orb-course orb-sea">${course('sea')}</span>
      <span class="orb-browse">All courses ${icon('arrow',16)}</span>
    </div>
  </div>`;

const practice = () => `
  <div class="orb-practice">
    <div class="orb-exercise">
      <div class="orb-split"><div class="orb-eyebrow">QUESTION 01　 /　 05</div><i data-slot="listen"></i></div>
      <div class="orb-title">What makes the Moon shine?</div>
      <div class="orb-explain">Choose one answer.</div>
      <div class="orb-options">
        <i data-slot="answer"></i>
        ${['Heat', 'City lights', 'Clouds'].map(t => `<span class="orb-control orb-answer"><span class="orb-radio"></span>${t}</span>`).join('')}
      </div>
      <div class="orb-split"><div class="orb-speak"><i data-slot="mic"></i>Speak your answer</div><i data-slot="next"></i></div>
    </div>
    <div class="orb-practice-card">
      ${moon()}<div class="orb-eyebrow">GEOGRAPHY</div><div class="orb-title">Our Moon</div><i data-slot="progress"></i>
    </div>
  </div>`;

const screens = new Map([['lesson', lesson], ['library', library], ['practice', practice]]);

export function renderScreen(id, theme = 'dark') {
  const build = screens.get(id);
  if (!build) throw new RangeError('Unknown screen');
  const screen = html(`<div class="orb-screen ${themeClass(theme)}">
    <div class="orb-nav">
      <div class="orb-wordmark"><span></span>Orbit</div>
      ${[['library','Library'],['lesson','Lesson'],['practice','Practice']].map(([key, label]) =>
        `<span class="orb-nav-item${id === key ? ' orb-active' : ''}">${label}</span>`).join('')}
      <i data-slot="language"></i><span class="orb-avatar">R</span>
    </div>
    ${build()}
  </div>`);
  for (const slot of screen.querySelectorAll('[data-slot]')) {
    slot.replaceWith(renderExample(slot.dataset.slot, 'idle', theme));
  }
  return screen;
}
