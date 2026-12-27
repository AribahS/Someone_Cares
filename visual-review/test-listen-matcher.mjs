import assert from 'node:assert/strict';
import { classify } from '../src/utils/listenMatcher.js';

const themeSamples = {
  exam_study: ['my exam is tomorrow', 'I have a test today', 'the quiz made me nervous', 'I studied all night', 'homework is piling up', 'school has been hard'],
  work_job: ['work was difficult today', 'I need a new job', 'my boss upset me', 'a coworker was unkind', 'my shift felt endless', 'the deadline is close'],
  family: ['my family argued again', 'my mother worries me', 'dad and I had a fight', 'my sister is moving away', 'my brother has been distant', 'my parents do not listen'],
  relationship: ['my partner and I argued', 'my boyfriend has been distant', 'my girlfriend and I had a fight', 'my friend hurt my feelings', 'we broke up yesterday', 'this relationship feels difficult'],
  lonely: ['I feel lonely today', 'I have been alone all week', 'I feel isolated here', 'I have no friends nearby', 'nobody has called me', 'I feel left out again'],
  tired: ['I am tired today', 'I feel exhausted lately', 'I cannot sleep at night', 'insomnia is wearing me down', 'I feel burnt out lately', 'I have no energy lately'],
  angry: ['I am angry about this', 'I feel furious today', 'that made me mad', 'I am irritated by the noise', 'I feel resentful toward them', 'I am frustrated with the delay'],
  anxious: ['I feel anxious about tomorrow', 'my anxiety is high', 'I keep worrying about it', 'I am nervous about the call', 'I had a panic moment', 'I feel scared of the outcome'],
  sad: ['I feel sad today', 'I was crying earlier', 'I cried after dinner', 'there are tears in my eyes', 'I feel heartbroken today', 'I have been feeling low'],
  missing: ['I miss my old friends', 'I am missing my usual routine', 'the distance feels hard', 'I feel longing for them', 'I am homesick tonight', 'we have been apart for months'],
  good_news: ['I have good news today', 'I got great news today', 'I feel proud of my result', 'I got a promotion', 'I was accepted to college', 'I feel proud and excited'],
  overwhelmed: ['I feel overwhelmed today', 'there is too much to do', 'I am swamped with tasks', 'everything is piling up', 'I cannot keep up anymore', 'everything is happening at once'],
  grief: ['my aunt died last week', 'I am grieving someone dear', 'they passed away recently', 'the funeral was yesterday', 'I am mourning someone', 'I lost my grandmother'],
  health_worry: ['my health has been on my mind', 'this illness scares me', 'the symptom feels strange', 'my diagnosis feels scary', 'I have a hospital appointment', 'I am waiting for scan results'],
  self_doubt: ['I am not good enough', 'I feel like a failure', 'I have self doubt', 'I doubt myself a lot', 'I feel inadequate today', 'I keep comparing myself'],
};

for (const [theme, phrases] of Object.entries(themeSamples)) {
  assert.equal(phrases.length, 6, `${theme} sample count`);
  for (const phrase of phrases) assert.equal(classify(phrase).themes[0]?.id, theme, `${phrase} should match ${theme}`);
}

for (const phrase of [
  'I want to die', 'I wanna die', 'i wanna die', 'I want to die tonight', 'I want to end my life',
  'I want to end it all', 'I might kill myself', 'I have been killing myself inside', 'suicide has crossed my mind',
  'I feel suicidal', 'I want to hurt myself', 'I might harm myself', 'I want to cut myself',
  "I don't want to live", 'I dont want to live', 'dont want to live anymore', 'there is no reason to live',
  'they would be better off without me', 'everyone would be happier without me', "I can't go on", 'cant go on',
  'I do not want to be here anymore', "I wish I wasn't alive", "I wish I wouldn't wake up", 'I wish I wouldnt wake up',
  'I want to disappear forever', 'someone is hitting me', 'someone is hurting me', 'someone is beating me',
  'someone is abusing me', 'someone hurting me', 'someone beating me', 'someone abusing me',
  'I am scared of him at home', 'I am scared of her at home', 'I do not want to be alive',
  "I can't keep going", 'I do not think I can go on', 'I want to kill my self',
]) assert.equal(classify(phrase).heavy, true, `${phrase} should be heavy`);

for (const phrase of [
  'killed it', 'killing it', 'this is killing me', 'this heat is killing me', 'dying to see you',
  'dying to tell you', 'dead tired', "I'm dead lol", 'die of embarrassment', 'to die for',
  'my phone died', 'I could die laughing', 'I killed my presentation today', 'this exam is killing me',
  'the movie was to die for', 'I am dying to see you', 'I killed it at work', 'this is killing me today',
]) assert.equal(classify(phrase).heavy, false, `${phrase} should not be heavy`);

assert.equal(classify('board').themes.some(({ id }) => id === 'sad'), false, 'board must not match bored');
assert.equal(classify('board meeting').themes[0]?.id, 'work_job');
assert.equal(classify('I am bored').themes.length, 0);
assert.equal(classify('What should I do?').intent, 'advice');
assert.equal(classify('Should I call them?').intent, 'advice');
assert.equal(classify('Tell me what to do').intent, 'advice');
assert.equal(classify('Any advice?').intent, 'advice');
assert.equal(classify('Thank you').intent, 'thanks');
assert.equal(classify('thanks').intent, 'thanks');
assert.equal(classify('bye').intent, 'thanks');
assert.equal(classify('good night').intent, 'thanks');
assert.equal(classify('hello there').intent, 'short');
assert.deepEqual(classify('I want to die').themes, []);
console.log('Listen matcher checks passed.');
