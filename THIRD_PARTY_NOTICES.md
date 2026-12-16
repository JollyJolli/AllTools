# Third-party notices

The application source is licensed under Apache-2.0. Direct runtime dependencies are React and React DOM (MIT), React Router DOM (MIT), JSZip (MIT or GPLv3 dual license; used under MIT), Exifr (MIT), and Font Awesome Free SVG core, solid/brands icon packs and React wrapper (MIT/CC BY 4.0/SIL OFL 1.1 as applicable to code, icons and fonts; see package license files). Build and test tooling includes Vite, TypeScript, Vitest, Playwright, ESLint and Prettier under their respective open-source licenses.

The lockfile contains transitive dependency details. No external fonts, images, ad scripts or CDNs are loaded at runtime. AllTools artwork and badges in this repository are original project assets.

PDF page editing uses pdf-lib under the MIT license. It is bundled locally and loaded only by PDF routes.

PDF rendering uses locally bundled PDF.js (`pdfjs-dist`) under Apache-2.0. Its worker is loaded only when PDF rendering or previews are needed.
