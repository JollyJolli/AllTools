# Design specification — AllTools by Formen

## Identity
Authentic chaotic late-1990s Internet (1995–1999), GeoCities, classic directories, freeware portals and desktop software. Chaos 7/10 for public pages, much calmer tool interfaces. Original visuals, not copies of proprietary OS/browser art. No mascot. Retro on the outside, modern on the inside. Avoid generic SaaS, oversized heroes, bento marketing grids, excessive rounding, generic illustrations/glows, modern glass panels, filler copy and fake testimonials. Historically appropriate bevels, textures, gradients and pixel art are welcome. Never mention AI in public content, including ads.

Palette: navy #000080, yellow #FFFF00, red #FF0000, silver #C0C0C0, white #FFFFFF. Supporting hyperlink blue #0000EE, visited purple #551A8B, gray #808080, black, cyan #00FFFF, green #00FF00. Adjust for accessible contrast (e.g. darker red text on white). Classic web-safe Arial/Verdana/Tahoma/Times New Roman/Courier New; optional locally hosted licensed VT323 or Pixelify Sans for decoration/technical indicators. Readable body text. Original bold, slightly italic AllTools wordmark (yellow with red offset on navy is a concept, not rigid requirement), “by Formen”, favicon, pixel-art icons. No copyrighted artwork without license.

Classic Internet Light is the only appearance: silver/white surfaces, navy title bars, blue links and black text, including when the operating system prefers dark colors. No theme selector or system detection. Design tokens, square corners, beveled buttons, inset fields, underlined links, classic title/status bars and menus, restrained textures. Use a retro segmented indeterminate animation when loading progress cannot be measured. Avoid unsafe flashing; reduced-motion support.

## Page composition
Desktop portal: compact header, classic navigation, prominent top banner, main directory/content and secondary ad sidebar, privacy explanation and footer. Final layout flexible for visual quality. Two real tools immediately visible; links to Home, Converter, Resizer, About, Privacy, GitHub. Narrow layouts stack sidebar below content. No fake founding dates, fabricated endorsements or visitor counter. Slogan: “Your files. Your device. Your tools.” Suggested header copy: “Welcome to AllTools!” / “Free tools for the World Wide Web.”

Tool pages: dedicated clean retro software windows with functional title/menu bars, file list, preview, settings panel, primary action, status/results area and accessible dialogs. No fictional ads anywhere inside tool routes, including modal or result states. Avoid decorative controls masquerading as working ones.

404: original humorous classic Internet Explorer-inspired error layout, clear missing-page message, home link, fake ad. Create original 88×31 badges (actual asset size), downloadable official AllTools badge and HTML embed snippet. Concepts: 100% Free, Open Source, Formen Network, No Tracking, Apache 2.0, Made for the WWW, Best Viewed With Eyes, HTML Powered. No other nostalgia extras.

## Exactly 10 fictional ads
Mix static and animated, original pixel graphics, varied typography, artwork and layouts, authentic late-90s banners, contemporary brainrot and classic Internet jokes. No external images/scripts, real ads, AI references or visible “PARODY AD”/“FAKE AD” labels on artwork. Ads are never system/security alerts or actual download controls; visually distinguish ad regions from tool functionality. No personal data, money, permissions, tracking, redirects, external popups or initiated downloads. Use accessible button semantics, region identification and accessible names that make their fictional nature clear to assistive technology.

| # | Headline | Subcopy | CTA concept |
|---|---|---|---|
| 1 | SINGLE PNGs IN YOUR AREA! | They want to become JPEGs. | FIND PNGs NOW! |
| 2 | DOWNLOAD MORE RAM!!! | 128 GB. Only 4 KB to download. | DOWNLOAD NOW! |
| 3 | +99999 AURA | After converting your first WEBP. | CLAIM YOUR AURA |
| 4 | CONGRATULATIONS!!! | You are our 67th millionth visitor. | CLAIM YOUR FREE PIXEL |
| 5 | DIVORCED JPEGs NEAR YOU | Recently separated from their metadata. | MEET THEM |
| 6 | BRO GOT COMPRESSED 💀 | He used to be 16 MB. Now he's 67 KB. | IT'S OVER |
| 7 | FORMEN INTERNET 56K | Download a picture before your next birthday. | CONNECT NOW |
| 8 | ALL YOUR JPEG ARE BELONG TO US | Someone set us up the PNG. | TAKE OFF EVERY GIF |
| 9 | BIG PNG DOESN'T WANT YOU TO KNOW THIS | One weird trick to change file formats. | DISCOVER THE SECRET |
| 10 | YOU WOULDN'T DOWNLOAD A PIXEL | Or would you? | DOWNLOAD PIXEL |

Use varied compositions with original sprites, hardware, floppy disks, image-format characters (not official mascots), starbursts, arrows, beveled CTA and pixel illustrations. Create suitable variants for classic slots (468×60, 728×90, 120×600, 160×600, 300×250); not every ad needs every size. Do not stretch assets illegibly. Ads randomized on every full page reload and eligible non-tool page navigation, without timed rotation or duplicate IDs on a page. Consecutive homepage refreshes must have different three-ad selections. Individual animations may loop safely and respect reduced motion. Central registry of ID, component/artwork, supported sizes, animation, accessible copy, enabled flag.

## Exact ad-click dialog
Title: AllTools — Advertisement.exe

Congratulations! You've clicked on a fake ad.

The owner of this website hates ads on websites. So instead of putting real ads here, we made our own stupid ones to recreate the classic Internet experience.

No advertisers. No tracking. Just for fun.

You have successfully generated $0.00 in revenue.

Dismiss: Understandable, have a nice day.

Every ad opens this same in-app retro dialog. Close button/Escape/dismiss all work. Focus trap/return. No real ad functionality. The fictional visitor claim exists only in ad #4, not actual analytics or counter.

## Visual QA
Use actual desktop browser screenshots of all main pages, the loading screen, light appearance even with a dark OS preference, empty/filled tools, processing/results, metadata/ad dialogs and 404. Inspect typography, alignment, contrast, clipping, ad art originality, functional hierarchy. Fix problems rather than merely capturing screenshots. Public pages should feel like an independent 1998 freeware portal, not modern UI with retro stickers.

## Loading and interface icons

During actual initial loading and meaningful tool initialization, show a navy backdrop and centered silver beveled window titled AllTools.exe, AllTools by Formen branding, an indeterminate blue segmented bar, randomized humorous status copy and footer “Please do not unplug the Internet.” No advertisements, fake percentages or artificial delays. Bundle Font Awesome Free React packages locally, import individual interface icons, and keep original pixel illustrations, badges and advertisement artwork.
