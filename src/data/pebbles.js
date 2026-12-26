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
    quote: 'The dark can stay a while; a small light can still be here.',
    theme: 'Hope',
    author: 'Written for Someone Cares',
  },
  {
    day: 3,
    quote: 'You are allowed to be both a masterpiece and a work in progress at the same time.',
    theme: 'Self-compassion',
    author: 'Written for Someone Cares',
  },
  {
    day: 4,
    quote: 'A little light can find its way through an ordinary day.',
    theme: 'Light',
    author: 'Written for Someone Cares',
  },
  {
    day: 5,
    quote: 'There is room to become yourself at your own pace.',
    theme: 'Courage',
    author: 'Written for Someone Cares',
  },
  {
    day: 6,
    quote: 'Even a quiet pause belongs in the middle of a busy day.',
    theme: 'Rest',
    author: 'Written for Someone Cares',
  },
  {
    day: 7,
    quote: "You have survived every hard day in your life so far. You're doing better than you think.",
    theme: 'Strength',
    author: 'Written for Someone Cares',
  },
  {
    day: 8,
    quote: 'Some warmth can stay tucked inside, even on a cold day.',
    theme: 'Resilience',
    author: 'Written for Someone Cares',
  },
  {
    day: 9,
    quote: 'Softness can sit beside a hard day, quietly keeping its place.',
    theme: 'Gentleness',
    author: 'Written for Someone Cares',
  },
  {
    day: 10,
    quote: 'One small thing, already done, can be enough for now.',
    theme: 'Small steps',
    author: 'Written for Someone Cares',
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
    quote: 'A quiet corner of the day can hold a little peace.',
    theme: 'Peace',
    author: 'Written for Someone Cares',
  },
  {
    day: 15,
    quote: "You don't need permission to feel what you're feeling right now.",
    theme: 'Validation',
    author: 'Written for Someone Cares',
  },
  {
    day: 16,
    quote: 'A kind word can make a cold afternoon feel less empty.',
    theme: 'Warmth',
    author: 'Written for Someone Cares',
  },
  {
    day: 17,
    quote: 'Breathe. Let go. Remind yourself that this very moment is the only one you need to hold right now.',
    theme: 'Calm',
    author: 'Written for Someone Cares',
  },
  {
    day: 18,
    quote: 'Hope can be a small light, barely brighter than a window.',
    theme: 'Hope',
    author: 'Written for Someone Cares',
  },
  {
    day: 19,
    quote: 'This little moment is allowed to be just this moment.',
    theme: 'Presence',
    author: 'Written for Someone Cares',
  },
  {
    day: 20,
    quote: 'You are steadier than your worried thoughts. Let them drift past like clouds.',
    theme: 'Ease',
    author: 'Written for Someone Cares',
  },
  {
    day: 21,
    quote: 'A small kindness leaves a warm mark somewhere.',
    theme: 'Kindness',
    author: 'Written for Someone Cares',
  },
  {
    day: 22,
    quote: 'A beginning can be as small as turning toward the page.',
    theme: 'Beginnings',
    author: 'Written for Someone Cares',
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
    quote: 'A pause after a stumble still belongs to the journey.',
    theme: 'Courage',
    author: 'Written for Someone Cares',
  },
  {
    day: 28,
    quote: 'A flower opens in its own small time.',
    theme: 'Acceptance',
    author: 'Written for Someone Cares',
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
