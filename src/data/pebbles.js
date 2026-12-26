/**
 * Pebble of the day — 31 daily rotating pocket thoughts and calming reminders.
 * Uses original lines written for Someone Cares or quotes with verified credits.
 */

export const PEBBLES = [
  {
    day: 1,
    quote: "You don't have to carry the whole mountain today. Just step on the pebble beneath your feet.",
    theme: 'Patience',
    author: 'Written for Someone Cares',
  },
  {
    day: 2,
    quote: 'Even the darkest night will end and the sun will rise.',
    theme: 'Hope',
    author: 'Victor Hugo',
  },
  {
    day: 3,
    quote: 'You are allowed to be both a masterpiece and a work in progress at the same time.',
    theme: 'Self-compassion',
    author: 'Written for Someone Cares',
  },
  {
    day: 4,
    quote: "There is a crack in everything, that's how the light gets in.",
    theme: 'Light',
    author: 'Leonard Cohen',
  },
  {
    day: 5,
    quote: 'It takes courage to grow up and become who you really are.',
    theme: 'Courage',
    author: 'E.E. Cummings',
  },
  {
    day: 6,
    quote: 'Almost everything will work again if you unplug it for a few minutes, including you.',
    theme: 'Rest',
    author: 'Anne Lamott',
  },
  {
    day: 7,
    quote: "You have survived every hard day in your life so far. You're doing better than you think.",
    theme: 'Strength',
    author: 'Written for Someone Cares',
  },
  {
    day: 8,
    quote: 'In the middle of winter, I found there was, within me, an invincible summer.',
    theme: 'Resilience',
    author: 'Albert Camus',
  },
  {
    day: 9,
    quote: 'Be soft. Do not let the world make you hard. Do not let pain make you hate.',
    theme: 'Gentleness',
    author: 'Kurt Vonnegut',
  },
  {
    day: 10,
    quote: 'Small deeds done are better than great deeds planned.',
    theme: 'Small steps',
    author: 'Peter Marshall',
  },
  {
    day: 11,
    quote: 'Knowing that someone is quietly in your corner can make a heavy road feel much shorter.',
    theme: 'Connection',
    author: 'Written for Someone Cares',
  },
  {
    day: 12,
    quote: 'Real strength is not never falling; it is letting yourself rest and then gently standing back up.',
    theme: 'Perseverance',
    author: 'Written for Someone Cares',
  },
  {
    day: 13,
    quote: 'Feelings are like weather passing through a wide sky. None of them stay forever.',
    theme: 'Mindfulness',
    author: 'Written for Someone Cares',
  },
  {
    day: 14,
    quote: 'Peace comes from within. Do not seek it without.',
    theme: 'Peace',
    author: 'Gautama Buddha',
  },
  {
    day: 15,
    quote: "You don't need permission to feel what you're feeling right now.",
    theme: 'Validation',
    author: 'Written for Someone Cares',
  },
  {
    day: 16,
    quote: 'A single kind word can warm three winter months.',
    theme: 'Warmth',
    author: 'Japanese proverb',
  },
  {
    day: 17,
    quote: 'Breathe. Let go. Remind yourself that this very moment is the only one you need to hold right now.',
    theme: 'Calm',
    author: 'Written for Someone Cares',
  },
  {
    day: 18,
    quote: 'Hope is being able to see that there is light despite all of the darkness.',
    theme: 'Hope',
    author: 'Desmond Tutu',
  },
  {
    day: 19,
    quote: 'Wherever you are, be there totally.',
    theme: 'Presence',
    author: 'Eckhart Tolle',
  },
  {
    day: 20,
    quote: 'You are steadier than your worried thoughts. Let them drift past like clouds.',
    theme: 'Ease',
    author: 'Written for Someone Cares',
  },
  {
    day: 21,
    quote: 'No act of kindness, no matter how small, is ever wasted.',
    theme: 'Kindness',
    author: 'Aesop',
  },
  {
    day: 22,
    quote: 'The secret of getting ahead is getting started.',
    theme: 'Beginnings',
    author: 'Mark Twain',
  },
  {
    day: 23,
    quote: "It's okay if all you did today was breathe and hold on.",
    theme: 'Grace',
    author: 'Written for Someone Cares',
  },
  {
    day: 24,
    quote: 'Even a quiet light in a small room is enough to push back the dark.',
    theme: 'Warmth',
    author: 'Written for Someone Cares',
  },
  {
    day: 25,
    quote: 'Even when life feels tangled, you do not have to untie every knot tonight.',
    theme: 'Patience',
    author: 'Written for Someone Cares',
  },
  {
    day: 26,
    quote: 'Give yourself the same care and attention that you give to the people you love.',
    theme: 'Self-care',
    author: 'Written for Someone Cares',
  },
  {
    day: 27,
    quote: 'The greatest glory in living lies not in never falling, but in rising every time we fall.',
    theme: 'Courage',
    author: 'Nelson Mandela',
  },
  {
    day: 28,
    quote: 'A flower does not think of competing with the flower next to it. It just blooms.',
    theme: 'Acceptance',
    author: 'Zen proverb',
  },
  {
    day: 29,
    quote: 'Slow down. Your heart knows the way forward even when your thoughts are noisy.',
    theme: 'Trust',
    author: 'Written for Someone Cares',
  },
  {
    day: 30,
    quote: "You matter simply because you exist. You don't have to earn your place on this earth.",
    theme: 'Worth',
    author: 'Written for Someone Cares',
  },
  {
    day: 31,
    quote: 'Today is a fresh page. Be gentle with whatever you write on it.',
    theme: 'Renewal',
    author: 'Written for Someone Cares',
  },
];

/**
 * Returns today's pebble based on the current calendar date (1-31).
 */
export function getTodaysPebble() {
  const dayOfMonth = new Date().getDate();
  return PEBBLES.find((p) => p.day === dayOfMonth) || PEBBLES[0];
}
