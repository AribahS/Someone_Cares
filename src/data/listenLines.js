// Each theme keeps its replies together so every spoken line lives in this file.
export const themes = {
  exam_study: {
    acknowledgements: ['That is a lot of pressure around your studies.', 'It sounds like school is taking up so much space.', 'That kind of study pressure can feel heavy.', 'You have a lot on your mind about school.'],
    followUps: ['What part has been weighing on you most?', 'Would you like to say a little more about it?', 'What feels hardest about it right now?'],
    closers: ['Thank you for telling me about this. You can keep talking.', 'I am glad you shared a little. I can listen some more.'],
  },
  work_job: {
    acknowledgements: ['Work can ask so much of a person.', 'It sounds like your job has been taking a lot from you.', 'That is a lot to hold through the workday.', 'There seems to be plenty weighing on you at work.'],
    followUps: ['What has felt most difficult at work?', 'Would you like to tell me more about that?', 'Which part is staying with you right now?'],
    closers: ['Thank you for sharing this with me. I can keep listening.', 'I am glad you told me. There is room to say more.'],
  },
  family: {
    acknowledgements: ['Family feelings can be so tangled.', 'It sounds like this has been hard to hold at home.', 'That is a lot to carry with people close to you.', 'There is a lot of feeling in this family moment.'],
    followUps: ['What part would you like to talk about?', 'Would it help to tell me a little more?', 'What has been on your mind about it?'],
    closers: ['Thank you for trusting me with a little of this.', 'I am glad you said it here. You can keep going.'],
  },
  relationship: {
    acknowledgements: ['Close relationships can bring up so much.', 'That sounds like a tender and difficult spot.', 'There is a lot of feeling in this connection.', 'It sounds hard to sit with what happened.'],
    followUps: ['What feels most important to share?', 'Would you like to tell me what happened next?', 'What has this been like for you?'],
    closers: ['Thank you for telling me. I can stay and listen.', 'I am glad you shared this much with me.'],
  },
  lonely: {
    acknowledgements: ['Loneliness can make a day feel very long.', 'That sounds like a quiet, difficult weight.', 'It can be hard when connection feels far away.', 'There is a lot of space around this feeling.'],
    followUps: ['Would you like to tell me what today has been like?', 'What has been on your mind in the quiet?', 'Would you like to share a little more?'],
    closers: ['Thank you for spending this moment telling me.', 'I am glad you reached for words here.'],
  },
  tired: {
    acknowledgements: ['You sound worn down by a lot.', 'That kind of tired can touch everything.', 'It seems like you have been carrying on for a while.', 'There is a heavy sort of tired in this.'],
    followUps: ['What has been using up your energy?', 'Would you like to say more about the tiredness?', 'What has today asked of you?'],
    closers: ['Thank you for letting me hear this.', 'I am glad you put some of it into words.'],
  },
  angry: {
    acknowledgements: ['There is a lot of heat in this moment.', 'That sounds deeply frustrating.', 'It seems like something has really rubbed raw.', 'That is a strong feeling to be carrying.'],
    followUps: ['What part is sitting with you most?', 'Would you like to tell me what led up to it?', 'What would you like me to hear about it?'],
    closers: ['Thank you for trusting me with the feeling.', 'I am glad you let some of that out here.'],
  },
  anxious: {
    acknowledgements: ['Uncertainty can make everything feel close.', 'That sounds like a lot of worry to hold.', 'It seems like your mind has had little room to rest.', 'There is a nervous weight around this.'],
    followUps: ['What is taking up the most space in your thoughts?', 'Would you like to tell me what feels uncertain?', 'What part feels loudest right now?'],
    closers: ['Thank you for saying some of this out loud.', 'I am glad you shared this moment with me.'],
  },
  sad: {
    acknowledgements: ['That sounds like a tender sadness.', 'There is a lot of weight in this feeling.', 'It seems like today has been touching a sore place.', 'That is a hard feeling to sit beside.'],
    followUps: ['Would you like to tell me more about it?', 'What has this sadness been like today?', 'What feels most present right now?'],
    closers: ['Thank you for telling me a little about it.', 'I am glad you let the words come.'],
  },
  missing: {
    acknowledgements: ['Missing someone can leave a very quiet ache.', 'It sounds like there is a tender space here.', 'Being apart can make the day feel different.', 'That longing sounds close to the heart.'],
    followUps: ['What do you find yourself remembering?', 'Would you like to tell me about them?', 'What has brought them to mind today?'],
    closers: ['Thank you for sharing this tender piece.', 'I am glad you told me who is on your mind.'],
  },
  good_news: {
    acknowledgements: ['That is lovely news to hold!', 'A bright moment has found its way in!', 'There is something sweet to celebrate here!', 'That sounds like a welcome bit of joy!'],
    followUps: ['What part are you happiest about?', 'Would you like to tell me how it happened?', 'What has been the nicest part so far?'],
    closers: ['Thank you for letting me share this bright moment!', 'I am glad you brought this good news here!'],
  },
  overwhelmed: {
    acknowledgements: ['That is a great deal to hold at once.', 'It sounds like there has been very little breathing room.', 'Everything seems to be asking for you at once.', 'That is a crowded feeling to sit with.'],
    followUps: ['What feels most present in the pile?', 'Would you like to tell me what is taking up space?', 'Which part would you like to put into words?'],
    closers: ['Thank you for sharing some of the weight.', 'I am glad you told me what this has been like.'],
  },
  grief: {
    acknowledgements: ['There is a deep tenderness in missing someone.', 'That sounds like a very painful absence.', 'A loss can leave so much to carry.', 'It sounds like this person matters very much.'],
    followUps: ['Would you like to tell me about them?', 'What memory has been close today?', 'What would you like me to hear about your loss?'],
    closers: ['Thank you for letting me hear about them.', 'I am glad you shared a little of this loss.'],
  },
  health_worry: {
    acknowledgements: ['Health worries can feel frightening.', 'That sounds scary to have on your mind.', 'It is a lot to sit with uncertainty about health.', 'This worry sounds like it has been close by.'],
    followUps: ['Would you like to tell me what has been worrying you?', 'What part feels hardest to sit with?', 'Would you like to share a little more?'],
    closers: ['Thank you for telling me. A doctor or trusted person can help more than a penguin can.', 'I am glad you shared this. A doctor or someone you trust can help more than I can.'],
  },
  self_doubt: {
    acknowledgements: ['It sounds like you have been judging yourself harshly.', 'That is a hard way to have to feel about yourself.', 'There is a lot of doubt pressing in here.', 'This sounds like a tender place to be.'],
    followUps: ['What has been feeding that feeling today?', 'Would you like to say more about it?', 'What would you like me to hear?'],
    closers: ['Thank you for trusting me with this feeling.', 'I am glad you put this into words here.'],
  },
};

export const generic = {
  acknowledgements: ['That sounds like a lot to carry.', 'I am here to listen for a little while.', 'It seems like there is plenty on your mind.', 'Thank you for sharing this moment with me.', 'That sounds important to you.', 'I am listening, at your pace.'],
  followUps: ['Would you like to tell me more?', 'What part feels most present right now?', 'Would you like to put a little more into words?', 'What would you like me to hear?', 'How has this been sitting with you?'],
  closers: ['Thank you for telling me. You can keep talking.', 'I am glad you shared a little here.', 'There is room for more whenever you are ready.'],
  advice: ['I am not very good at answering that. I can sit with you, and someone you trust may help more.', 'I am only a penguin, so I cannot guide you well. I can listen, and someone you trust may help more.', 'I cannot tell you what to do, but I can stay and listen. Someone you trust may help more.'],
  thanks: ['Good night, if you are heading off. I am glad you stopped by.', 'Thank you for spending a little time here. Take care of your evening.'],
  short: ['I am listening. Would you like to tell me a little more?', 'There is room for another word if you want.', 'Take your time. I am still here to listen.'],
};

export const openings = {
  day: 'What has your day been like so far?',
  bothering: 'What has been weighing on you?',
  good: 'What was the good part of your moment?',
  say: 'What would you like to put into words?',
};

export const listenStatus = {
  welcome: "I'm listening. Take your time.",
  listening: '{name} is listening.',
  hug: 'Hug received.',
};

export const heavy = [
  "That sounds really heavy. Thank you for telling me. Please tell someone close to you, and don't carry it alone.",
  "I'm glad you said it out loud. Thank you for telling me. Please let someone close to you know how heavy this is, and don't carry it alone.",
  "That sounds so heavy to hold. Thank you for telling me. Please tell someone close to you, and don't carry this alone.",
  "It sounds very heavy right now. Thank you for sharing it with me. Please tell someone close to you so you don't carry it alone.",
];
