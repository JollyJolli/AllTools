import { mkdir, writeFile } from 'node:fs/promises';
const badges = [
  ['100% Free', 'FREE', '#ffff00', '#000080'],
  ['Open Source', 'SOURCE', '#00ffff', '#181858'],
  ['Formen Network', 'FORMEN', '#ffffff', '#b00000'],
  ['No Tracking', 'NO TRACK', '#00ff88', '#111111'],
  ['Apache 2.0', 'APACHE', '#ffee77', '#6b2000'],
  ['Made for the WWW', 'WWW', '#ffffff', '#000080'],
  ['Best Viewed With Eyes', 'EYES', '#ffff00', '#552288'],
  ['HTML Powered', 'HTML', '#ffaaaa', '#111111'],
];
await mkdir('public/badges', { recursive: true });
for (const [name, word, fg, bg] of badges) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="31" viewBox="0 0 88 31"><rect width="88" height="31" fill="${bg}"/><path d="M1 1h86v29H1z" fill="none" stroke="${fg}" stroke-width="2"/><rect x="4" y="4" width="17" height="23" fill="${fg}"/><path d="M7 8h11v2H7zm0 5h11v2H7zm0 5h11v2H7z" fill="${bg}"/><text x="54" y="15" text-anchor="middle" font-family="Arial" font-weight="900" font-size="${word.length > 6 ? 9 : 12}" fill="${fg}">${word}</text><text x="54" y="24" text-anchor="middle" font-family="Arial" font-size="6" fill="${fg}">ALLTOOLS</text></svg>`;
  await writeFile(`public/badges/${slug}.svg`, svg);
}
