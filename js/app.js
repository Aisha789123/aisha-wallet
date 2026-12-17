const chip = `
  <svg class="chip" viewBox="0 0 38 28">
    <rect x="0.5" y="0.5" width="37" height="27" rx="6" fill="#f3d48a" stroke="#c9a54e"/>
    <path d="M0 10h12M0 18h12M26 10h12M26 18h12M12 0v28M26 0v28M12 14h14" stroke="#c9a54e" fill="none"/>
  </svg>`;

const initials = name => name.split(' ').filter(part => part[0] === part[0].toUpperCase()).map(part => part[0]).join('').slice(0, 2);

function cardFace(card) {
  return `
    <div class="bank-card ${card.theme}">
      <header>
        <span class="wordmark">Aisha</span>
        <span class="kind">${card.kind}</span>
      </header>
      ${chip}
      <p class="number">•••• •••• •••• ${card.last4}</p>
      <footer>
        <span>${profile.name}</span>
        <span>${card.expires}</span>
      </footer>
    </div>`;
}

function cardBack(card) {
  return `
    <div class="bank-card back ${card.theme}">
      <div class="strip"></div>
      <div class="sign"><i></i><b>•••</b></div>
      <p>Tap the card in the app to reveal the CVC. Issued by aif. Payments B.V.</p>
    </div>`;
}

function merchantLogo(transaction) {
  const { color } = categories[transaction.category];
  return `<span class="logo" style="background:${color}">${transaction.merchant[0]}</span>`;
}

function transactionList(list) {
  return list.map(t => `
    <li>
      ${merchantLogo(t)}
      <div><b>${t.merchant}</b><small>${t.note ?? categories[t.category].label} · ${shortDate(t.date)}</small></div>
      <span class="value ${t.amount > 0 ? 'in' : ''}">${money(t.amount, { sign: true })}</span>
    </li>`).join('');
}

function balanceChart(container) {
  const width = container.clientWidth;
  const height = container.clientHeight;
  const min = Math.min(...dailyBalance) - 900;
  const max = Math.max(...dailyBalance) + 150;
  const x = i => (i / (dailyBalance.length - 1)) * width;
  const y = v => height - 18 - ((v - min) / (max - min)) * (height - 48);
  const points = dailyBalance.map((v, i) => [x(i), y(v)]);

  let line = `M${points[0]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    line += ` C${(x0 + x1) / 2},${y0} ${(x0 + x1) / 2},${y1} ${x1},${y1}`;
  }
  const [lastX, lastY] = points[points.length - 1];

  container.innerHTML = `
    <svg>
      <defs>
        <linearGradient id="balanceFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#6d4aff" stop-opacity="0.32"/>
          <stop offset="1" stop-color="#6d4aff" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="balanceReveal"><rect width="0" height="${height}"/></clipPath>
      </defs>
      <g clip-path="url(#balanceReveal)">
        <path d="${line} L${width},${height} L0,${height}Z" fill="url(#balanceFill)"/>
        <path d="${line}" fill="none" stroke="#6d4aff" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="${lastX}" cy="${lastY}" r="6" fill="#6d4aff" stroke="var(--surface-solid)" stroke-width="3"/>
      </g>
      <text x="0" y="12" fill="var(--muted)" font-size="12" font-weight="600">Main account this month</text>
      <text x="0" y="${height - 2}" fill="var(--faint)" font-size="11.5">1 Dec</text>
      <text x="${width}" y="${height - 2}" fill="var(--faint)" font-size="11.5" text-anchor="end">Today</text>
    </svg>`;

  return progress => container.querySelector('#balanceReveal rect').setAttribute('width', width * progress);
}

function ring(value, color, size = 52, stroke = 6) {
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  return `
    <svg viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--chip-strong)" stroke-width="${stroke}"/>
      <circle class="ring" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
        stroke-linecap="round" stroke-dasharray="0 ${length}" data-length="${length}" data-value="${value}"/>
    </svg>`;
}

/* Pages */

function renderOverview(page) {
  const change = totalBalance / lastMonthBalance - 1;
  const history = monthlySpending.concat({ month: 'Dec', amount: month.spending });
  const tallest = Math.max(...history.map(m => m.amount));

  page.innerHTML = `
    <article class="glass panel balance">
      <div>
        <p class="label">Total balance</p>
        <p class="amount" data-money="${totalBalance}">€0.00</p>
        <p class="change"><span class="pill up">${icon('arrowUp')} ${percent(change, 1)}</span> vs 17 November</p>
        <div class="accounts">
          <div class="account"><span>Main account</span><b>${money(mainBalance)}</b></div>
          <div class="account"><span>Savings</span><b>${money(profile.savings)}</b></div>
        </div>
      </div>
      <div class="balance-chart" data-chart="balance"></div>
    </article>

    <article class="glass panel stack">
      <div class="panel-head"><h2>My cards</h2><span class="more">${cards.length} active</span></div>
      <div class="stack-area" data-stack>
        ${cards.slice().reverse().map(card => cardFace(card)).join('')}
      </div>
    </article>

    <article class="glass panel">
      <div class="panel-head"><h2>Spending</h2><span class="more">Last 6 months</span></div>
      <div class="bars">
        ${history.map((m, i) => `
          <div class="bar ${i === history.length - 1 ? 'now' : ''}">
            <i data-height="${(m.amount / tallest) * 150}" style="height:0"><em>€${(m.amount / 1000).toFixed(1)}k</em></i>
            <span>${m.month}</span>
          </div>`).join('')}
      </div>
      <p class="spend-note">December so far <b>${money(month.spending)}</b>, ${percent(1 - month.spending / lastMonth)} under November</p>
    </article>

    <article class="glass panel">
      <div class="panel-head"><h2>Recent activity</h2><span class="more">See all</span></div>
      <ul class="tx">${transactionList(transactions.slice(-5).reverse())}</ul>
    </article>

    <article class="glass panel">
      <div class="panel-head"><h2>Savings goals</h2><span class="more">${money(sum(goals.map(g => g.saved)), { cents: false })}</span></div>
      <div class="goals">
        ${goals.map(goal => `
          <div class="goal">
            ${ring(goal.saved / goal.target, goal.color)}
            <div><b>${goal.name}</b><small>${money(goal.saved, { cents: false })} of ${money(goal.target, { cents: false })} · ${percent(goal.saved / goal.target)}</small></div>
          </div>`).join('')}
      </div>
    </article>`;
}

function renderCards(page) {
  const card = cards[0];
  const spent = cardSpending[card.id];

  page.innerHTML = `
    <article class="glass panel card-showcase">
      <div class="panel-head"><h2>Everyday card</h2><span class="more">Tap the card to flip it</span></div>
      <div class="flipper">
        <div class="flip" data-flip>
          ${cardFace(card)}
          ${cardBack(card)}
          <div class="frost">${icon('snow')} Card frozen</div>
        </div>
      </div>
      <div class="thumbs">
        ${cards.map((c, i) => `<div class="bank-card ${c.theme} ${i === 0 ? 'selected' : ''}"></div>`).join('')}
      </div>
      <div class="limit">
        <header><span>Monthly limit</span><b>${money(spent)} of ${money(card.limit, { cents: false })}</b></header>
        <div class="track"><i data-width="${spent / card.limit}" style="width:0"></i></div>
      </div>
    </article>

    <article class="glass panel">
      <div class="panel-head"><h2>Card controls</h2></div>
      <div class="toggles">
        ${[
          { key: 'freeze', icon: 'snow', title: 'Freeze card', text: 'Block all payments instantly', on: false },
          { key: 'online', icon: 'globe', title: 'Online payments', text: 'Webshops and subscriptions', on: true },
          { key: 'contactless', icon: 'wave', title: 'Contactless', text: 'Up to €50 without PIN', on: true },
          { key: 'atm', icon: 'cash', title: 'Cash withdrawals', text: 'Abroad only with travel mode', on: false },
        ].map(row => `
          <div class="toggle-row">
            <span class="icon">${icon(row.icon)}</span>
            <div><b>${row.title}</b><small>${row.text}</small></div>
            <button class="switch" data-toggle="${row.key}" data-on="${row.on}" aria-label="${row.title}"><i></i></button>
          </div>`).join('')}
      </div>
    </article>

    <article class="glass panel">
      <div class="panel-head"><h2>Card details</h2></div>
      <div class="details">
        <div><span>Number</span><b>•••• ${card.last4}</b></div>
        <div><span>Expires</span><b>${card.expires}</b></div>
        <div><span>Type</span><b>${card.kind}</b></div>
      </div>
      <div class="panel-head" style="margin:16px 0 6px"><h2>Latest on this card</h2></div>
      <ul class="tx">${transactionList(transactions.filter(t => t.card === card.id).slice(-2).reverse())}</ul>
    </article>`;
}

function renderAnalytics(page) {
  const budgetTotal = sum(Object.values(budgets));
  const budgetUsed = sum(Object.keys(budgets).map(key => spendingByCategory.find(c => c.key === key).amount));
  const dailySpending = dailyBalance.map((_, i) => {
    const date = `2026-12-${String(i + 1).padStart(2, '0')}`;
    return -sum(expenses.filter(t => t.date === date && t.category !== 'housing').map(t => t.amount));
  });
  const busiestDay = Math.max(...dailySpending);

  const radius = 84;
  const length = 2 * Math.PI * radius;
  let offset = 0;

  const slices = spendingByCategory.map(category => {
    const share = category.amount / month.spending;
    const slice = { ...category, share, offset, size: Math.max(share * length - 4, 0.5) };
    offset += share * length;
    return slice;
  });

  page.innerHTML = `
    <article class="glass panel donut-panel">
      <div class="panel-head"><h2>Where your money went</h2><span class="more">1–17 December</span></div>
      <div class="donut">
        <svg viewBox="0 0 210 210">
          ${slices.map(s => `
            <circle class="slice" cx="105" cy="105" r="${radius}" fill="none" stroke="${s.color}" stroke-width="26"
              stroke-dasharray="0 ${length}" stroke-dashoffset="${-s.offset}" data-size="${s.size}" data-offset="${s.offset}"/>`).join('')}
        </svg>
        <div class="donut-center"><b data-money="${month.spending}">€0.00</b><span>spent this month</span></div>
      </div>
      <ul class="legend">
        ${slices.map(s => `<li><i style="background:${s.color}"></i><span>${s.label}</span><b>${money(s.amount)}</b><em>${percent(s.share)}</em></li>`).join('')}
      </ul>
      <div class="cashflow">
        <div><span>Money in</span><b>${money(month.income)}</b></div>
        <div><span>Money out</span><b>${money(month.spending)}</b></div>
        <div><span>Kept so far</span><b>${percent(month.savingsRate)}</b></div>
      </div>
      <div class="daily-head"><b>Daily spending</b><span>Rent left out</span></div>
      <div class="daily">
        ${dailySpending.map(day => `<i class="${day === busiestDay ? 'big' : ''}" data-height="${(day / busiestDay) * 88 + 4}" style="height:0"></i>`).join('')}
      </div>
    </article>

    <article class="glass panel" style="grid-row: span 2">
      <div class="panel-head"><h2>Budgets</h2><span class="more">December</span></div>
      <div class="budget-total">
        ${ring(budgetUsed / budgetTotal, '#6d4aff', 64, 8)}
        <div><b>${money(budgetUsed)} <small>of ${money(budgetTotal, { cents: false })}</small></b><small>${percent(1 - budgetUsed / budgetTotal)} left with 14 days to go</small></div>
      </div>
      ${Object.entries(budgets).map(([key, limit]) => {
        const spent = spendingByCategory.find(c => c.key === key).amount;
        return `
          <div class="budget ${spent > limit ? 'over' : ''}">
            <header><b>${categories[key].label}</b><span>${money(spent)} of ${money(limit, { cents: false })}</span></header>
            <div class="track" style="--tone:${categories[key].color}"><i data-width="${Math.min(spent / limit, 1)}" style="width:0"></i></div>
          </div>`;
      }).join('')}
    </article>`;
}

function renderTransfer(page) {
  const scheduled = [
    { merchant: 'Keizer Rentals', note: 'Rent · 1 Jan', category: 'housing', amount: -1450 },
    { merchant: 'Savings', note: 'Lisbon trip · 1 Jan', category: 'travel', amount: -200 },
    { merchant: 'Volt Energy', note: 'Electricity and gas · 3 Jan', category: 'bills', amount: -128.4 },
  ];

  page.innerHTML = `
    <article class="glass panel send">
      <div class="panel-head"><h2>Send money</h2><span class="more">Instant, free within the EU</span></div>
      <div class="people">
        ${contacts.map(person => `
          <button class="person" data-contact="${person.name}">
            <span class="avatar" style="--tone:${person.tone}">${initials(person.name)}</span>${person.name.split(' ')[0]}
          </button>`).join('')}
        <button class="person"><span class="avatar add">${icon('plus')}</span>New</button>
      </div>
      <label class="amount-box">
        <span data-recipient>Choose who to pay</span>
        <strong><span data-amount>€0</span><i class="caret"></i></strong>
      </label>
      <div class="quick">
        ${[25, 50, 100, 250].map(value => `<button data-quick="${value}">€${value}</button>`).join('')}
      </div>
      <div class="fields">
        <div><span>From</span><b>Main account · ${money(mainBalance)}</b></div>
        <div><span>Note</span><b data-note>Add a note</b></div>
      </div>
      <p class="meta"><span>Arrives <b>in seconds</b></span><span>Fee <b>€0.00</b></span><span>Daily limit <b>€5,000</b></span></p>
      <button class="send-button" data-send>${icon('send')} Send now</button>
      <div class="success">
        <canvas></canvas>
        <svg viewBox="0 0 96 96">
          <circle cx="48" cy="48" r="44" fill="#16a36b"/>
          <path class="tick" d="M29 49l13 13 25-27" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="60" stroke-dashoffset="60"/>
        </svg>
        <h3 data-sent></h3>
        <p data-new-balance></p>
      </div>
    </article>

    <article class="glass panel">
      <div class="panel-head"><h2>Upcoming</h2><span class="more">${icon('calendar')}</span></div>
      <ul class="tx">${transactionList(scheduled.map(s => ({ ...s, date: '2027-01-01' }))).replace(/ · 1 Jan<\/small>/g, '</small>')}</ul>
      <div class="panel-head" style="margin-top:18px"><h2>Sent recently</h2></div>
      <ul class="tx">
        <li><span class="avatar" style="--tone:#c9d8ff;width:38px;height:38px;border-radius:12px;font-size:13px">DV</span><div><b>Daan Visser</b><small>Concert tickets · 12 Dec</small></div><span class="value">−€64.00</span></li>
        <li><span class="avatar" style="--tone:#d9ccff;width:38px;height:38px;border-radius:12px;font-size:13px">MJ</span><div><b>Mila Jansen</b><small>Dinner split · 6 Dec</small></div><span class="value">−€31.25</span></li>
      </ul>
    </article>`;
}

/* Interactions */

async function fanCards() {
  const area = document.querySelector('[data-stack]');
  const stack = [...area.querySelectorAll('.bank-card')];
  const opening = area.dataset.open !== 'true';
  area.dataset.open = opening;

  await animate(700, t => {
    const p = opening ? t : 1 - t;
    stack.forEach((card, i) => {
      const fromTop = stack.length - 1 - i;
      const angle = (fromTop - 1) * -11 * p;
      const lift = fromTop * (14 - 26 * p);
      card.style.transform = `translateY(${lift}px) rotate(${angle}deg) scale(${1 - fromTop * 0.04 * (1 - p)})`;
    });
  }, { ease: opening ? easeBack : easeOut });
}

function stackCards() {
  const stack = [...document.querySelectorAll('[data-stack] .bank-card')];
  stack.forEach((card, i) => {
    const fromTop = stack.length - 1 - i;
    card.style.transform = `translateY(${fromTop * 14}px) scale(${1 - fromTop * 0.04})`;
  });
}

async function flipCard() {
  const flip = document.querySelector('[data-flip]');
  const from = Number(flip.dataset.angle || 0);
  const to = from + 180;
  flip.dataset.angle = to;
  await animate(900, t => {
    flip.style.transform = `rotateY(${from + (to - from) * t}deg)`;
  }, { ease: easeInOut });
}

async function setSwitch(button, on) {
  button.dataset.on = on;
  const knob = button.querySelector('i');
  await animate(260, t => {
    const x = on ? t : 1 - t;
    knob.style.transform = `translateX(${x * 18}px)`;
    button.style.background = on ? `rgba(109, 74, 255, ${0.15 + 0.85 * t})` : '';
  });
}

async function toggleSwitch(button) {
  const on = button.dataset.on !== 'true';
  const frost = button.dataset.toggle === 'freeze' && document.querySelector('.frost');
  await Promise.all([
    setSwitch(button, on),
    frost && animate(420, t => { frost.style.opacity = on ? t : 1 - t; }),
  ]);
}

function pickContact(button) {
  document.querySelectorAll('.person').forEach(p => p.classList.toggle('selected', p === button));
  document.querySelector('[data-recipient]').textContent = `Sending to ${button.dataset.contact}`;
}

function typeAmount(value) {
  document.querySelector('[data-amount]').textContent = value ? `€${value}` : '€0';
}

function confetti(canvas) {
  const box = canvas.getBoundingClientRect();
  canvas.width = box.width * 2;
  canvas.height = box.height * 2;
  const ctx = canvas.getContext('2d');
  const colors = ['#6d4aff', '#c6f432', '#ff8a4c', '#ff5fa2', '#2f8cff', '#16a36b'];

  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const pieces = Array.from({ length: 140 }, () => ({
    x: canvas.width / 2,
    y: canvas.height * 0.42,
    vx: (random() - 0.5) * 26,
    vy: -random() * 26 - 8,
    size: 8 + random() * 10,
    spin: (random() - 0.5) * 0.4,
    angle: random() * Math.PI,
    color: colors[Math.floor(random() * colors.length)],
  }));

  let last = performance.now();
  const started = last;

  function frame() {
    const now = performance.now();
    const steps = (now - last) / 16.7;
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of pieces) {
      p.vy += 0.7 * steps;
      p.vx *= 0.985 ** steps;
      p.x += p.vx * steps;
      p.y += p.vy * steps;
      p.angle += p.spin * steps;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    if (now - started < 3200) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

async function sendMoney() {
  const button = document.querySelector('[data-send]');
  const amount = Number(document.querySelector('[data-amount]').textContent.replace(/[^\d.]/g, ''));
  const recipient = document.querySelector('.person.selected');
  if (!amount || !recipient) return;

  button.textContent = 'Sending…';
  await wait(450);

  const success = document.querySelector('.success');
  success.querySelector('[data-sent]').textContent = `${money(amount)} sent to ${recipient.dataset.contact.split(' ')[0]}`;
  success.querySelector('[data-new-balance]').textContent = `New balance ${money(mainBalance - amount)}`;

  confetti(success.querySelector('canvas'));
  const tick = success.querySelector('.tick');
  const badge = success.querySelector('svg');
  await animate(380, t => { success.style.opacity = t; });
  await Promise.all([
    animate(520, t => { badge.style.transform = `scale(${0.4 + 0.6 * t})`; }, { ease: easeBack }),
    animate(480, t => { tick.style.strokeDashoffset = 60 * (1 - t); }, { delay: 160 }),
  ]);
}

function bindInteractions(page) {
  page.querySelector('[data-stack]')?.addEventListener('click', fanCards);
  page.querySelector('[data-flip]')?.addEventListener('click', flipCard);
  page.querySelectorAll('[data-toggle]').forEach(button => button.addEventListener('click', () => toggleSwitch(button)));
  page.querySelectorAll('[data-contact]').forEach(button => button.addEventListener('click', () => pickContact(button)));
  page.querySelector('[data-send]')?.addEventListener('click', sendMoney);
  page.querySelectorAll('[data-quick]').forEach(button => button.addEventListener('click', () => {
    page.querySelectorAll('[data-quick]').forEach(b => b.classList.toggle('on', b === button));
    typeAmount(button.dataset.quick + '.00');
  }));
}

/* Navigation */

const pages = {
  overview: { title: 'Good afternoon, Sofia', render: renderOverview },
  cards: { title: 'Cards', render: renderCards },
  analytics: { title: 'Analytics', render: renderAnalytics },
  transfer: { title: 'Transfers', render: renderTransfer },
};

async function enter(page) {
  const blocks = [...page.querySelectorAll('.panel')];
  const reveal = [];

  const chart = page.querySelector('[data-chart="balance"]');
  if (chart) reveal.push(balanceChart(chart));
  if (page.querySelector('[data-stack]')) stackCards();

  page.querySelectorAll('[data-toggle]').forEach(button => {
    if (button.dataset.on === 'true') {
      button.querySelector('i').style.transform = 'translateX(18px)';
      button.style.background = 'var(--accent)';
    }
  });

  const counters = [...page.querySelectorAll('[data-money]')];
  const heights = [...page.querySelectorAll('[data-height]')];
  const widths = [...page.querySelectorAll('[data-width]')];
  const rings = [...page.querySelectorAll('.ring')];
  const slices = [...page.querySelectorAll('.slice')];

  reveal.forEach(draw => draw(0));
  bindInteractions(page);

  blocks.forEach((block, i) => {
    animate(480, t => {
      block.style.opacity = t;
      block.style.transform = `translateY(${(1 - t) * 18}px) scale(${0.98 + 0.02 * t})`;
    }, { delay: i * 60 });
  });

  await animate(1100, t => {
    counters.forEach(el => { el.textContent = money(Number(el.dataset.money) * t); });
    heights.forEach(el => { el.style.height = `${Number(el.dataset.height) * t}px`; });
    widths.forEach(el => { el.style.width = `${Number(el.dataset.width) * t * 100}%`; });
    rings.forEach(el => {
      const length = Number(el.dataset.length);
      el.setAttribute('stroke-dasharray', `${length * Number(el.dataset.value) * t} ${length}`);
    });
    const sweep = t * 2 * Math.PI * 84;
    slices.forEach(el => {
      const visible = Math.min(Math.max(sweep - Number(el.dataset.offset), 0), Number(el.dataset.size));
      el.setAttribute('stroke-dasharray', `${visible} 1000`);
    });
    reveal.forEach(draw => draw(t));
  }, { delay: 120, ease: easeInOut });
}

let currentPage = null;

function show(name) {
  if (name === currentPage) return;
  currentPage = name;

  document.querySelectorAll('.nav-item[data-page]').forEach(item => item.classList.toggle('active', item.dataset.page === name));
  document.querySelector('.topbar h1').textContent = pages[name].title;

  document.querySelectorAll('.page').forEach(page => {
    const active = page.dataset.page === name;
    page.classList.toggle('active', active);
    if (active) {
      pages[name].render(page);
      page.ready = enter(page);
    }
  });
}

document.querySelectorAll('.nav-item[data-page]').forEach(item => item.addEventListener('click', () => show(item.dataset.page)));
document.querySelector('.theme-switch').addEventListener('click', toggleTheme);

show('overview');
