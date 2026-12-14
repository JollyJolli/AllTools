export type AdSize = 'banner' | 'box';
export type FictionalAd = {
  id: number;
  headline: string;
  subcopy: string;
  cta: string;
  supportedSizes: readonly AdSize[];
  animated: boolean;
  enabled: boolean;
  accessibleCopy: string;
};
const copy = [
  ['SINGLE PNGs IN YOUR AREA!', 'They want to become JPEGs.', 'FIND PNGs NOW!'],
  ['DOWNLOAD MORE RAM!!!', '128 GB. Only 4 KB to download.', 'DOWNLOAD NOW!'],
  ['+99999 AURA', 'After converting your first WEBP.', 'CLAIM YOUR AURA'],
  ['CONGRATULATIONS!!!', 'You are our 67th millionth visitor.', 'CLAIM YOUR FREE PIXEL'],
  ['DIVORCED JPEGs NEAR YOU', 'Recently separated from their metadata.', 'MEET THEM'],
  ['BRO GOT COMPRESSED 💀', "He used to be 16 MB. Now he's 67 KB.", "IT'S OVER"],
  ['FORMEN INTERNET 56K', 'Download a picture before your next birthday.', 'CONNECT NOW'],
  ['ALL YOUR JPEG ARE BELONG TO US', 'Someone set us up the PNG.', 'TAKE OFF EVERY GIF'],
  [
    "BIG PNG DOESN'T WANT YOU TO KNOW THIS",
    'One weird trick to change file formats.',
    'DISCOVER THE SECRET',
  ],
  ["YOU WOULDN'T DOWNLOAD A PIXEL", 'Or would you?', 'DOWNLOAD PIXEL'],
] as const;
export const ads: readonly FictionalAd[] = copy.map(([headline, subcopy, cta], index) => ({
  id: index + 1,
  headline,
  subcopy,
  cta,
  supportedSizes: ['banner', 'box'],
  animated: index === 3 || index === 8,
  enabled: true,
  accessibleCopy: `Fictional advertisement: ${headline}. ${subcopy}`,
}));

const sameSelection = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length &&
  [...a].sort((x, y) => x - y).every((id, i) => id === [...b].sort((x, y) => x - y)[i]);

/** Pick three different enabled ads; never repeat a forbidden three-ad set. */
export function chooseAdIds(
  forbidden: readonly (readonly number[])[] = [],
  random = Math.random,
): number[] {
  const ids = ads.filter((ad) => ad.enabled).map((ad) => ad.id);
  if (ids.length < 3) throw Error('At least three fictional ads are required.');
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const chosen = ids.slice(0, 3);
  if (forbidden.some((previous) => sameSelection(chosen, previous))) {
    for (const replacement of ids.slice(3)) {
      const alternative = [chosen[0], chosen[1], replacement];
      if (!forbidden.some((previous) => sameSelection(alternative, previous))) return alternative;
    }
  }
  return chosen;
}
