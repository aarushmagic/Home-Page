// Shared by the deck and workshop. The order here is the reading order.
const projects = [
  {
    id: 'linked-lamp',
    title: 'Linked Lamp',
    rank: 'A',
    suit: 'heart',
    picture: 'cards/linked-lamp.svg',
    category: 'Embedded systems',
    tools: 'ESP32 · C++ · FreeRTOS · MQTT',
    summary: [
      'Linked Lamp is an open-source pair of Wi-Fi friendship lamps. Tap one lamp and its twin lights up in your color anywhere in the world, or hold to pick a new color and launch shared web modes like Virtual Bonfire and Co-Pomodoro.',
      'I wrote the ESP32 firmware in C++ using FreeRTOS so touch sensing and LED animations run without blocking network traffic. The lamps sync over TLS MQTT in under 100ms, and anyone can flash the firmware directly in a browser.',
    ],
    lead: 'Tap one lamp and its twin lights up in your color anywhere in the world.',
    story:
      'I wrote the ESP32 firmware in C++ using FreeRTOS so touch sensing and LED animations run without blocking network traffic.',
    result:
      'The lamps sync over TLS MQTT in under 100ms, and anyone can flash the firmware directly in a browser.',
    live: 'https://www.linkedlamp.com/',
    action: 'Explore the lamps',
    repo: 'Linked-Lamp',
  },
  {
    id: 'bambucontrol',
    title: 'BambuControl',
    rank: 'K',
    suit: 'spade',
    picture: 'cards/bambucontrol.svg',
    category: 'IoT access control',
    tools: 'Python · Access Control · MQTT',
    summary: [
      'BambuControl is an access control system I built for shared Bambu Lab 3D printers in Georgia Tech’s makerspace. Whenever a print starts, a Python service intercepts the printer’s MQTT events and checks the user against our training roster and print log.',
      'It uses fuzzy matching so small name typos do not block trained users. Unverified prints pause automatically, and an on-printer screen shows a QR code to log the job or lets staff approve it remotely.',
    ],
    lead: 'Access control for shared Bambu Lab 3D printers in Georgia Tech’s makerspace.',
    story:
      'A Python service intercepts live printer MQTT events and checks each job against our training roster with fuzzy matching for small name typos.',
    result:
      'Unverified prints pause automatically, and an on-printer screen shows a QR code to log the job or lets staff approve it remotely.',
    repo: 'BambuControl',
  },
  {
    id: 'sundial',
    title: 'Sundial',
    rank: 'Q',
    suit: 'club',
    picture: 'cards/sundial.svg',
    category: 'Computational geometry',
    tools: 'HTML · CSS · JavaScript · Geolocation',
    summary: [
      'Sundials only tell accurate time at the latitude they are built for. This web app uses the browser Geolocation API in JavaScript to read your coordinates and calculate the exact gnomon angle and hour lines for your location.',
      'It outputs a printable template built with HTML and CSS that you can cut and fold into a working paper sundial. Everything runs client-side with no backend.',
    ],
    lead: 'A web app that generates a printable paper sundial calibrated for your latitude.',
    story:
      'It uses the browser Geolocation API in JavaScript to read your coordinates and calculate the gnomon angle and hour lines.',
    result:
      'The printable template is built with HTML and CSS and runs entirely client-side with no backend.',
    live: 'https://sundial.aarushmagic.com/make/two',
    action: 'Make a sundial',
    repo: 'Sundial',
  },
  {
    id: 'rsa',
    title: 'RSA Encryption',
    rank: 'J',
    suit: 'diamond',
    picture: 'cards/rsa.svg',
    category: 'Interactive education',
    tools: 'JavaScript · Cryptography · RSA',
    summary: [
      'RSA Encryption is an interactive educational tool for learning how public-key cryptography works. Users generate public and private key pairs or paste PEM keys, then encrypt a message and decrypt it back to see each step of the RSA algorithm.',
      'I implemented the cryptography math directly in JavaScript with BigInt arithmetic for prime generation and modular exponentiation. The site also explains why this simplified educational RSA is not secure for real data.',
    ],
    lead: 'An interactive educational tool for learning how RSA public-key cryptography works.',
    story:
      'I implemented the RSA math directly in JavaScript using BigInt arithmetic for prime generation and modular exponentiation.',
    result:
      'Users generate key pairs or paste PEM keys to encrypt and decrypt messages while learning why simplified RSA is not safe for real data.',
    live: 'https://rsa.aarushmagic.com/preview',
    action: 'Try the demo',
    repo: 'RSA-Encryption',
  },
  {
    id: 'aarush-magic',
    title: 'Aarush Magic',
    rank: '10',
    suit: 'heart',
    picture: 'cards/aarush-magic.svg',
    category: 'Android App Development',
    tools: 'Android App Development · Hobby',
    summary: [
      'Aarush Magic is a free tutorial website and Android app built around my card magic hobby. It lets beginners learn sleight-of-hand moves at their own pace with step-by-step video lessons.',
      'I built and published the Android app on the Google Play Store with separate beginner and advanced sections plus a Video of the Month, with no account required.',
    ],
    lead: 'A free card magic tutorial website and published Android app.',
    story:
      'Built around my card magic hobby, it teaches sleight-of-hand moves with step-by-step video lessons.',
    result:
      'Published on the Google Play Store with beginner and advanced sections plus a Video of the Month, with no account required.',
    live: 'https://aarushmagic.com/',
    action: 'Visit Aarush Magic',
  },
  // Add another project here. See README.md for a template.
];

const github = 'https://github.com/aarushmagic/';

function projectLinks(project, { showArrow = true } = {}) {
  const links = [];
  const suffix = showArrow ? ' <span aria-hidden="true">↗</span>' : '';
  if (project.live) links.push([project.action || 'Visit website', project.live]);
  if (project.repo)
    links.push(['GitHub', project.repo.startsWith('https://') ? project.repo : github + project.repo]);
  return links
    .map(([label, href]) => `<a href="${href}" target="_blank" rel="noopener">${label}${suffix}</a>`)
    .join('');
}
