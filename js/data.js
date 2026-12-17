// Sample account for the demo. Balances, totals and budgets are all
// calculated from these transactions, so every number on screen adds up.

const profile = {
  name: 'Sofia Martens',
  today: '2026-12-17',
  openingBalance: 6842.19, // main account on 30 Nov, end of day
  savings: 18406.55,
};

const categories = {
  housing: { label: 'Housing', color: '#6d4aff' },
  groceries: { label: 'Groceries', color: '#22b07d' },
  dining: { label: 'Dining out', color: '#ff8a4c' },
  transport: { label: 'Transport', color: '#2f8cff' },
  shopping: { label: 'Shopping', color: '#ff5fa2' },
  bills: { label: 'Bills', color: '#f2b200' },
  travel: { label: 'Travel', color: '#14b8c4' },
  subscriptions: { label: 'Subscriptions', color: '#8a94a6' },
  income: { label: 'Income', color: '#22b07d' },
};

const cards = [
  { id: 'black', label: 'Everyday', kind: 'Debit', last4: '4821', expires: '09/29', limit: 2500, theme: 'black' },
  { id: 'violet', label: 'Online', kind: 'Virtual', last4: '7093', expires: '03/28', limit: 800, theme: 'violet' },
  { id: 'peach', label: 'Travel', kind: 'Debit', last4: '1157', expires: '11/27', limit: 1500, theme: 'peach' },
];

const transactions = [
  { date: '2026-12-01', merchant: 'Northlane B.V.', note: 'Salary December', category: 'income', amount: 4350.00 },
  { date: '2026-12-01', merchant: 'Keizer Rentals', note: 'Rent', category: 'housing', amount: -1450.00 },
  { date: '2026-12-02', merchant: 'Greenleaf Market', category: 'groceries', amount: -64.18, card: 'black' },
  { date: '2026-12-02', merchant: 'City Transit', note: 'Monthly pass', category: 'transport', amount: -99.00, card: 'black' },
  { date: '2026-12-03', merchant: 'Volt Energy', note: 'Electricity and gas', category: 'bills', amount: -128.40 },
  { date: '2026-12-03', merchant: 'Fibrenet', note: 'Internet', category: 'bills', amount: -44.95 },
  { date: '2026-12-04', merchant: 'Soundwave', note: 'Music, family plan', category: 'subscriptions', amount: -17.99, card: 'violet' },
  { date: '2026-12-05', merchant: 'Trattoria Lupa', category: 'dining', amount: -58.60, card: 'black' },
  { date: '2026-12-06', merchant: 'Greenleaf Market', category: 'groceries', amount: -82.35, card: 'black' },
  { date: '2026-12-06', merchant: 'Atelier Nord', note: 'Winter coat', category: 'shopping', amount: -189.00, card: 'black' },
  { date: '2026-12-07', merchant: 'Cinema Royal', category: 'dining', amount: -27.00, card: 'black' },
  { date: '2026-12-08', merchant: 'Cloudbox', note: 'Storage 2 TB', category: 'subscriptions', amount: -9.99, card: 'violet' },
  { date: '2026-12-09', merchant: 'Greenleaf Market', category: 'groceries', amount: -71.42, card: 'black' },
  { date: '2026-12-10', merchant: 'Studio Brink', note: 'Freelance invoice #0412', category: 'income', amount: 620.00 },
  { date: '2026-12-10', merchant: 'Mobi', note: 'Phone plan', category: 'bills', amount: -22.50 },
  { date: '2026-12-11', merchant: 'Pho Saigon', category: 'dining', amount: -34.80, card: 'black' },
  { date: '2026-12-12', merchant: 'Pagehouse Books', category: 'shopping', amount: -42.90, card: 'violet' },
  { date: '2026-12-13', merchant: 'Greenleaf Market', category: 'groceries', amount: -93.07, card: 'black' },
  { date: '2026-12-13', merchant: 'SkyBridge Air', note: 'Amsterdam to Lisbon', category: 'travel', amount: -214.00, card: 'peach' },
  { date: '2026-12-14', merchant: 'Bar Oost', category: 'dining', amount: -46.50, card: 'black' },
  { date: '2026-12-15', merchant: 'FlexFit Gym', note: 'Membership', category: 'subscriptions', amount: -34.95, card: 'black' },
  { date: '2026-12-15', merchant: 'Bakkerij Vos', category: 'groceries', amount: -12.40, card: 'black' },
  { date: '2026-12-16', merchant: 'Greenleaf Market', category: 'groceries', amount: -58.66, card: 'black' },
  { date: '2026-12-16', merchant: 'Lumen Home', note: 'Desk lamp', category: 'shopping', amount: -69.95, card: 'violet' },
  { date: '2026-12-17', merchant: 'Kaffa Roasters', category: 'dining', amount: -8.90, card: 'black' },
  { date: '2026-12-17', merchant: 'Ride Share', category: 'transport', amount: -16.20, card: 'black' },
];

// Spending (excluding transfers to savings) for previous months
const monthlySpending = [
  { month: 'Jul', amount: 2912.44 },
  { month: 'Aug', amount: 3184.10 },
  { month: 'Sep', amount: 2746.85 },
  { month: 'Oct', amount: 2968.32 },
  { month: 'Nov', amount: 3342.67 },
];

const budgets = { groceries: 450, dining: 250, shopping: 400, transport: 140, subscriptions: 70 };

const goals = [
  { name: 'Lisbon trip', saved: 1240, target: 2000, color: '#ff8a4c' },
  { name: 'New laptop', saved: 1850, target: 2400, color: '#6d4aff' },
  { name: 'Emergency fund', saved: 12000, target: 15000, color: '#22b07d' },
];

const contacts = [
  { name: 'Noor Haddad', tone: '#ffd3b8' },
  { name: 'Daan Visser', tone: '#c9d8ff' },
  { name: 'Mila Jansen', tone: '#d9ccff' },
  { name: 'Yusuf Kaya', tone: '#c7f0dc' },
  { name: 'Emma de Vries', tone: '#ffd0e4' },
];
