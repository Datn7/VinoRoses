import { cleanNote, giftNote, parseSong } from './love';

describe('love pages', () => {
  it('accepts YouTube and Spotify track links only', () => {
    expect(parseSong('https://www.youtube.com/watch?v=2Vv-BfVoq4g')).toEqual({ kind: 'youtube', id: '2Vv-BfVoq4g' });
    expect(parseSong('https://youtu.be/2Vv-BfVoq4g?t=3')).toEqual({ kind: 'youtube', id: '2Vv-BfVoq4g' });
    expect(parseSong('https://open.spotify.com/intl-de/track/0tgVpDi06FyKpA1z0VMD4v?si=x')?.kind).toBe('spotify');
    expect(parseSong('https://evil.example/watch?v=2Vv-BfVoq4g')).toBeNull();
    expect(parseSong('javascript:alert(1)')).toBeNull();
  });

  it('keeps only what the tier includes', () => {
    const input = { to: ' Nino ', from: 'Giorgi', message: 'Hi', songUrl: 'https://youtu.be/2Vv-BfVoq4g', since: '2021-06-12', gift: 'ring' };
    expect(cleanNote(input, 'letter')).toEqual({ to: 'Nino', from: 'Giorgi', message: 'Hi', gift: 'ring' });
    expect(cleanNote(input, 'eternal')?.since).toBe('2021-06-12');
    expect(cleanNote({ ...input, gift: 'yacht' }, 'letter')).toBeNull();
    expect(cleanNote({ ...input, message: '' }, 'letter')).toBeNull();
    expect(cleanNote(input, 'premium')).toBeNull();
  });

  it('makes a page for a bouquet gift from the card', () => {
    expect(giftNote('car', 'Nino', '', '')).toEqual({ to: 'Nino', from: '', message: '', gift: 'car' });
    expect(giftNote('car', '', 'Giorgi', 'Hi')).toBeNull();
  });
});
