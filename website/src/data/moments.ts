export type Audience = 'families' | 'work' | 'developers';
export interface Moment { audience: Audience; title: string; ask: string; feed: string; see: string; capability: string }
export const MOMENTS: Moment[] = [
  // families — the graph leads
  { audience: 'families', title: 'The parents of your kid\'s friend', ask: '"Who can drive Mia\'s friends to Saturday\'s match?"', feed: 'Add Leo from the class list; the assistant proposes his parents from the school trip RSVPs.', see: 'A graph, not a list: Mia → Leo → Leo\'s parents → their car and their number.', capability: 'graph-relationship-queries' },
  { audience: 'families', title: 'The bill that files itself', ask: '"What did we pay for electricity in March?"', feed: 'Forward the bill to your household inbox.', see: '"Expected €120, actual €100" beside the March budget line and the 60/40 split.', capability: 'bills-inbox' },
  { audience: 'families', title: 'Why next month looks expensive', ask: '"Why are the kids\' costs higher next month?"', feed: 'Nothing new; the schedules you already keep are enough.', see: 'The three line items and dates that answer the question.', capability: 'money-questions' },
  { audience: 'families', title: 'Point your camera at the boiler', ask: '"When was the boiler last serviced?"', feed: 'One photo.', see: 'Make, model, a value estimate with its basis and a proposed service date, each waiting for your tap.', capability: 'asset-photo-identify' },
  { audience: 'families', title: 'Milk, by voice', ask: '"What is on the groceries list?"', feed: 'Say "milk" in the groceries thread.', see: 'The list updates in the app your partner has open.', capability: 'lists-by-voice' },
  { audience: 'families', title: 'School lands on the family calendar', ask: '"What does Leo have on Thursday?"', feed: 'Nothing; the school\'s schedule projects onto your calendar.', see: 'Leo\'s class next to the dentist you added by sentence.', capability: 'school-club-projection' },

  // work
  { audience: 'work', title: 'Write my standup', ask: '"Draft my standup."', feed: 'Your coding agent already has the commits and tasks.', see: 'Done, today, blockers as a draft; confirm to post.', capability: 'standup-from-agent' },
  { audience: 'work', title: 'The retro moment, caught', ask: '"What did we flag this sprint?"', feed: '"That flaky deploy wasted an hour."', see: 'A card in the Bad column with your vote.', capability: 'retro-from-agent' },
  { audience: 'work', title: 'Specs an agent can execute', ask: '"What is left on the bills inbox feature?"', feed: 'Acceptance criteria written once in SpecScore.', see: 'Per-criterion verdicts from the verify step.', capability: 'work-flow-specs' },
  { audience: 'work', title: 'Ask the data before you query it', ask: '"How many customers renewed in Q2?"', feed: 'DataTug\'s knowledge base of your schema.', see: 'The query, shown before it runs.', capability: 'work-data-questions' },
  { audience: 'work', title: 'Customers on the same graph', ask: '"Who at Acme have we met this year?"', feed: 'Contacts, meetings and events already in the work Space.', see: 'People with the meetings that connect you.', capability: 'customer-graph' },

  // developers
  { audience: 'developers', title: 'Land three branches with one CI run', ask: '"Drain the finished branches."', feed: 'wb-merge batches, validates once, pushes once.', see: 'The remote SHA as the receipt.', capability: 'skill-wb' },
  { audience: 'developers', title: 'From idea to acceptance criteria', ask: '"/specify this."', feed: 'A one-page idea.', see: 'A lint-clean feature with Given/When/Then.', capability: 'skill-specscore' },
  { audience: 'developers', title: 'The same skill runs your life', ask: '"Add Jane to my family contacts."', feed: 'The sneat skill over the sneat CLI.', see: 'A typed action, confirmed, in your family Space.', capability: 'skill-sneat' },
  { audience: 'developers', title: 'MCP behind the same permissions', ask: '"List my typed actions."', feed: 'sneat convo actions --json', see: 'The contract every surface shares.', capability: 'mcp-server' },
];
export const momentsFor = (audience: Audience): Moment[] => MOMENTS.filter((m) => m.audience === audience);
