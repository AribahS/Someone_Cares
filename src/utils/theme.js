/** Shared room palette; companion choice changes only the small UI accent. */
export function getThemeTokens(companionId) {
  return {
    accent: companionId === 'moonlight' ? '#7661df' : '#2876c7',
    primary: '#245e9e',
    paper: '#fff9ec',
    nightWall: '#172e52',
    dayWall: '#bfe0f4',
  };
}
