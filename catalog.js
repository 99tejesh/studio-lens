// Synthetic fixtures for a fictional learning app. Replace the entire catalog
// and its preview renderers together when embedding the studio.
const build = 'demo-v2';

const screens = [
  { id: 'lesson', name: 'Moon lesson', description: 'Explore the phases of the Moon and ask a question.' },
  { id: 'library', name: 'Course library', description: 'Find a course and pick up where you left off.' },
  { id: 'practice', name: 'Practice quiz', description: 'Test your understanding of the lunar cycle.' },
];

const tokens = [
  { id: 'accent', name: 'Primary action', group: 'Colour', value: '#6251ED', approved: true },
  { id: 'on-accent', name: 'On primary', group: 'Colour', value: '#FFFFFF', approved: true },
  { id: 'night', name: 'Night canvas', group: 'Colour', value: '#101729', approved: true },
  { id: 'day', name: 'Day canvas', group: 'Colour', value: '#F5F7FD', approved: true },
  { id: 'surface', name: 'Night surface', group: 'Colour', value: '#1E2940', approved: true },
  { id: 'title', name: 'Course title', group: 'Typography', value: '16px / 650', approved: true },
  { id: 'body', name: 'Body', group: 'Typography', value: '14px / 400', approved: true },
  { id: 'label', name: 'Control label', group: 'Typography', value: '14px / 600', approved: true },
  { id: 'caption', name: 'Caption', group: 'Typography', value: '12px / 400', approved: false },
  { id: 'compact', name: 'Compact label', group: 'Typography', value: '13px / 600', approved: true },
  { id: 'inline', name: 'Icon to label', group: 'Spacing', value: '8px', approved: true },
  { id: 'inset', name: 'Search inset', group: 'Spacing', value: '13px', approved: true },
  { id: 'gutter', name: 'Card inset', group: 'Spacing', value: '15px', approved: true },
  { id: 'gap', name: 'Control gap', group: 'Spacing', value: '12px', approved: true },
  { id: 'small', name: 'Progress track', group: 'Radius', value: '4px', approved: true },
  { id: 'medium', name: 'Input', group: 'Radius', value: '12px', approved: true },
  { id: 'large', name: 'Voice action', group: 'Radius', value: '16px', approved: true },
  { id: 'pill', name: 'Pill', group: 'Radius', value: '18px', approved: true },
];

const components = [
  {
    id: 'mic', name: 'Microphone button', category: 'Voice controls',
    purpose: 'Lets a learner ask a question by voice.',
    aliases: ['microphone', 'voice input', 'record', 'speak', 'talk'],
    states: ['idle', 'listening', 'disabled'],
    guidelines: [
      'Centre the 24px icon in a 56px button with 16px corners.',
      'Start listening only after an explicit action. Show how to stop.',
      'Keep typing available if microphone access is denied.',
    ],
    tokenIds: ['accent', 'on-accent', 'large'],
  },
  {
    id: 'send', name: 'Send message', category: 'Chat controls',
    purpose: 'Submits the question in the message field.',
    aliases: ['submit', 'chat', 'ask', 'paper plane'],
    states: ['idle', 'disabled'],
    guidelines: ['Disable the action when the field is blank.', 'Keep the draft if sending fails.'],
    tokenIds: ['surface'],
  },
  {
    id: 'listen', name: 'Listen to reply', category: 'Voice controls',
    purpose: 'Reads an explanation aloud on demand.',
    aliases: ['audio', 'read aloud', 'speaker', 'playback'],
    states: ['idle', 'playing'],
    guidelines: ['Keep playback controls beside the explanation.', 'Offer a way to stop playback at any time.'],
    tokenIds: ['label', 'pill', 'surface'],
  },
  {
    id: 'search', name: 'Course search', category: 'Search fields',
    purpose: 'Filters the library by course name.',
    aliases: ['find', 'filter', 'subject', 'input'],
    states: ['idle', 'focused'],
    guidelines: ['Use a persistent accessible label.', 'Keep the query visible when no courses match.'],
    tokenIds: ['body', 'medium', 'inset'],
  },
  {
    id: 'chapter', name: 'Chapter tab', category: 'Navigation',
    purpose: 'Opens the outline for the current lesson.',
    aliases: ['book', 'contents', 'topics', 'outline'],
    states: ['idle', 'selected'],
    guidelines: ['Show which panel is active.', 'Keep the learner’s place when switching tabs.'],
    tokenIds: ['label', 'inline', 'accent'],
  },
  {
    id: 'auto', name: 'Auto listen', category: 'Voice controls',
    purpose: 'Controls whether replies play automatically.',
    aliases: ['toggle', 'switch', 'automatic playback'],
    states: ['idle', 'on'],
    guidelines: ['Default to silent playback in shared spaces.', 'Make the switch state clear without relying on colour.'],
    tokenIds: ['compact', 'medium', 'gap', 'accent'],
  },
  {
    id: 'progress', name: 'Progress bar', category: 'Progress indicators',
    purpose: 'Shows how much of an activity is complete.',
    aliases: ['completion', 'status', 'percent', 'tracker'],
    states: ['idle', 'complete'],
    guidelines: ['Name the units of progress.', 'Include a text equivalent for the filled bar.'],
    tokenIds: ['compact', 'small'],
  },
  {
    id: 'language', name: 'Language switcher', category: 'Preferences',
    purpose: 'Lets a learner choose a language for the interface.',
    aliases: ['locale', 'translate', 'language toggle'],
    states: ['idle', 'alternate'],
    guidelines: ['Show the active language.', 'Preserve the current activity when the language changes.'],
    tokenIds: ['on-accent', 'accent', 'pill'],
  },
  {
    id: 'suggestion', name: 'Suggested question', category: 'Chat controls',
    purpose: 'Gives a learner a starting point for a question.',
    aliases: ['prompt', 'chip', 'starter', 'hint'],
    states: ['idle', 'selected'],
    guidelines: ['Relate the suggestion to the lesson.', 'Let learners edit the question before sending.'],
    tokenIds: ['inline', 'pill', 'surface'],
  },
  {
    id: 'course', name: 'Course tile', category: 'Navigation',
    purpose: 'Opens a course from the library.',
    aliases: ['subject card', 'library', 'resume'],
    states: ['idle'],
    guidelines: ['Lead with the course name.', 'Make the whole tile one clear destination.'],
    tokenIds: ['title', 'gutter', 'caption'],
  },
  {
    id: 'answer', name: 'Answer option', category: 'Practice',
    purpose: 'Selects one possible answer to a quiz question.',
    aliases: ['choice', 'multiple choice', 'radio', 'quiz'],
    states: ['idle', 'selected'],
    guidelines: ['Make the entire row selectable.', 'Distinguish a selected answer from a correct answer.'],
    tokenIds: ['label', 'medium', 'gap', 'accent'],
  },
  {
    id: 'next', name: 'Next question', category: 'Practice',
    purpose: 'Moves the learner forward in a quiz.',
    aliases: ['continue', 'advance', 'next button'],
    states: ['idle', 'disabled'],
    guidelines: ['Explain any action needed to continue.', 'On the last question, name the outcome of the final action.'],
    tokenIds: ['label', 'accent', 'on-accent', 'medium'],
  },
].map(component => ({ ...component, source: 'previews.js · renderExample' }));

// These relationships describe only the included demonstration screens.
const visibleControls = {
  lesson: ['mic', 'send', 'listen', 'chapter', 'auto', 'language', 'suggestion'],
  library: ['search', 'progress', 'language', 'course'],
  practice: ['mic', 'listen', 'progress', 'language', 'answer', 'next'],
};
const placements = Object.entries(visibleControls).flatMap(([screenId, controls]) =>
  controls.map(controlId => ({ controlId, screenId, build, proof: 'rendered', targetId: controlId })),
);

const flows = [
  {
    id: 'ask', name: 'Ask about the Moon', goal: 'Find a lesson and hear an answer.',
    steps: [
      { screenId: 'library', controlId: 'search', label: 'Find the course' },
      { screenId: 'library', controlId: 'course', label: 'Open the course' },
      { screenId: 'lesson', controlId: 'mic', label: 'Ask a question' },
      { screenId: 'lesson', controlId: 'listen', label: 'Hear the answer' },
    ],
  },
  {
    id: 'explore', name: 'Explore a chapter', goal: 'Turn a suggested question into a conversation.',
    steps: [
      { screenId: 'lesson', controlId: 'chapter', label: 'Review the chapter' },
      { screenId: 'lesson', controlId: 'suggestion', label: 'Choose a question' },
      { screenId: 'lesson', controlId: 'send', label: 'Send the question' },
    ],
  },
  {
    id: 'quiz', name: 'Practise a concept', goal: 'Answer a question and track progress.',
    steps: [
      { screenId: 'practice', controlId: 'answer', label: 'Choose an answer' },
      { screenId: 'practice', controlId: 'next', label: 'Go to the next question' },
      { screenId: 'practice', controlId: 'progress', label: 'Check progress' },
    ],
  },
];

const issues = [
  { id: 'voice-cue', title: 'Listening feedback', detail: 'Can a learner tell when listening starts and stops without relying on colour?', controlId: 'mic', severity: 'Review' },
  { id: 'search-focus', title: 'Search focus', detail: 'Check that keyboard focus stays visible in both themes.', controlId: 'search', severity: 'Review' },
  { id: 'quiz-scale', title: 'Progress labels', detail: 'Check that each bar names the unit it measures, such as lessons or questions.', controlId: 'progress', severity: 'Info' },
];

const changes = [
  { id: 'mic-states', title: 'Voice states', detail: 'Added listening and disabled examples for the microphone.', version: build, controlId: 'mic' },
  { id: 'answer-states', title: 'Answer selection', detail: 'Added the selected appearance for quiz answers.', version: build, controlId: 'answer' },
  { id: 'first-search', title: 'Library search', detail: 'Introduced the course search field and its focus example.', version: 'demo-v1', controlId: 'search' },
];

export const demoCatalog = {
  name: 'Orbit', build, sample: true, components, screens, placements, tokens, flows, issues, changes,
};
