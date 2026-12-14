const messages = [
  'Connecting to the World Wide Web...',
  'Counting pixels...',
  'Feeding the JPEGs...',
  'Downloading absolutely no RAM...',
  'Untangling the Internet cables...',
  'Summoning the PNGs...',
  'Searching for the missing pixels...',
  'Polishing the floppy disks...',
];
const target = document.querySelector('[data-loading-message]');
if (target) target.textContent = messages[Math.floor(Math.random() * messages.length)];
