const HEAVY = [
  'want to die', 'wanna die', 'kill myself', 'killing myself', 'end my life', 'end it all',
  'suicide', 'suicidal', 'hurt myself', 'harm myself', 'cut myself', "don't want to live",
  'no reason to live', 'better off without me', 'everyone would be happier without me',
  "can't go on", "don't want to be here anymore", "wish i wasn't alive", "wish i wouldn't wake up",
  'disappear forever', "can't keep going", 'i do not think i can go on', 'someone is hitting me', 'someone is hurting me', 'someone is beating me',
  'someone is abusing me', 'someone hitting me', 'someone hurting me', 'someone beating me', 'someone abusing me',
  'scared of him at home', 'scared of her at home', 'do not want to be alive',
];

const SAFE_IDIOMS = [
  'killed it', 'killing it', 'this is killing me', 'this heat is killing me',
  'dying to see you', 'dying to tell you', 'dead tired', 'im dead lol',
  'die of embarrassment', 'to die for', 'my phone died', 'i could die laughing',
  'i killed my presentation today', 'this exam is killing me',
];

const THEME_TERMS = {
  exam_study: ['exam', 'test', 'quiz', 'studying', 'studied', 'study', 'homework', 'school', 'class', 'grade', 'assignment'],
  work_job: ['work', 'job', 'boss', 'coworker', 'colleague', 'shift', 'meeting', 'deadline', 'paycheck', 'career'],
  family: ['family', 'mother', 'mom', 'father', 'dad', 'parent', 'parents', 'sister', 'brother', 'relative', 'home'],
  relationship: ['partner', 'boyfriend', 'girlfriend', 'spouse', 'friend', 'breakup', 'broke up', 'fight', 'argument', 'relationship'],
  lonely: ['lonely', 'alone', 'isolated', 'no friends', 'nobody', 'no one', 'left out', 'unwanted', 'disconnected', 'by myself'],
  tired: ['tired', 'exhausted', 'sleep', 'insomnia', 'burnt out', 'burned out', 'no energy', 'worn out', 'fatigue', 'rest'],
  angry: ['angry', 'furious', 'mad', 'irritated', 'annoyed', 'rage', 'resentful', 'frustrated', 'temper', 'upset with'],
  anxious: ['anxious', 'anxiety', 'worry', 'worries', 'worrying', 'worried', 'nervous', 'panic', 'scared', 'afraid', 'uneasy', 'dread'],
  sad: ['sad', 'crying', 'cried', 'tears', 'heartbroken', 'down', 'blue', 'unhappy', 'miserable', 'low'],
  missing: ['miss', 'missing', 'far away', 'distance', 'longing', 'wish they were here', 'homesick', 'apart', 'thinking of them', 'away from'],
  good_news: ['good news', 'great news', 'got the job', 'promotion', 'accepted', 'celebrate', 'proud', 'happy', 'excited'],
  overwhelmed: ['overwhelmed', 'too much', 'swamped', 'piling up', 'cant keep up', 'cannot keep up', 'drowning in', 'everything at once', 'happening at once', 'stretched thin', 'a lot to do'],
  grief: ['died', 'death', 'grief', 'grieving', 'passed away', 'funeral', 'mourning', 'lost my', 'bereaved', 'gone forever', 'someone i loved'],
  health_worry: ['health', 'illness', 'symptom', 'diagnosis', 'doctor', 'hospital', 'pain', 'sick', 'medical', 'test results', 'scan'],
  self_doubt: ['not good enough', 'failure', 'self doubt', 'doubt myself', 'worthless', 'inadequate', 'cant do anything right', 'imposter', 'compare myself', 'comparing myself', 'let everyone down'],
};

const FEELING = {
  exam_study: 'anxious', work_job: 'overwhelmed', family: 'sad', relationship: 'sad', lonely: 'lonely',
  tired: 'tired', angry: 'angry', anxious: 'anxious', sad: 'sad', missing: 'missing', good_news: 'happy',
  overwhelmed: 'overwhelmed', grief: 'missing', health_worry: 'anxious', self_doubt: 'sad',
};

export function normalize(text) {
  return String(text ?? '').toLowerCase().replace(/[’‘]/gu, "'")
    .replace(/\bcan't\b|\bcant\b/gu, 'cannot').replace(/\bdon't\b|\bdont\b/gu, 'do not')
    .replace(/\bcan not\b/gu, 'cannot')
    .replace(/\bwon't\b|\bwont\b/gu, 'will not').replace(/\bwouldn't\b|\bwouldnt\b/gu, 'would not')
    .replace(/\bcouldn't\b|\bcouldnt\b/gu, 'could not').replace(/\bshouldn't\b|\bshouldnt\b/gu, 'should not')
    .replace(/\bisn't\b|\bisnt\b/gu, 'is not').replace(/\baren't\b|\barent\b/gu, 'are not')
    .replace(/\bwasn't\b|\bwasnt\b/gu, 'was not').replace(/\bweren't\b|\bwerent\b/gu, 'were not')
    .replace(/\bhaven't\b|\bhavent\b/gu, 'have not').replace(/\bhasn't\b|\bhasnt\b/gu, 'has not')
    .replace(/\bhadn't\b|\bhadnt\b/gu, 'had not').replace(/\bmy self\b/gu, 'myself')
    .replace(/\bi'm\b|\bim\b/gu, 'i am').replace(/\bi'd\b|\bid\b/gu, 'i would')
    .replace(/\bi've\b|\bive\b/gu, 'i have').replace(/\bi'll\b|\bill\b/gu, 'i will')
    .replace(/[^a-z0-9\s]/gu, ' ').replace(/(.)\1{2,}/gu, '$1$1').replace(/\s+/gu, ' ').trim();
}

function hasPhrase(text, phrase) { return (` ${text} `).includes(` ${normalize(phrase)} `); }

function getIntent(text) {
  if (['thank you', 'thanks', 'bye', 'good night'].some((phrase) => hasPhrase(text, phrase))) return 'thanks';
  if (['what should i do', 'should i', 'tell me what to do', 'any advice'].some((phrase) => hasPhrase(text, phrase))) return 'advice';
  if (text.split(' ').filter(Boolean).length < 3) return 'short';
  return null;
}

export function classify(input) {
  const text = normalize(input);
  if (!text) return { heavy: false, themes: [], intent: 'short' };
  const safeIdioms = SAFE_IDIOMS.map(normalize);
  const idiomOnly = safeIdioms.some((phrase) => text === phrase);
  const heavy = !idiomOnly && HEAVY.some((phrase) => hasPhrase(text, phrase));
  if (heavy) return { heavy: true, themes: [], intent: null };
  const themes = Object.entries(THEME_TERMS).map(([id, terms], order) => ({
    id,
    score: terms.reduce((score, term) => score + (hasPhrase(text, term) ? 1 : 0), 0),
    order,
  })).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score || a.order - b.order)
    .map(({ id, score }) => ({ id, score }));
  return { heavy: false, themes, intent: getIntent(text) };
}

export { FEELING as THEME_FEELING };
