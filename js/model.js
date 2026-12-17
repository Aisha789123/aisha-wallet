const sum = list => list.reduce((total, value) => total + value, 0);
const round = value => Math.round(value * 100) / 100;

const income = transactions.filter(t => t.amount > 0);
const expenses = transactions.filter(t => t.amount < 0);

const month = {
  income: round(sum(income.map(t => t.amount))),
  spending: round(-sum(expenses.map(t => t.amount))),
};
month.saved = round(month.income - month.spending);
month.savingsRate = month.saved / month.income;

const mainBalance = round(profile.openingBalance + month.income - month.spending);
const totalBalance = round(mainBalance + profile.savings);

// Balance at the end of every day this month, for the overview chart
const dailyBalance = (() => {
  const days = Number(profile.today.slice(-2));
  let balance = profile.openingBalance;
  return Array.from({ length: days }, (_, i) => {
    const date = `2026-12-${String(i + 1).padStart(2, '0')}`;
    balance += sum(transactions.filter(t => t.date === date).map(t => t.amount));
    return round(balance);
  });
})();

const spendingByCategory = Object.keys(categories)
  .filter(key => key !== 'income')
  .map(key => ({
    key,
    ...categories[key],
    amount: round(-sum(expenses.filter(t => t.category === key).map(t => t.amount))),
  }))
  .sort((a, b) => b.amount - a.amount);

const cardSpending = Object.fromEntries(cards.map(card => [
  card.id,
  round(-sum(expenses.filter(t => t.card === card.id).map(t => t.amount))),
]));

const lastMonth = monthlySpending[monthlySpending.length - 1].amount;
const lastMonthBalance = 25964.80; // total balance on 17 Nov

const money = (value, { sign = false, cents = true } = {}) => {
  const text = Math.abs(value).toLocaleString('en-GB', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
  const prefix = value < 0 ? '−' : sign ? '+' : '';
  return `${prefix}€${text}`;
};

const percent = (value, digits = 0) => `${(value * 100).toFixed(digits)}%`;

const shortDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
