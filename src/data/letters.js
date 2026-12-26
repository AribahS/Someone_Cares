/**
 * Complete Letter Library for Someone Cares (40 Comfort Letters).
 * 5 letters for each of the 8 feelings:
 * - sad, lonely, anxious, tired, angry, missing, happy, overwhelmed
 *
 * Written in a cozy, gentle, understanding companion voice.
 * Plain text only (no emojis). Feeling choice is NEVER stored or tracked.
 */

const letters = {
  sad: [
    {
      id: "sad-1",
      title: "A small note for a heavy day",
      body: `Hey, it's me.\n\nI know today feels heavy. Like the sky is sitting on your shoulders and won't move.\n\nYou don't have to fix that feeling. You don't have to smile. You don't have to explain it to anyone.\n\nSometimes sadness just needs to sit with you for a while. And that's okay. It doesn't mean something is wrong with you. It means you're human, and you feel things deeply.\n\nI'm sitting right here with you. Not going anywhere.\n\nThe heavy days pass. They always do. And when this one does, I'll still be here.\n\nYou matter more than you know.`,
    },
    {
      id: "sad-2",
      title: "For when tears won't stop",
      body: `Hi.\n\nIf you've been crying, that's okay. Tears aren't weakness — they're your heart speaking when words can't.\n\nYou don't need a reason. Sometimes the tears just come, and they need to.\n\nI wish I could hand you the softest blanket and make you warm tea. Since I can't, I'll just say this:\n\nYou are not too much. You are not broken. You are someone who feels, and the world needs more of that.\n\nLet the tears come. I'll wait right here until they slow down.\n\nAnd they will slow down. They always do.`,
    },
    {
      id: "sad-3",
      title: "A tiny reminder of your strength",
      body: `I wanted to tell you something small but true:\n\nYou have survived every single bad day you've ever had. Every single one.\n\nThat's not nothing. That's everything.\n\nI know today is hard. I know it might feel like it won't end. But you've been here before, and you made it through.\n\nYou'll make it through this one too.\n\nNot because you have to be strong. But because you already are — even when you don't feel it.\n\nI believe in you. Quietly, but completely.`,
    },
    {
      id: "sad-4",
      title: "Soft blankets and quiet moments",
      body: `Close your eyes for a second if you can.\n\nYou've been holding yourself together with both hands, trying not to drop anything.\n\nLet yourself put down the weight for five minutes. The world can wait. The problems aren't going to vanish, but you don't have to carry them every single second of the day.\n\nWrap yourself in warmth. Take a sip of water.\n\nEven in the darkest clouds, the stars are still there behind them. You are safe right now in this breath.`,
    },
    {
      id: "sad-5",
      title: "The sun will find you again",
      body: `"Even the darkest night will end and the sun will rise." — Victor Hugo\n\nI know it doesn't feel like morning right now. It feels like midnight that won't move.\n\nBut mornings have a way of sneaking in gently, one ray of light at a time. A warm breeze, a friendly word, a song that makes you hum.\n\nHold on for that moment. It's coming for you.\n\nUntil then, rest right here. You are loved.`,
    },
  ],

  lonely: [
    {
      id: "lonely-1",
      title: "You're not as alone as it feels",
      body: `Hey, I know something about loneliness.\n\nIt's not about being in an empty room. Sometimes it's the loudest in a crowd. Sometimes it whispers at 2 AM when everyone else is asleep.\n\nI can't fill that space. But I can sit in it with you.\n\nRight now, in this moment, someone cares that you're here. That's me. I'm right here thinking about you.\n\nLoneliness is a feeling, not a fact. It tells you no one is there, but it's not always telling the truth.\n\nYou are seen. You are thought of. You matter.`,
    },
    {
      id: "lonely-2",
      title: "For the quiet nights",
      body: `It's quiet, isn't it?\n\nThe kind of quiet that makes everything feel far away. Like the world moved on and forgot to take you with it.\n\nIt didn't forget. It just got noisy. And sometimes gentle people get drowned out.\n\nBut gentle doesn't mean invisible. And quiet doesn't mean forgotten.\n\nYou're still here. And so am I.\n\nOne day the right people will find you, and they'll wonder how they ever lived without your kind of quiet.\n\nUntil then, I'm keeping you company.`,
    },
    {
      id: "lonely-3",
      title: "A letter just for you",
      body: `This letter is only for you.\n\nNot for the person you pretend to be. Not for the version of you that everyone expects. Just for you, exactly as you are right now.\n\nI know loneliness can make you feel like you have to earn connection. Like you have to be funnier, or cooler, or less… you.\n\nThat's not true.\n\nYou deserve people who love the real you. The messy, quiet, overthinking, beautiful you.\n\nThey're out there. And while you're waiting to find them, I'm right here.\n\nYou're not alone in this. I promise.`,
    },
    {
      id: "lonely-4",
      title: "Looking at the same moon",
      body: `Whenever you feel alone in the dark, look out a window if you can.\n\nSomewhere across the town, across oceans, other quiet souls are looking up at the very same moon and feeling the exact same ache.\n\nYou are part of an invisible circle of gentle hearts.\n\nLoneliness is only a bridge between where you are and the people who are currently on their way to you.\n\nKeep walking gently across the bridge. You'll meet them.`,
    },
    {
      id: "lonely-5",
      title: "A hand to hold across screens",
      body: `Put your hand over your heart for three seconds.\n\nFeel that steady little rhythm? Thump, thump, thump.\n\nThat heart is carrying you through life with incredible devotion. It beats for you without you ever having to ask.\n\nYou are your own first friend. And right behind your heartbeat, I am cheering for you.\n\nSending you the biggest, warmest hug right now. You are safe.`,
    },
  ],

  anxious: [
    {
      id: "anxious-1",
      title: "When everything feels like too much",
      body: `Hey. Take a breath with me.\n\nIn… and out. Slowly.\n\nI know your mind is racing. I know it's listing every possible thing that could go wrong, playing them on repeat like a movie you can't turn off.\n\nBut here's something your anxiety won't tell you: most of those things won't happen. And the ones that do? You'll handle them. You always have.\n\nYou don't have to figure everything out right now. You just have to get through this moment. And you're already doing that.\n\nOne breath at a time. I'm breathing with you.`,
    },
    {
      id: "anxious-2",
      title: "A quiet place for your worries",
      body: `Your worries are loud today, aren't they?\n\nI want you to know: you're not crazy for feeling this way. Anxiety isn't something you chose. It's your brain trying to protect you — it's just trying a little too hard right now.\n\nYou don't have to fight it. You can just notice it. "Oh, there's that worry again." Like watching clouds pass.\n\nThe clouds always pass.\n\nYou are safe right now. In this moment, reading these words, you are okay.\n\nAnd if you need to read that again — you are okay — then read it as many times as you need.`,
    },
    {
      id: "anxious-3",
      title: "For the knot in your chest",
      body: `I know about that knot. The one that sits in your chest and won't untangle.\n\nIt makes everything harder — eating, sleeping, laughing, just existing.\n\nI can't untangle it for you. But I can tell you this: that knot is not who you are. It's something you're carrying, and one day it will loosen.\n\nMaybe not today. Maybe not tomorrow. But it will.\n\nIn the meantime, you're allowed to rest. You're allowed to say "I can't right now." You're allowed to be gentle with yourself.\n\nThe bravest thing you can do today is just be here. And you're doing it.`,
    },
    {
      id: "anxious-4",
      title: "The 5-4-3-2-1 grounder",
      body: `When thoughts are spinning in circles, let's step out of your head and into the room together.\n\nLook around you right now:\n- Name 5 things you can see.\n- Touch 4 things with different textures.\n- Listen for 3 distinct sounds.\n- Notice 2 scents.\n- Taste 1 thing, even just a sip of cool water.\n\nYou are right here. You are anchored. The storm in your mind cannot knock down your roots.`,
    },
    {
      id: "anxious-5",
      title: "You don't have to predict the future",
      body: `Your brain wants certainty so badly right now. It thinks if it predicts every worst-case scenario, you'll be prepared.\n\nBut worry does not empty tomorrow of its troubles — it only empties today of its strength.\n\nYou don't have to solve tomorrow on a Tuesday night.\n\nLeave tomorrow alone for now. It hasn't arrived yet. Just give yourself permission to be safe in this ten-minute window. You are doing great.`,
    },
  ],

  tired: [
    {
      id: "tired-1",
      title: "For the bone-deep kind of tired",
      body: `You're tired.\n\nNot the kind that sleep fixes. The deep kind. The kind that lives in your bones and makes everything feel like wading through water.\n\nI see you. I see how hard you've been trying. How much you've been carrying.\n\nYou're allowed to put it down. Not forever — just for right now.\n\nThe world won't fall apart if you rest. And even if a little piece wobbles, that's okay. Let it wobble.\n\nYou've been strong for so long. Let today be the day you're just… soft.\n\nRest. I'll keep watch.`,
    },
    {
      id: "tired-2",
      title: "Permission to stop",
      body: `Hi. I'm writing you an official permission slip.\n\nYou have full permission to:\n- Cancel non-essential plans\n- Leave messages unread for an hour\n- Eat something simple and comforting\n- Watch something silly and familiar\n- Do absolutely nothing productive\n\nYou don't have to earn rest by exhausting yourself first. Rest is not a reward — it's oxygen.\n\nYou've been running on empty, and empty is not sustainable.\n\nToday, be kind to yourself the way you'd be kind to someone you cherish.`,
    },
    {
      id: "tired-3",
      title: "A small, warm thought",
      body: `I don't have a big speech today. Just a small, warm thought:\n\nYou're doing enough.\n\nEven on the days when all you did was exist — that was enough. Even when your to-do list is untouched and the laundry is piling up and you can't remember the last time you felt energized — you are enough.\n\nTiredness doesn't make you lazy. It makes you human.\n\nAnd humans need rest.\n\nSo rest. Please. The world will still be here when you wake up.`,
    },
    {
      id: "tired-4",
      title: "Unplugging the machine",
      body: `"Almost everything will work again if you unplug it for a few minutes, including you." — Anne Lamott\n\nYou are not a smartphone. You can't just be plugged in for 20 minutes and expected to run at 100% capacity again.\n\nYou need real, slow, quiet time.\n\nTurn down the brightness. Close the tabs in your mind. Put your feet up.\n\nYou are allowed to have an off switch.`,
    },
    {
      id: "tired-5",
      title: "Let the world turn without you for a bit",
      body: `Do you know what happens to the Earth if you take a three-hour nap?\n\nIt keeps spinning. The trees keep growing. The birds keep singing.\n\nIt doesn't need your tension to stay in orbit.\n\nGive the world back its responsibility. You don't have to manage everything today.\n\nClose your eyes and breathe easy. Everything can wait.`,
    },
  ],

  angry: [
    {
      id: "angry-1",
      title: "It's okay to be angry",
      body: `You're angry. Good.\n\nNo, really — good. Anger means you care about something. It means a boundary was crossed, or something unfair happened, or someone hurt you.\n\nYou don't have to swallow it. You don't have to smile and pretend it's fine.\n\nFeel it. Let it burn for a minute. Then let it turn into something — a decision, a boundary, a change. Or let it just burn out on its own.\n\nAnger is information. It's telling you something matters to you.\n\nYou're not bad for feeling this. You're awake.\n\nI'm here, and I'm not scared of your fire.`,
    },
    {
      id: "angry-2",
      title: "When people let you down",
      body: `Someone let you down, didn't they?\n\nThat sharp feeling — the one that mixes anger with hurt — I know it well.\n\nYou trusted them, and they dropped it. And now you're sitting with this feeling that's too big for your body.\n\nYou're allowed to be angry about that. You're allowed to be disappointed. You don't have to understand their reasons right now.\n\nBut please hear this: their failure is not your fault. You are not too much for expecting basic kindness.\n\nYou deserved better. And you still do.`,
    },
    {
      id: "angry-3",
      title: "Breathe before you burn",
      body: `Hey. Before you do anything — just pause.\n\nNot because your anger is wrong. It's not. But because you deserve to act from your clearest self, not from the sharpest edge of this feeling.\n\nAnger is like a wave. It peaks, and it crashes, and then the water is still again.\n\nYou're in the peak right now. It feels enormous. But it will pass.\n\nWhen it does, you'll know what to do. You'll know what to say. And it will come from a place of strength, not just heat.\n\nI believe in your ability to handle this. Especially when it's hard.`,
    },
    {
      id: "angry-4",
      title: "Protect your peace",
      body: `Holding onto anger can feel like carrying hot coals in your own hands.\n\nYou don't have to forgive them today. You don't even have to like them.\n\nBut don't give them free rent in your mind. They've taken enough of your energy already.\n\nTake a sharp exhale. Shake out your hands. Reclaim your afternoon for yourself. You win when you protect your peace.`,
    },
    {
      id: "angry-5",
      title: "Turn the fire into light",
      body: `Anger is raw fuel.\n\nIf you leave it in a room, it burns the house down. But if you channel it into an engine, it can drive you a thousand miles toward change.\n\nUse this feeling to set a clean boundary. To walk away from disrespect. To speak up for what is fair.\n\nYou have power in your voice. Don't waste it on yelling — use it to build walls that keep you safe.`,
    },
  ],

  missing: [
    {
      id: "missing-1",
      title: "For the space they left",
      body: `There's a space where someone used to be.\n\nMaybe they moved away. Maybe they're gone in a way that can't be fixed. Maybe they're right there but feel a million miles away.\n\nHowever you're missing them — it's real, and it matters.\n\nThat ache in your chest? It's not weakness. It's love with nowhere to go right now.\n\nBut love doesn't disappear just because the person isn't here. It stays. It changes shape. It finds new ways to exist.\n\nThe people who leave marks on our hearts — they never fully leave. They live in the way you laugh, the songs you hum, the things you notice.\n\nThey're still with you. In ways you might not see yet.`,
    },
    {
      id: "missing-2",
      title: "When you wish you could call them",
      body: `I know you want to pick up the phone. Or show up at their door. Or turn back time.\n\nMissing someone is like carrying an invisible weight that no one else can see. You go through your day, and everything looks normal from the outside. But inside, everything echoes.\n\nI can't bring them closer. I wish I could.\n\nBut I can tell you this: the fact that you miss them this much means something beautiful existed. And beautiful things don't stop being beautiful just because they change.\n\nHold onto the good parts. They're yours to keep forever.`,
    },
    {
      id: "missing-3",
      title: "A hug in words",
      body: `I can't replace them.\n\nBut I can sit with you in the missing. The way a friend sits with you on a park bench without saying much — just being there.\n\nMissing someone is one of the bravest feelings. Because it means you let someone in. You let them matter. And that takes courage.\n\nSo here's a hug in words:\n\nYou are loved. You were loved. And you will be loved again.\n\nNot to replace what you had. But to add to it. Because your heart has room. It always has.\n\nI'm proud of you for loving so deeply.`,
    },
    {
      id: "missing-4",
      title: "The invisible thread",
      body: `There is an old story that people destined to matter to one another are connected by an invisible thread across time and space.\n\nThe thread may stretch or tangle, but it never breaks.\n\nEven when miles or silence stand between you, the care you shared doesn't vanish into thin air. It shaped who you are.\n\nHonor that thread today by being kind to yourself.`,
    },
    {
      id: "missing-5",
      title: "Missing an older version of you",
      body: `Sometimes the person we miss isn't someone else.\n\nSometimes we miss the person we used to be. The one before the heartbreak, before the burnout, before life became so heavy.\n\nIf that's what you're grieving today, please know:\nThat person didn't die. They grew. They adapted. They survived.\n\nYou are carrying all the best parts of them inside you right now. Be patient with your current chapter. You are still becoming.`,
    },
  ],

  happy: [
    {
      id: "happy-1",
      title: "Hey, you're smiling!",
      body: `Wait — you picked "happy"?\n\nDo you know how wonderful that is? Not because sadness is wrong, but because happiness is a gift, and you deserve to unwrap it.\n\nWhatever made you smile today — a person, a moment, a silly little thing — hold onto it. Put it in your pocket. Save it for a rainy day.\n\nAnd remember: you don't need permission to be happy. You don't need to feel guilty for a good day. You don't need to wait for the other shoe to drop.\n\nToday is good. Let it be good.\n\nI'm so glad you're here! Doing a little celebration dance right now.`,
    },
    {
      id: "happy-2",
      title: "This is your moment",
      body: `You know what I love about happiness?\n\nIt's proof. Proof that the bad days don't last forever. Proof that good things still happen. Proof that you — yes, you — are capable of feeling light.\n\nRemember this feeling. Not because it won't come back, but because on the hard days, you might forget it exists.\n\nSo bookmark this. Mentally, emotionally, whatever works.\n\n"I was happy once. I can be happy again."\n\nThat's not just hope. That's a fact. And you're living it right now.\n\nGo enjoy your day, bright one. You've earned this.`,
    },
    {
      id: "happy-3",
      title: "A celebration, just because",
      body: `Today we celebrate!\n\nNot a birthday, not an achievement. Just… you. Being here. Feeling okay. Maybe even feeling good.\n\nThat's worth celebrating.\n\nIn a world that's constantly asking you to do more, be more, try harder — sometimes the most radical thing you can do is just be content.\n\nYou showed up. You're breathing. You're feeling something good.\n\nAnd that, my friend, is everything.\n\nCheering for you from my corner of the igloo.`,
    },
    {
      id: "happy-4",
      title: "Bottle up the sunshine",
      body: `Imagine today's good mood as a warm jar of golden honey.\n\nTake a mental spoon, taste how sweet it is, and put the jar somewhere safe in your memory.\n\nJoy isn't frivolous. Joy is fuel. It's what keeps us going when winter comes around.\n\nShare a bit of that light today — smile at someone, text a friend, or just soak in the warmth yourself. You deserve every drop of it.`,
    },
    {
      id: "happy-5",
      title: "Proud of how far you've come",
      body: `Look at you.\n\nRemember when you thought you wouldn't make it past that one heartbreak? Or that one season of dread?\n\nYou're standing on the other side of it now. Laughing, smiling, breathing freely.\n\nNever forget the courage it took to reach this ordinary, beautiful day.\n\nYou built this happy moment with your own resilience. Take a bow.`,
    },
  ],

  overwhelmed: [
    {
      id: "overwhelmed-1",
      title: "When everything is too much",
      body: `There's too much, isn't there?\n\nToo many things to do. Too many people to answer. Too many thoughts spinning at once. It feels like standing in the middle of a storm and everyone's asking you to hold an umbrella for them.\n\nPut down the umbrellas.\n\nRight now, in this moment, you only have one job: breathe.\n\nNot fix. Not solve. Not plan. Just breathe.\n\nThe to-do list will wait. The messages will wait. The world will wait.\n\nYou come first. Even if that feels selfish — it's not. It's survival. And it's necessary.\n\nOne thing at a time. Starting with this breath.`,
    },
    {
      id: "overwhelmed-2",
      title: "You don't have to carry it all",
      body: `Hey. I need to tell you something nobody else might say today:\n\nYou don't have to carry it all.\n\nNot every problem is yours to solve. Not every person is yours to save. Not every deadline is worth your peace.\n\nI know it doesn't feel that way. I know it feels like if you let go of one thing, everything crumbles.\n\nBut it won't. You are not the only thing holding the world together.\n\nPick one thing. The smallest, easiest thing. Do that. Then pick another. Or don't — and rest instead.\n\nYou are a person, not a machine. And people need breaks.\n\nTake yours. I'll guard the door.`,
    },
    {
      id: "overwhelmed-3",
      title: "A gentle sorting",
      body: `Let's try something together.\n\nAll those things swirling in your head — let's sort them. Not fix them. Just sort.\n\n1. Things that need you today — probably fewer than you think.\n2. Things that can wait until tomorrow — more than you'd expect.\n3. Things that aren't actually your problem — be honest, some of these snuck in.\n\nFeel a tiny bit lighter?\n\nYou don't have to do everything. You just have to do the next thing. And even that can wait until you've had some water and a deep breath.\n\nYou're going to be okay. One step. That's all.`,
    },
    {
      id: "overwhelmed-4",
      title: "Shrink the room",
      body: `When the future feels like a giant crushing tidal wave, shrink the timeline down.\n\nDon't worry about next month. Don't worry about next week. Don't even worry about tonight.\n\nCan you get through the next fifteen minutes?\n\nYes. You can drink a glass of water. You can stretch your shoulders. You can sit quietly.\n\nLive in fifteen-minute blocks until the wave recedes. You are capable of handling just this one tiny slice of time.`,
    },
    {
      id: "overwhelmed-5",
      title: "Drop the glass balls gently",
      body: `Someone once said: life is about juggling balls. Some are made of glass, and some are made of rubber.\n\nYour health, your sanity, your inner peace? Those are glass. If you drop them, they crack.\n\nWork emails? Dishes in the sink? Unreturned calls? Those are rubber balls. If you drop them, they bounce back up.\n\nDrop the rubber balls today without guilt. Catch your breath. You are doing the best you can with what you have.`,
    },
  ],
};

/**
 * Get a random letter for a feeling.
 * Never stores the feeling — returns in-memory letter only.
 */
export function getRandomLetter(feeling, excludeId = null) {
  const pool = letters[feeling] || letters.sad;
  const filtered = excludeId ? pool.filter((l) => l.id !== excludeId) : pool;
  if (filtered.length === 0) return pool[0] || null;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function getLettersForFeeling(feeling) {
  return letters[feeling] || [];
}

export const FEELINGS = [
  {
    id: 'sad',
    label: 'Sad',
    cue: 'Heavy days',
    dotColor: '#7DAEE0',
    tintBg: '#EAF2FA',
    tintNight: 'rgba(125, 174, 224, 0.16)',
  },
  {
    id: 'lonely',
    label: 'Lonely',
    cue: 'Quiet company',
    dotColor: '#9E96D8',
    tintBg: '#EFEDF8',
    tintNight: 'rgba(158, 150, 216, 0.16)',
  },
  {
    id: 'anxious',
    label: 'Anxious',
    cue: 'Racing thoughts',
    dotColor: '#D4B06A',
    tintBg: '#FAF4E4',
    tintNight: 'rgba(212, 176, 106, 0.16)',
  },
  {
    id: 'tired',
    label: 'Tired',
    cue: 'Deep rest',
    dotColor: '#B89AD6',
    tintBg: '#F4EFFA',
    tintNight: 'rgba(184, 154, 214, 0.16)',
  },
  {
    id: 'angry',
    label: 'Angry',
    cue: 'Unspoken heat',
    dotColor: '#C98299',
    tintBg: '#F9EDF1',
    tintNight: 'rgba(201, 130, 153, 0.16)',
  },
  {
    id: 'missing',
    label: 'Missing someone',
    cue: 'Across distance',
    dotColor: '#7CB39B',
    tintBg: '#E9F0E9',
    tintNight: 'rgba(124, 179, 155, 0.16)',
  },
  {
    id: 'happy',
    label: 'Happy',
    cue: 'Bright moments',
    dotColor: '#D6BA62',
    tintBg: '#FCF8E8',
    tintNight: 'rgba(214, 186, 98, 0.16)',
  },
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    cue: 'Too much at once',
    dotColor: '#8E99A8',
    tintBg: '#F2F4F7',
    tintNight: 'rgba(142, 153, 168, 0.16)',
  },
];

export default letters;
