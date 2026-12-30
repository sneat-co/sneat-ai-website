/**
 * Home page copy. The idea is "chat on the go" (founder, 2026-12-30): people
 * say things in the middle of a day, and each thing lands where it belongs.
 *
 * Everything under `say` must be a `live` Telegram capability in
 * capabilities.ts; everything under `next` must not be. tests/data.test.mjs
 * checks both.
 */
export const TELEGRAM = 'https://t.me/SneatBot';

export const HOME = {
  time: 'Wednesday, 8:25am',
  headline: 'Say it once. Then let it go.',
  lede: 'You’re halfway to school, someone needs a dentist, and you’re out of milk. Tell Sneat AI the way you’d tell a person, and it puts each thing where your family will find it.',
  chat: [
    { from: 'you', text: 'Dentist for Leo next Tuesday at 9' },
    { from: 'ai', text: 'Done. Tuesday, 9:00, on the family calendar with Leo.' },
    { from: 'you', text: 'Milk' },
    { from: 'ai', text: 'Added to Groceries.' },
  ],
  say: [
    { capability: 'lists-by-voice', pic: 'milk', alt: 'A teenage girl tips an empty milk carton over her cereal bowl, one eyebrow raised, while her grandfather laughs behind his newspaper', ask: 'Milk', reply: 'Added to Groceries.', title: 'One word is enough', text: 'The carton is empty and the bowl isn’t. Type “milk” and it’s on the list. Type “bought milk” and it’s ticked off, so nobody buys it twice.' },
    { capability: 'calendar-from-sentence', pic: 'train', alt: 'A man on a train smiles into his phone as the countryside passes, a dog asleep at his feet', ask: 'Meet Sarah tomorrow at 15:00', reply: 'On your calendar, tomorrow at 15:00.', title: 'The calendar fills in as you talk', text: 'You don’t open an app, find the day and fill in a form. You say it while you still remember it.' },
    { capability: 'convo-typed-actions', pic: 'gate', alt: 'Two parents laugh as they swap numbers at a green school gate, one with a toddler in a pushchair', ask: 'Add Jane +353 85 555 0142 to contacts', reply: 'Jane is in your contacts.', title: 'The people you meet don’t get lost', text: 'A friend’s mum, the plumber who actually turned up. Add them at the gate, before the scrap of paper goes through the wash.' },
  ],
  where: [
    {
      pic: 'laptop',
      alt: 'A grandfather chuckles at his laptop by a sunny window while his granddaughter leans on his chair and a cat sleeps on the sill',
      title: 'Inside the AI you already use',
      text: 'Keep the AI you like. Connect it once, and it can check your family’s lists and calendar and add to them, right in the same chat.',
      ways: [
        { name: 'ChatGPT', status: 'beta', label: 'Preview', text: 'Connects on the web through our MCP server, a standard way to plug tools into an AI. For Business, Enterprise and Edu. You choose what it may read and what it may change.', href: '/chatgpt/' },
        { name: 'Claude', status: 'beta', label: 'Beta', text: 'In Claude Desktop and Claude Code, through the sneat tool on your computer.', href: 'https://github.com/sneat-co/sneat-cli#connect-an-ai-assistant' },
        { name: 'Coding agents', status: 'beta', label: 'Beta', text: 'Codex, Cursor, Gemini CLI and others, through the sneat skill. It asks before anything destructive.', href: '/skills/sneat/' },
      ],
    },
    {
      pic: 'kitchen',
      alt: 'In a kitchen at dusk, a dad holding a baby packs a lunch box and talks to a phone propped against the fruit bowl while his daughter laughs beside him',
      title: 'Or on its own',
      text: 'No other AI needed. Open a chat with Sneat AI and start talking.',
      ways: [
        { name: 'Telegram', status: 'live', label: 'Open now', text: 'Message it like anyone else.', href: TELEGRAM },
        { name: 'Sneat Chat', status: 'soon', label: 'Coming soon', text: 'Our own chat on the web. Every change is shown as a card first, and nothing happens until you confirm.', href: '/chat/' },
      ],
    },
  ],
  next: [
    { capability: 'graph-relationship-queries', ask: 'Who can drive Mia’s friends to Saturday’s match?' },
    { capability: 'asset-grounded-qa', ask: 'When does the dishwasher warranty end?' },
    { capability: 'money-questions', ask: 'Why do the kids cost more next month?' },
  ],
};
