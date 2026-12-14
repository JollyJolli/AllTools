export const en = {
  slogan: 'Your files. Your device. Your tools.',
  home: 'Home',
  converter: 'Converter',
  resizer: 'Resizer',
  about: 'About',
  privacy: 'Privacy',
  github: 'GitHub',
  welcome: 'WELCOME TO ALLTOOLS!',
  hero: 'Free tools for the World Wide Web.',
  heroCopy: 'Useful image tools, right in your browser. No sign-in, no uploads, no nonsense.',
  directory: '★ IMAGE TOOLS DIRECTORY ★',
  converterTitle: 'Image Converter',
  converterCopy: 'Change JPEG, PNG, WebP and BMP formats.',
  resizerTitle: 'Image Resizer',
  resizerCopy: 'Resize, crop, rotate and flip images.',
  openTool: 'OPEN TOOL →',
} as const;
export type TranslationKey = keyof typeof en;
export function t(key: TranslationKey) {
  return en[key];
}
