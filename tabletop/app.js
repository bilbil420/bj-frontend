'use strict';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const main = $('main'),
  dialog = $('dialog'),
  page = document.body.dataset.page;
const params = new URLSearchParams(location.search);
const money = (n) => '₹' + n.toLocaleString('en-IN');
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
const enc = encodeURIComponent;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
function move(el, frames, duration = 380, options = {}) {
  if (!reduce.matches && el?.animate)
    return el.animate(frames, { duration, easing: 'cubic-bezier(.19,.84,.24,1)', ...options });
}
const prefix = 'bj-tabletop-';
function get(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function set(key, value) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value));
  } catch {
    notify('Storage unavailable. Changes last only on this page.');
  }
}
let cart = get('cart', []),
  wishes = get('wishlist', []),
  recent = get('recently-viewed', []),
  promo = get('promo', '');
const reviews = get('reviews', {}),
  addresses = get('addresses', []);
const newLine = (id, v = 0, pack = 0, kit = '') => ({ id, v, pack, kit, n: 1 });
const orders = get('orders', [
  {
    id: 'BJ-1556',
    date: '12 Dec 2026',
    items: [newLine(0), newLine(10)],
    status: 2,
    method: 'Card',
    discreet: true,
    shipping: 'Standard',
    city: 'Bengaluru',
    pin: '560001',
    cost: { subtotal: 919, kit: 0, discount: 0, prepaid: 0, shipping: 79, fee: 0, total: 998 },
  },
]);
if (!get('orders', null)) set('orders', orders);
const href = (p) => 'product.html?slug=' + p.slug;
const asset = (s) =>
  s.startsWith('+')
    ? 'assets/' + s.slice(1) + '.webp'
    : '../assets/' + (s.includes('/') ? '' : 'w4/') + s + '.webp';
function photo(p, v = 0, eager = false, override = '') {
  const variant = p.variants[v];
  return `<img src="${asset(override || variant.img)}" alt="${p.name} · ${variant.label}" style="--finish:${variant.filter || 'brightness(1)'}" draggable="false" ${eager ? '' : 'loading="lazy"'}>`;
}
const btn = (action, label, cls = '', val = '') =>
  `<button type="button" class="${cls}" data-act="${action}" data-value="${esc(val)}">${label}</button>`;
const link = (url, label, cls = '') => `<a class="${cls}" href="${esc(url)}">${label}</a>`;
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const heart = icon('<path d="M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z"/>');
const heartBtn = (id) =>
  `<button class="heart" aria-label="Save ${products[id].short} to wishlist" aria-pressed="${wishes.includes(id)}" data-act="wish" data-value="${id}">${heart}</button>`;
const safety = (on) => (on ? `<p class="safety">${merchant.safety}</p>` : '');
const lights = (items) => items.some((x) => products[x.id].isLighter);
const title = (a, b = '') => `<div class="title"><h1>${a}</h1>${b ? `<p>${b}</p>` : ''}</div>`;
const section = (heading, body, extra = '') =>
  `<section class="block"><div class="row head"><h2>${heading}</h2>${extra}</div>${body}</section>`;
const logo = link('index.html', '<img src="../assets/w4/sticker.webp" alt="babajee — The Smoke Shop">', 'logo');
const categoryLinks = categories.map((c) => link('shop.html?cat=' + c.slug, c.name)).join('');
const shopLinks =
  link('shop.html', 'Shop all') + link('shop.html?tag=new', 'New in') + link('brands.html', 'Brands');
const tools =
  link('kit.html', 'Build your kit') +
  link('account.html', 'My account') +
  link('account.html?tab=wishlist', 'Wishlist') +
  link('support.html', 'Help & tracking') +
  link('about.html', 'Our story');
const policies = [
  [
    'shipping',
    'Shipping & delivery',
    'We dispatch within two working days. Standard delivery costs ₹79 below ₹999. Express adds ₹99 to the standard rate. Lighters travel dry by surface courier only.',
  ],
  [
    'returns',
    'Returns & refunds',
    'Request a return within seven days of delivery for unused items in their original packaging. For damage or an incorrect item, include photos. We cover return freight for mistakes or damage and issue refunds to the original payment method within seven working days of inspection.',
  ],
  [
    'privacy',
    'Privacy',
    'This static demo stores your bag, orders, reviews and saved addresses in this browser. Clearing site data erases them. No payment credentials are collected. Contact and signup forms are simulations. Use fictional information.',
  ],
  [
    'terms',
    'Terms & 18+ notice',
    'Adults aged 18 and over only. Accessories for lawful use only. Prices in Indian rupees include taxes. Product descriptions, declarations, reviews and order documents are illustrative. No order will be shipped.',
  ],
  [
    'grievance',
    'Grievance officer',
    merchant.care +
      ' · ' +
      merchant.company +
      '. Include your order reference. Our service target is acknowledgement within 48 hours and resolution within one month. These contacts are placeholders in this demo.',
  ],
];
function shell() {
  $('header').innerHTML =
    logo +
    `<nav aria-label="Shop">${shopLinks}</nav><button id="find" data-act="search" aria-label="Search">${icon('<circle cx="10.5" cy="10.5" r="7.7"/><path d="m16 16 5.7 5.7"/>')}<span>Search</span></button><button class="bagBtn" data-act="bag">${icon('<path d="M4 7h16l1.5 13a1.6 1.6 0 0 1-1.6 1.7H4a1.6 1.6 0 0 1-1.5-1.7L4 7zM8 9V6a4 4 0 0 1 8 0v3"/>')}<span></span></button><button data-act="menu" aria-label="Open menu">${icon('<path d="M2 6h20M2 12h20M2 18h20"/>')}</button>`;
  $('footer').innerHTML =
    `<div class="foot"><div>${logo}<p>Plain boxes across India.<br>UPI · Card · COD</p></div><nav><h3>Shop</h3>${shopLinks}${categoryLinks}</nav><nav><h3>Babajee</h3>${tools}${link('cart.html', 'Your bag')}</nav><nav><h3>Good to know</h3>${policies.map(([id, h]) => link('support.html#' + id, h)).join('')}</nav></div><div class="row legal"><span>18+ only · Lifestyle accessories for lawful use · Demo store · Prices include taxes</span>${btn('top', 'Back to top ↑')}</div>`;
}
function notes(all = false, active = '') {
  return `<nav class="notes ${all ? 'allnotes' : ''}" aria-label="Table categories">${categories
    .slice(0, all ? 7 : 6)
    .map(
      (c, i) =>
        `<a href="shop.html?cat=${c.slug}" class="note" style="--color:${c.color};--angle:${[-0.7, 0.3, -0.4, -1.2, -1.8, 0.6, 1][i]}deg" ${active === c.slug ? 'aria-current="page"' : ''}><span>${c.label}</span></a>`,
    )
    .join('')}</nav>`;
}
function modal(content, type = '', name = 'Shop tools') {
  dialog.className = type;
  dialog.setAttribute('aria-label', name);
  dialog.innerHTML =
    (type === 'gate' ? '' : '<button class="cross" data-act="close" aria-label="Close">×</button>') + content;
  if (!dialog.open) dialog.showModal();
  else $('button,a,input', dialog)?.focus();
  dialog.scrollTop = 0;
}
dialog.addEventListener('cancel', (e) => {
  if (dialog.classList.contains('gate')) e.preventDefault();
});
dialog.addEventListener('click', (e) => {
  if (e.target === dialog && !dialog.classList.contains('gate')) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  }
});
function searchText(p) {
  return [p.name, p.brand, p.short, categories[p.cat].name, p.material, p.desc].join(' ').toLowerCase();
}
function matches(p, q) {
  return q
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => searchText(p).includes(word));
}
function predictive() {
  modal(
    `<h2>Find it.</h2><form action="shop.html" class="row"><input type="search" name="q" placeholder="Product, material or brand" aria-label="Search products"><button class="pill">Search</button></form><div id="results"></div>`,
    'search',
    'Search products',
  );
  const input = $('input', dialog);
  input.oninput = () => {
    const list = products.filter((p) => matches(p, input.value));
    $('#results').innerHTML =
      list
        .slice(0, 6)
        .map((p) => link(href(p), photo(p) + `<span>${p.name}</span><b>${money(p.price)}</b>`, 'result'))
        .join('') +
      (list.length
        ? link('shop.html?q=' + enc(input.value), `See all ${list.length} results →`, 'under')
        : '<p>No matches. Try a brand or “tray”.</p>');
  };
  input.oninput();
  input.focus();
}
let toastTimer;
function notify(msg, bag = false) {
  clearTimeout(toastTimer);
  const toast = $('#toast');
  toast.hidden = false;
  toast.innerHTML = esc(msg) + (bag ? btn('bag', 'View bag') : '');
  toastTimer = setTimeout(() => (toast.hidden = true), 2900);
}
// A kit keeps its own identity. Only one unit per distinct slot earns the tier.
const tier = (n) => (n >= 5 ? 20 : n === 4 ? 15 : n === 3 ? 10 : 0);
const linePrice = (x) => products[x.id].packs[x.pack].price * x.n;
const promos = { BABAJEE10: 10, FIRST5: 5, KIT15: 15 };
function totals(items, code = '', delivery = '', method = '') {
  const subtotal = items.reduce((a, x) => a + linePrice(x), 0),
    groups = new Map();
  for (const item of items)
    if (item.kit) {
      if (!groups.has(item.kit)) groups.set(item.kit, []);
      groups.get(item.kit).push(item);
    }
  let kit = 0;
  for (const group of groups.values())
    kit += Math.round((group.reduce((a, x) => a + linePrice(x) / x.n, 0) * tier(group.length)) / 100);
  const discount = Math.round(((subtotal - kit) * (promos[code] || 0)) / 100);
  const net = subtotal - kit - discount;
  const prepaid = method === 'UPI' ? Math.round(net * 0.05) : 0,
    fee = method === 'COD' ? 49 : 0;
  const shipping = delivery && net ? (net >= 999 ? 0 : 79) + (delivery === 'Express' ? 99 : 0) : 0;
  return { subtotal, kit, discount, net, prepaid, fee, shipping, total: net - prepaid + fee + shipping };
}
function reward(net) {
  const perks = [
    [499, 'Stickers'],
    [999, 'Free shipping'],
    [1499, 'Paper booklet'],
  ];
  const next = perks.find((p) => net < p[0]);
  return `<div class="rewards"><div class="meter"><i style="width:${Math.min(100, (net / 1499) * 100)}%"></i></div><div>${perks.map(([n, name]) => `<span>${net >= n ? '✓ ' : ''}${money(n)}<br>${name}</span>`).join('')}</div><p>${next ? money(next[0] - net) + ' to unlock ' + next[1].toLowerCase() : 'All three rewards unlocked!'}</p></div>`;
}
function itemsHTML(items, mode = '') {
  return items
    .map((x, i) => {
      const p = products[x.id],
        compact = mode === 'desk',
        edit = ['desk', 'cart', 'drawer'].includes(mode);
      const label = compact ? p.short : p.name;
      return `<div class="line" data-line="${i}"><span>${edit ? link(href(p), label) : esc(label)}${!edit ? ' × ' + x.n : ''}</span><b>${money(linePrice(x))}</b>${!compact || x.pack || x.v ? `<small>${p.variants[x.v].label}${p.packs.length > 1 ? ' · ' + p.packs[x.pack].label : ''}${x.kit ? ' · Kit' : ''}</small>` : ''}${edit ? `<div class="lineTools">${[-1, 1, 0].map((d, j) => `${j === 1 ? x.n : ''}<button data-act="step" data-value="${i}" data-step="${d}" aria-label="${['Decrease', 'Increase', 'Remove'][j]} ${p.short}">${['−', '+', '×'][j]}</button>`).join('')}${!compact ? btn('saveLine', 'Save to wishlist', 'save', i) : ''}</div>` : ''}</div>`;
    })
    .join('');
}
const tape = '<div class="tape"></div>';
const barcode = '<div class="barcode" aria-hidden="true"></div>';
function receipt(head, body, cls = '') {
  return `<div class="receipt ${cls}"><div class="paper"><div class="printHead"><h2>${head}</h2></div>${body}${barcode}</div>${tape}</div>`;
}
const pair = (a, b) => `<div class="pair"><span>${a}</span><b>${b}</b></div>`;
function amounts(cost, code = '', shipping = false, label = 'Total') {
  const c = cost;
  return `<div class="bill">${c.discount || c.kit || shipping ? pair('Items', money(c.subtotal)) : ''}${c.kit ? pair('Kit savings', '−' + money(c.kit)) : ''}${c.discount ? pair(esc(code), '−' + money(c.discount)) : ''}${shipping ? pair('Shipping', money(c.shipping)) : ''}${c.prepaid ? pair('UPI · 5%', '−' + money(c.prepaid)) : ''}${c.fee ? pair('COD fee', money(c.fee)) : ''}</div><div class="total">${label} <span class="amount" aria-live="polite">${money(c.total)}</span></div>`;
}
function bagReceipt(mode) {
  const cost = totals(cart, promo),
    compact = mode === 'desk';
  const empty = `<p>Your tray is looking empty.</p>${compact ? '<small>Tap a price tag to add an item.</small>' : `<div class="links">${link('shop.html?tag=bestseller', 'Best sellers')}${link('kit.html', 'Build a kit')}${link('shop.html?max=299', 'Under ₹299')}</div>`}`;
  const action = cart.length
    ? link('checkout.html', mode === 'cart' ? 'Proceed to checkout →' : 'Checkout →', 'pill pay')
    : link('shop.html', 'Shop all ↗', 'pill pay');
  return receipt(
    'YOUR BAG',
    `<div class="lines">${itemsHTML(cart, mode) || empty}</div>${amounts(cost, promo)}${compact ? '' : reward(cost.net) + safety(lights(cart)) + '<p class="micro">Plain kraft box · Neutral waybill · UPI + COD<br>Shipping calculated at checkout</p>'}${action}${mode === 'cart' ? '' : link('cart.html', 'View full bag', 'fullbag')}`,
    compact ? 'compact' : 'large',
  );
}
function roll(el, from, to) {
  if (!el || reduce.matches || from === to) return;
  const start = performance.now();
  function frame(t) {
    const part = Math.min(1, (t - start) / 440);
    el.textContent = money(Math.round(from + (to - from) * (1 - (1 - part) ** 3)));
    if (part < 1 && el.isConnected) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function refreshBag(changed = -1) {
  $('.bagBtn span').textContent = `Bag (${cart.reduce((a, x) => a + x.n, 0)})`;
  $$('[data-receipt]').forEach((el) => {
    const old = Number($('.amount', el)?.textContent.replace(/\D/g, '')) || 0;
    el.innerHTML = bagReceipt(el.dataset.receipt);
    if (changed !== -1) {
      move(
        $('.paper', el),
        [
          { transform: 'translateY(-4px)' },
          { transform: 'translateY(5px)' },
          { transform: 'translateY(-2px)' },
          {},
        ],
        320,
        { easing: 'steps(8)' },
      );
      move(
        $(`[data-line="${changed}"]`, el),
        [{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-38%)' }, { clipPath: 'inset(0)' }],
        410,
        { easing: 'steps(10)' },
      );
      roll($('.amount', el), old, totals(cart, promo).total);
    }
  });
  if (page === 'cart') promoUI();
  if (page === 'checkout' && !confirmed) checkout();
}
function persist(i) {
  if (!cart.length) promo = '';
  set('cart', cart);
  set('promo', promo);
  refreshBag(i);
}
function add(id, v = 0, pack = 0, open = false) {
  const found = cart.find((x) => x.id === id && x.v === v && x.pack === pack && !x.kit);
  if (found) found.n++;
  else cart.unshift(newLine(id, v, pack));
  persist(found ? cart.indexOf(found) : 0);
  if (open) openBag();
  else if (dialog.open && dialog.classList.contains('drawer'))
    dialog.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' });
  else notify(products[id].short + ' added · ' + money(totals(cart, promo).total), true);
}
function openBag() {
  $('#toast').hidden = true;
  modal(`<div data-receipt="drawer">${bagReceipt('drawer')}</div>${topups()}`, 'drawer', 'Your bag');
  move(
    $('.paper', dialog),
    [
      { transform: 'translateY(-10%)', clipPath: 'inset(0 0 60%)' },
      { clipPath: 'inset(0)', transform: 'translateY(1%)' },
      {},
    ],
    450,
    { easing: 'steps(16)' },
  );
}
function topups() {
  return `<div class="topups"><h3>Under ₹199</h3><div>${products
    .filter((p) => p.price < 199)
    .map((p) => btn('add', photo(p) + `<b>${p.short}</b><span>${money(p.price)} ＋</span>`, '', p.id))
    .join('')}</div></div>`;
}

// Product spreads and paper ephemera
function card(p, hero = false, wishlist = false) {
  return `<article class="object ${hero ? '' : 'sku'}" data-sku="${p.id}">
 ${link(href(p), photo(p, 0, hero), 'product')}
 ${hero ? '' : heartBtn(p.id) + link(href(p), p.name, 'skuName')}
 <button class="tag" data-act="${wishlist ? 'moveWish' : 'add'}" data-value="${p.id}" aria-label="Add ${p.name} for ${money(p.price)}"><span>${hero ? p.short : wishlist ? 'Move to bag' : 'Add +'}<strong>${money(p.price)}</strong></span></button>
 ${hero ? '' : btn('quick', 'Quick view', 'under quick', p.id)}</article>`;
}
const grid = (list) => `<div class="grid">${list.map((p) => card(p)).join('')}</div>`;
const stamp = (t) => `<span class="stampMark">${t}</span>`;
const brandSticker = (b, i) => link('shop.html?brand=' + enc(b.name), b.name, 'brand b' + i);
function cards(list) {
  return `<div class="cards">${list.map((r) => `<article class="indexcard"><b aria-label="${r.stars} stars">${'★'.repeat(r.stars)}</b><p>“${esc(r.text)}”</p><small>${esc(r.name)} · ${r.verified ? 'Verified buyer · Demo' : 'Community review'}</small></article>`).join('')}</div>`;
}
function anatomy() {
  return `<div class="anatomy"><div class="parcel"><img src="assets/box.webp" alt="Plain taped kraft parcel with a neutral shipping label" loading="lazy"></div><div class="slip"><h2>Discreet by design.</h2><ol>${[
    ['Plain kraft box', 'No store branding on the outside.'],
    ['Neutral waybill', 'The sender reads BBJ Lifestyle.'],
    ['Clean UPI entry', 'The same name appears on your statement.'],
    ['Safe dry lighters', merchant.safety],
  ]
    .map(([h, t]) => `<li><h3>${h}</h3>${t}</li>`)
    .join(
      '',
    )}</ol>${page === 'about' ? link('support.html#shipping', 'See delivery policy →', 'under') : link('about.html', 'Our packaging promise →', 'under')}</div></div>`;
}
function assortment(ids) {
  return `<div class="assortment">${ids.map((id) => photo(products[id])).join('')}</div>`;
}
function home() {
  const marquee = 'Free stickers at ₹499　✳　Free shipping at ₹999　✳　Free paper booklet at ₹1,499　✳　';
  main.innerHTML =
    notes() +
    `<div class="scene"><section class="desk"><div class="heading"><h1>On the table.</h1>${link('shop.html', 'Shop all <i>↗</i>', 'pill')}</div><div class="spread default">${[0, 6, 8, 12].map((id) => card(products[id], true)).join('')}</div></section><aside aria-label="Live bag" data-receipt="desk"></aside></div>
 <div class="marquee"><div>${marquee.repeat(3)}</div><div aria-hidden="true">${marquee.repeat(3)}</div></div>
 <div class="wrap">
 ${section('Best sellers.', grid([4, 2, 10, 18].map((i) => products[i])), link('shop.html?tag=bestseller', 'Shop best sellers ↗', 'under'))}
 ${section('Pick a mood.', `<div class="vibes">${presets.map((p) => link('shop.html?vibe=' + p.slug, assortment(p.ids) + `<h3>${p.name} ↗</h3><p>${p.copy}</p>`, 'slip')).join('')}</div>`)}
 ${section('New arrivals.', grid([1, 16, 11, 19].map((i) => products[i])), link('shop.html?tag=new', 'All new arrivals ↗', 'under'))}
 <section class="kitpromo block"><div><h2>Make it a set.</h2><p>Pick three, four or five pieces and save 10%, 15% or 20%.</p>${link('kit.html', 'Build your kit ↗', 'pill red')}</div>${assortment([2, 4, 14, 8])}</section>
 ${section('Brand stickers.', `<div class="stickers">${brands.map(brandSticker).join('')}</div>`, link('brands.html', 'Meet the brands ↗', 'under'))}
 <section class="block">${anatomy()}</section>
 ${section('Notes from you.', cards([0, 6, 18].map((i) => products[i].reviews[0])))}
 <form id="newsletter" class="slip letter"><div><h2>Desk mail.</h2><p>New colours and fresh drops in your inbox. Demo signup.</p></div><input name="email" required type="email" placeholder="Email address" aria-label="Email address"><button class="pill red">Sign up</button></form></div>`;
  if (params.get('gate') === '1' && get('age-gate', 0) < Date.now())
    modal(
      `<img class="logo" src="../assets/w4/sticker.webp" alt="babajee"><h2>Are you 18 or older?</h2><p>This shop is for adults only.</p>${btn('adult', 'Yes, I’m 18+', 'pill red')}${btn('minor', 'No, leave shop', 'under')}`,
      'gate',
      'Age check',
    );
}
function directory() {
  main.innerHTML = `<div class="wrap">${title('The brands.', 'Seven names, one tabletop. Peel a sticker to shop the collection.')}<div class="directory">${brands
    .map((b, i) => {
      const items = products.filter((p) => p.brand === b.name);
      return `<article class="slip"><div class="row">${brandSticker(b, i)}${stamp('Authentic')}</div><h3>${b.origin}</h3><p>${b.story}</p><div class="lineup">${items
        .slice(0, 3)
        .map((p) => link(href(p), photo(p) + p.short))
        .join('')}</div>${link('shop.html?brand=' + enc(b.name), 'Shop ' + b.name + ' ↗', 'pill')}</article>`;
    })
    .join('')}</div></div>`;
}
const option = (v, t, current) =>
  `<option value="${esc(v)}" ${String(v) === String(current) ? 'selected' : ''}>${esc(t)}</option>`;
let view = get('view', 'grid');
function shop() {
  const formFields = [
    ['cat', 'Category', categories.map((c) => [c.slug, c.name])],
    ['brand', 'Brand', brands.map((b) => [b.name, b.name])],
    ['material', 'Material', [...new Set(products.map((p) => p.material))].map((m) => [m, m])],
    [
      'tag',
      'Tags',
      [
        ['new', 'New in'],
        ['bestseller', 'Best sellers'],
      ],
    ],
  ];
  for (const [key, , vals] of formFields) {
    const current = params.get(key);
    if (!current) continue;
    const normalized = current.toLowerCase().replaceAll('-', ' ');
    const match = vals.find(([v, n]) => [v, n].some((s) => s.toLowerCase() === normalized));
    if (match) params.set(key, match[0]);
  }
  main.innerHTML =
    notes(true, params.get('cat')) +
    `<div class="wrap"><div class="row toolbar"><h1 id="collection"></h1><div class="row">${btn('filters', 'Filters', 'pill mobile')}<select id="sort" aria-label="Sort products">${[
      ['featured', 'Featured'],
      ['price-asc', 'Price ↑'],
      ['price-desc', 'Price ↓'],
      ['new', 'Newest'],
      ['name', 'Name A–Z'],
    ]
      .map(([k, n]) => option(k, n, params.get('sort')))
      .join(
        '',
      )}</select>${btn('view', 'Spread', 'pill')}</div></div><div class="shopLayout"><aside id="filterSlot"><form id="facets" class="slip"><h3>Filters</h3>${formFields.map(([key, label, vals]) => `<label>${label}<select name="${key}">${option('', 'All', params.get(key))}${vals.map(([v, t]) => option(v, t, params.get(key))).join('')}</select></label>`).join('')}<fieldset><legend>Price (₹)</legend><div class="row">${['min', 'max'].map((k) => `<input aria-label="${k} price" type="number" name="${k}" placeholder="${k}" min="0" value="${esc(params.get(k))}">`).join('')}</div></fieldset>${btn('clear', 'Clear filters', 'under')}<button class="pill red mobile">Show results</button></form></aside><section><div id="chips" class="links"></div><p id="count" role="status"></p><div id="catalogue"></div></section></div></div>`;
  const form = $('#facets');
  function filter(e) {
    const el = e.target;
    if (el.name) {
      if (el.value) params.set(el.name, el.value);
      else params.delete(el.name);
      collection();
    }
  }
  form.oninput = filter;
  $('#sort').onchange = (e) => {
    params.set('sort', e.target.value);
    collection();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    dialog.close();
  };
  dialog.addEventListener('close', () => {
    if (!$('#filterSlot').contains(form)) $('#filterSlot').append(form);
  });
  collection();
}
function collection() {
  const value = (k) => params.get(k) || '',
    q = value('q'),
    cat = value('cat'),
    brand = value('brand'),
    tag = value('tag'),
    sort = value('sort');
  const vibe = presets.find((p) => [p.slug, p.name.toLowerCase()].includes(value('vibe').toLowerCase()));
  const catName = categories.find((c) => c.slug === cat)?.name;
  const result = products.filter(
    (p) =>
      (!cat || categories[p.cat].slug === cat) &&
      (!brand || p.brand === brand) &&
      (!tag || p.tag === tag) &&
      (!value('material') || p.material === value('material')) &&
      p.price >= Number(value('min')) &&
      p.price <= Number(value('max') || Infinity) &&
      (!vibe || vibe.ids.includes(p.id)) &&
      matches(p, q),
  );
  const sorts = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    new: (a, b) => b.tag.localeCompare(a.tag),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  if (Object.hasOwn(sorts, sort)) result.sort(sorts[sort]);
  $('#collection').textContent = q
    ? '“' + q + '”'
    : vibe?.name ||
      catName ||
      brand ||
      (tag === 'new' ? 'New in' : tag === 'bestseller' ? 'Best sellers' : 'Shop all.');
  $$('.note').forEach((a) => {
    if (a.getAttribute('href') === 'shop.html?cat=' + cat) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('#chips').innerHTML = [...params]
    .filter(([k]) => ['cat', 'brand', 'material', 'tag', 'q', 'vibe', 'min', 'max'].includes(k))
    .map(([k, v]) =>
      btn(
        'chip',
        esc({ cat: catName, vibe: vibe?.name, min: 'From ₹' + v, max: 'To ₹' + v }[k] || v) + ' ×',
        'chip',
        k,
      ),
    )
    .join('');
  $('#count').textContent = result.length + ' product' + (result.length === 1 ? '' : 's');
  $('[data-act=view]').textContent = view === 'grid' ? 'Spread' : 'Grid';
  const old = new Map($$('#catalogue .sku').map((el) => [el.dataset.sku, el.getBoundingClientRect()]));
  const target = $('#catalogue');
  target.className = view;
  target.innerHTML =
    result.map((p) => card(p)).join('') ||
    `<div class="slip"><h3>No matches.</h3>${btn('clear', 'Show all products', 'under')}</div>`;
  $$('.sku', target).forEach((el) => {
    const from = old.get(el.dataset.sku),
      to = el.getBoundingClientRect();
    move(el, [
      from
        ? { transform: `translate(${from.left - to.left}px,${from.top - to.top}px)` }
        : { opacity: 0, transform: 'translateY(24px) rotate(3deg)' },
      {},
    ]);
  });
  history.replaceState(null, '', 'shop.html' + (params.size ? '?' + params : ''));
}
function clearFilter(k) {
  if (k) params.delete(k);
  else for (const key of [...params.keys()]) if (key !== 'sort') params.delete(key);
  for (const el of $('#facets').elements) if (el.name) el.value = params.get(el.name) || '';
  collection();
}
function quick(id) {
  const p = products[id];
  modal(
    `<div class="detailPhoto">${photo(p, 0, true)}</div><h2>${p.name}</h2><p>${p.desc}</p>${safety(p.isLighter)}${btn('quickAdd', 'Add to bag · ' + money(p.price), 'pill red', id)}${link(href(p), 'See details & options →', 'under')}`,
    'quickView',
    p.name,
  );
}
// Product detail
let product = products.find((p) => p.slug === params.get('slug')) || products[0],
  variant = 0,
  pack = 0,
  angle = 0;
const pinField = `<input name="pin" type="text" inputmode="numeric" maxlength="6" pattern="[1-9][0-9]{5}" placeholder="6-digit PIN" aria-label="Pincode" required>`;
function pinInfo(pin, dry) {
  if (!/^[1-9]\d{5}$/.test(pin)) return '';
  const [city, state] = pincodes[pin]?.split('|') || [];
  return (
    (city ? city + ', ' + state : 'Estimated across India') +
    ' · ' +
    (dry ? 'Surface, 5–9' : city ? '2–4' : '4–7') +
    ' working days'
  );
}
function productPage() {
  const p = product;
  document.title = p.name + ' — babajee';
  recent = [p.id, ...recent.filter((id) => id !== p.id)].slice(0, 9);
  set('recently-viewed', recent);
  main.innerHTML = `<div class="wrap"><div class="crumb">${link('shop.html', 'Shop')} / ${link('shop.html?cat=' + categories[p.cat].slug, categories[p.cat].name)} / ${p.short}</div>
 <div class="detail"><div><div id="stage"></div><div class="row angles">${['Overhead', 'Detail'].map((t, i) => btn('angle', t, 'pill', i)).join('')}${btn('zoom', 'Zoom ＋', 'under')}</div></div>
 <section><div class="row">${link('shop.html?brand=' + enc(p.brand), p.brand + ' ↗', 'under')}${heartBtn(p.id)}</div><h1>${p.name}</h1><p>${p.desc}</p><div id="options"></div>${safety(p.isLighter)}
 <div class="purchase">${btn('buy', 'Add to bag', 'pill red')}${btn('now', 'Buy now', 'pill')}</div>
 <p class="trust">✓ Discreet plain box · Neutral waybill · UPI + COD</p>
 <form id="eta" class="slip"><label for="deliveryPin">Check delivery</label><div class="row">${pinField.replace('<input', '<input id="deliveryPin"')}<button class="pill">Check</button></div><output aria-live="polite"></output></form><div id="label" class="specs"></div>
 </section></div><div class="mobileBuy"><b></b>${btn('buy', 'Add to bag', 'pill red')}</div>
 <section class="block"><div class="row head"><h2>Reviews.</h2>${btn('review', 'Write a review', 'under')}</div><div id="reviews"></div></section>
 ${section(
   'Also on the table.',
   grid(
     [0, 6, 10, 8, 18]
       .filter((id) => products[id].cat !== p.cat)
       .slice(0, 4)
       .map((id) => products[id]),
   ),
 )}
 ${recent.length > 1 ? section('Recently viewed.', grid(recent.slice(1, 5).map((id) => products[id]))) : ''}</div>`;
  renderProduct();
  renderReviews();
  const eta = $('#eta');
  eta.oninput = () => {
    $('output', eta).textContent = pinInfo(eta.elements.pin.value, p.isLighter);
  };
  eta.onsubmit = (e) => {
    e.preventDefault();
    eta.oninput();
  };
}
function renderReviews() {
  $('#reviews').innerHTML = cards([...(reviews[product.id] || []), ...product.reviews]);
}
function galleryPhoto() {
  if (angle && !variant)
    return `<img src="assets/detail-${product.id}.webp" alt="${product.name} detail" class="macro">`;
  return photo(product, variant, true);
}
function renderProduct() {
  const p = product,
    l = p.legal,
    price = p.packs[pack].price;
  $('#stage').innerHTML = btn('zoom', galleryPhoto(), 'stagePhoto ' + (angle && variant ? 'closeup' : ''));
  $$('[data-act=angle]').forEach((el, i) => el.setAttribute('aria-pressed', angle === i));
  $('.mobileBuy b').textContent = money(price);
  $('#options').innerHTML =
    `<div class="tag">MRP <strong>${money(price)}</strong></div><small>Inclusive of all taxes</small>
 <p>Finish · <b>${p.variants[variant].label}</b></p><div class="row swatches">${p.variants.map((v, i) => `<button data-act="variant" data-value="${i}" aria-label="${v.label}" title="${v.label}" aria-pressed="${i === variant}" style="background:${v.color}"></button>`).join('')}</div>
 ${p.packs.length > 1 ? `<div class="row packs">${p.packs.map((v, i) => `<button class="pill" data-act="pack" data-value="${i}" aria-pressed="${i === pack}">${v.label}</button>`).join('')}</div>` : ''}`;
  $('#label').innerHTML = `<h3>Specs · India Legal Metrology</h3>${[
    ['MRP incl. all taxes', money(price)],
    ['Common name', l.generic],
    ['Material', p.material],
    ['Net quantity', pack ? p.packs[pack].qty + ' booklets' : l.quantity],
    ['Dimensions', l.dimensions],
    ['Country of origin', l.origin],
    [l.origin === 'India' ? 'Manufacturer & packer' : 'Importer & packer', l.supplier],
    ['Consumer care & grievance officer', l.care],
  ]
    .map(([k, v]) => pair(k, v))
    .join('')}<small>Demo declarations · Illustrative product photographs</small>`;
}
function writeReview() {
  modal(
    `<h2>Write a review</h2><form class="stack" id="reviewForm"><label>Your name<input name="person" maxlength="50" required></label><label>Rating<select name="stars">${[5, 4, 3, 2, 1].map((n) => option(n, n + ' stars', 5)).join('')}</select></label><label>Your review<textarea required name="text" maxlength="500"></textarea></label><small>Demo review saved on this device.</small><button class="pill red">Post review</button></form>`,
    '',
    'Write a review',
  );
  $('#reviewForm').onsubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    (reviews[product.id] ??= []).unshift({ name: data.person, text: data.text, stars: +data.stars });
    set('reviews', reviews);
    renderReviews();
    dialog.close();
  };
}

// Kit studio
const slots = [
  ['Tray', 0],
  ['Grinder', 1],
  ['Papers or tips', 3, 4],
  ['Lighter or ashtray', 2, 6],
  ['Storage', 5],
];
let selected = [],
  currentSlot = 0;
function kitPage() {
  main.innerHTML = `<div class="wrap">${title('Build your kit.', 'Pick one per slot. Save 10% on three, 15% on four or 20% on five.')}<div class="links presets">${presets.map((p, i) => btn('preset', p.name, 'chip', i)).join('')}${btn('resetKit', 'Clear tray', 'under')}</div>
 <div class="split"><section><div class="kitTray"></div><div id="choices"></div></section><aside id="preview"></aside></div></div>`;
  showKit();
}
function showKit() {
  const items = selected.filter((id) => id != null).map((id) => newLine(id, 0, 0, 'preview')),
    cost = totals(items);
  $('.kitTray').innerHTML = slots
    .map(
      ([name], i) =>
        `<div class="slot">${btn('slot', selected[i] != null ? photo(products[selected[i]], 0, true) + '<span>' + products[selected[i]].short + '</span>' : '<b>＋</b>' + name, currentSlot === i ? 'active' : '', i)}${selected[i] != null ? btn('removeSlot', '×', 'remove', i) : ''}</div>`,
    )
    .join('');
  $('#choices').innerHTML = `<h3>${slots[currentSlot][0]}</h3><div class="choices">${products
    .filter((p) => slots[currentSlot].slice(1).includes(p.cat))
    .map((p) =>
      btn(
        'pick',
        photo(p) + `<span>${p.short}</span><b>${money(p.price)} ＋</b>`,
        selected[currentSlot] === p.id ? 'chosen' : '',
        p.id,
      ),
    )
    .join('')}</div>`;
  const prev = $('#preview .amount')?.textContent.replace(/\D/g, '');
  $('#preview').innerHTML = receipt(
    'YOUR KIT',
    `<div class="lines">${itemsHTML(items) || 'Pick a piece to start.'}</div><p>${items.length} / 5 · ${tier(items.length)}% off</p>${amounts(cost)}${safety(lights(items))}<button class="pill pay" data-act="addKit" ${items.length < 3 ? 'disabled' : ''}>${items.length < 3 ? 'Pick ' + (3 - items.length) + ' more' : 'Add full kit to bag →'}</button>`,
    'large',
  );
  roll($('#preview .amount'), Number(prev) || 0, cost.total);
  move($('#preview .paper'), [{ transform: 'translateY(-7px)' }, { transform: 'translateY(4px)' }, {}], 320, {
    easing: 'steps(8)',
  });
}
function bagPage() {
  main.innerHTML = `<div class="wrap"><h1 class="sr">Your bag</h1><div class="split cartLayout"><div data-receipt="cart"></div><section><form class="slip" id="promotion"><h2>Promo slip.</h2><div class="row"><input name="code" aria-label="Promo code" placeholder="Enter code"><button class="pill">Apply</button></div><output role="status"></output><p class="micro">Try BABAJEE10 · 10% off<br>FIRST5 · 5% off<br>KIT15 · 15% off</p></form><div class="slip"><label for="note">Delivery note</label><textarea id="note" maxlength="250" placeholder="Leave with reception…">${esc(get('note', ''))}</textarea><p>Plain kraft box · BBJ Lifestyle waybill</p></div>${topups()}${link('shop.html', '← Keep shopping', 'under')}</section></div></div>`;
  $('#note').oninput = (e) => set('note', e.target.value);
  $('#promotion').onsubmit = (e) => {
    e.preventDefault();
    const code = e.target.elements.code.value.trim().toUpperCase();
    if (!cart.length || !Object.hasOwn(promos, code)) {
      $('#promotion output').textContent = cart.length ? 'Unknown code. Try one below.' : 'Add something first.';
      return;
    }
    promo = code;
    persist(-2);
  };
}
function promoUI() {
  $('#promotion input').value = promo;
  $('#promotion output').innerHTML = promo
    ? promo + ' applied · ' + promos[promo] + '% off ' + btn('removePromo', 'Remove', 'under')
    : '';
}
// Checkout runs locally, with no payment or messaging requests.
let step = 1,
  confirmed = false;
const checkoutData = { ...(addresses[0] || {}), method: 'UPI', shipping: 'Standard', discreet: true };
const fields = [
  ['person', 'Full name'],
  ['email', 'Email', 'email'],
  ['phone', 'Mobile number', 'tel'],
  ['street', 'Flat, building and street'],
  ['pin', 'Pincode'],
  ['city', 'City'],
  ['state', 'State / UT'],
];
function addressForm(data = {}) {
  return `<div class="address">${fields.map(([k, t, type]) => `<label>${t}${k === 'pin' ? pinField.replace('<input', `<input value="${esc(data[k])}"`) : `<input name="${k}" value="${esc(data[k])}" type="${type || 'text'}" ${k === 'phone' ? 'pattern="[6-9][0-9]{9}" placeholder="10 digits"' : ''} maxlength="${k === 'phone' ? 10 : 100}" required>`}</label>`).join('')}</div><output id="pinMessage" aria-live="polite"></output>`;
}
function addressListeners(form, data) {
  const pin = form.elements.pin;
  pin.oninput = () => {
    const known = pincodes[pin.value]?.split('|');
    if (known) {
      [form.elements.city.value, form.elements.state.value] = known;
      [data.city, data.state] = known;
    } else if (form.dataset.autofill) {
      form.elements.city.value = form.elements.state.value = data.city = data.state = '';
    }
    form.dataset.autofill = known ? 'yes' : '';
    $('#pinMessage', form).textContent = pinInfo(pin.value, lights(cart));
  };
  if (pin.value) pin.oninput();
}
function radio(k, v, label) {
  return `<label class="radio"><input type="radio" name="${k}" value="${v}" ${checkoutData[k] === v ? 'checked' : ''}>${label}</label>`;
}
function checkout() {
  const c = checkoutData,
    dry = lights(cart);
  if (!cart.length) {
    main.innerHTML = `<div class="wrap">${title('Your bag is empty.')}${link('shop.html', 'Shop all ↗', 'pill red')}</div>`;
    return;
  }
  if (dry) c.shipping = 'Surface';
  else if (c.shipping === 'Surface') c.shipping = 'Standard';
  const parts = ['Contact & address', 'Shipping', 'Payment'];
  const contact = () =>
    `<p>Use sample details only. Saved in this browser.</p>${addresses.length ? `<select id="saved" aria-label="Saved addresses"><option value="">Use a saved address</option>${addresses.map((a, i) => option(i, a.street + ', ' + a.city, '')).join('')}</select>` : ''}${addressForm(c)}<label class="radio"><input type="checkbox" name="discreet" ${c.discreet ? 'checked' : ''}>Discreet delivery · plain box</label>`;
  const shipping = () =>
    `<p>${esc(c.street)}, ${esc(c.city)} · ${esc(c.pin)}</p><p>${c.discreet ? 'Plain kraft box · Neutral waybill' : 'Standard packaging'}</p>${dry ? radio('shipping', 'Surface', 'Surface only · 5–9 working days') : radio('shipping', 'Standard', 'Standard · ' + (pincodes[c.pin] ? '2–4' : '4–7') + ' working days') + radio('shipping', 'Express', 'Express · 1–2 working days · +₹99')}<p>Standard or surface delivery is free from ₹999, otherwise ₹79.</p>${get('note', '') ? '<p>Delivery note · ' + esc(get('note', '')) + '</p>' : ''}`;
  const payment = () =>
    `<p>${esc(c.city)} · ${c.shipping} delivery</p>${radio('method', 'UPI', 'UPI · 5% instant discount') + radio('method', 'Card', 'Credit / debit card') + radio('method', 'COD', 'Cash on delivery · ₹49 fee')}<p id="paymentNote"></p>`;
  main.innerHTML = `<div class="wrap"><div class="title"><span class="stampMark">Static demo · No charge</span><h1>Checkout.</h1></div><div class="split"><form id="checkout" class="slip stack"><div class="steps">${parts.map((s, i) => `<span class="${step === i + 1 ? 'active' : ''}">${i + 1}. ${s}</span>`).join('')}</div><h3>${parts[step - 1]}</h3>${[contact, shipping, payment][step - 1]()}${safety(dry)}<div class="row">${step > 1 ? btn('back', '← Back', 'under') : link('cart.html', '← Bag', 'under')}<button class="pill red">${step === 3 ? 'Place demo order' : 'Continue →'}</button></div></form><aside id="summary"></aside></div></div>`;
  const form = $('#checkout');
  if (step === 1) {
    addressListeners(form, c);
    if ($('#saved'))
      $('#saved').onchange = (e) => {
        if (e.target.value !== '') {
          Object.assign(c, addresses[e.target.value]);
          checkout();
        }
      };
  }
  form.oninput = (e) => {
    const el = e.target;
    if (!el.name) return;
    c[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    if (step > 1) summary();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (step === 1) {
      Object.assign(c, Object.fromEntries(new FormData(form)));
      c.discreet = form.elements.discreet.checked;
    }
    if (step === 3) {
      placeOrder();
      return;
    }
    step++;
    checkout();
    $('#checkout').scrollIntoView({ block: 'start' });
  };
  summary();
}
function summary() {
  const c = checkoutData,
    cost = totals(cart, promo, c.shipping, step === 3 ? c.method : '');
  $('#summary').innerHTML = receipt(
    'ORDER SUMMARY',
    `<div class="lines">${itemsHTML(cart)}</div>${amounts(cost, promo, true)}${reward(cost.net)}`,
    'large',
  );
  if ($('#paymentNote'))
    $('#paymentNote').textContent =
      c.method === 'COD'
        ? 'WhatsApp confirmation required before dispatch. No message will be sent in this demo.'
        : c.method === 'UPI'
          ? '5% off merchandise. Your statement reads BBJ Lifestyle.'
          : 'Demo only. No card details needed.';
}
function ticket(order, invoice = false) {
  const { cost, method, id, items } = order;
  const perks = cost.net >= 1499 ? 'Stickers + paper booklet' : cost.net >= 499 ? 'Sticker pack' : '';
  return receipt(
    invoice ? 'GST INVOICE' : 'BABAJEE',
    `<p>${id} · ${esc(order.date)}</p><small>Demo only · No charge</small>
 ${invoice ? `<p class="micro">${merchant.company}<br>GSTIN · DEMO ONLY<br>Bill to · ${esc(order.city)} ${esc(order.pin)}</p>` : ''}
 <div class="lines">${itemsHTML(items)}</div>${perks ? pair(perks, 'FREE') : ''}${amounts(cost, order.promo, true)}
 ${invoice ? pair('GST included · illustrative 18%', money(Math.round((cost.total * 18) / 118))) : ''}
 <p>${method} · ${order.shipping}</p>${safety(lights(items))}
 <div class="stamp"><b>${method === 'COD' ? 'COD DUE' : 'PAID'}</b> — ${order.discreet ? 'DISCREET BOX' : 'STANDARD BOX'}</div>`,
    'large ' + (invoice ? 'invoice' : 'tearing'),
  );
}
function saveAddress(a) {
  const data = Object.fromEntries(fields.map(([k]) => [k, a[k]]));
  const i = addresses.findIndex((b) => b.pin === data.pin && b.street === data.street);
  if (i >= 0) addresses.splice(i, 1);
  addresses.unshift(data);
  set('addresses', addresses);
}
function placeOrder() {
  if (confirmed || !cart.length) return;
  confirmed = true;
  const c = checkoutData;
  let id;
  do {
    id = 'BJ-' + Math.floor(1000 + Math.random() * 9000);
  } while (orders.some((o) => o.id === id));
  const order = {
    id,
    items: cart,
    method: c.method,
    shipping: c.shipping,
    city: c.city,
    pin: c.pin,
    discreet: c.discreet,
    note: get('note', ''),
    cost: totals(cart, promo, c.shipping, c.method),
    promo,
    status: 0,
    date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
  };
  orders.unshift(order);
  set('orders', orders);
  saveAddress(c);
  cart = [];
  set('note', '');
  persist(-1);
  main.innerHTML = `<div class="wrap split thanks"><div>${title('Order printed.', `<b>${id}</b> · Demo order saved to this browser. No payment taken.`)}${link('account.html?tab=orders&order=' + id, 'Track order →', 'pill red')}${btn('invoice', 'Print invoice', 'under', id)}</div>${ticket(order)}</div>`;
  window.scrollTo(0, 0);
}

// Account, tracking and support
function tracker(o) {
  return `<article class="slip tracking"><div class="row"><h3>${o.id}</h3><b>${money(o.cost.total)}</b></div><p>${esc(o.date)} · ${esc(o.city)} · ${o.shipping}</p><p>${o.items.map((x) => products[x.id].short + ' × ' + x.n).join(' · ')}</p><div class="tracker">${['Placed', 'Packed', 'On the way', 'Delivered'].map((n, i) => `<span class="${i <= o.status ? 'done' : ''}">${n}</span>`).join('')}</div>${btn('invoice', 'View GST invoice ↗', 'under', o.id)}</article>`;
}
function account() {
  const tab = params.get('tab') || 'orders';
  const saved = () =>
    `<div class="cards">${addresses.map((a, i) => `<article class="indexcard"><h3>${esc(a.person)}</h3><p>${esc(a.street)}, ${esc(a.city)}<br>${esc(a.state)} · ${esc(a.pin)}</p>${btn('deleteAddress', 'Remove', 'under', i)}</article>`).join('')}</div>${btn('address', 'Add address +', 'pill red')}`;
  const wishlist = () =>
    wishes.length
      ? `<div class="grid">${wishes.map((id) => card(products[id], false, true)).join('')}</div>`
      : `<div class="slip"><h3>Nothing saved yet.</h3><p>Tap the heart on a product to keep it here.</p>${link('shop.html', 'Explore the shop ↗', 'under')}</div>`;
  const historyList = () =>
    `<div class="directory">${[...orders]
      .sort((a, b) => Number(b.id === params.get('order')) - Number(a.id === params.get('order')))
      .map(tracker)
      .join('')}</div>`;
  main.innerHTML = `<div class="wrap">${title('Your desk.', 'Orders, favourites and saved addresses on this device.')}<nav class="links tabs">${[
    ['orders', 'My orders'],
    ['wishlist', 'Wishlist (' + wishes.length + ')'],
    ['addresses', 'Saved addresses'],
  ]
    .map(([k, t]) => link('account.html?tab=' + k, t, 'chip ' + (tab === k ? 'active' : '')))
    .join('')}</nav>${tab === 'wishlist' ? wishlist() : tab === 'addresses' ? saved() : historyList()}</div>`;
}
function addressModal() {
  modal(
    `<h2>Saved address</h2><form class="stack" id="addressForm">${addressForm()}<p>Use sample details in this demo.</p><button class="pill red">Save address</button></form>`,
    '',
    'Save address',
  );
  const form = $('#addressForm');
  addressListeners(form, {});
  form.onsubmit = (e) => {
    e.preventDefault();
    saveAddress(Object.fromEntries(new FormData(form)));
    dialog.close();
    account();
  };
}
function about() {
  main.innerHTML = `<div class="wrap"><div class="about"><div>${title('It starts at the table.', 'A steel tray that stays put. A lid that closes cleanly. A little colour between the keys and the coffee cup.')}<p>At Babajee we pick small, useful objects for everyday life in India. Our studio designs sit beside the paper makers and accessory brands we keep coming back to.</p></div>${assortment([0, 8, 6])}</div>${anatomy()}<section class="block cards"><article class="indexcard"><h3>Genuine pieces.</h3><p>We check supplier invoices, packaging and batch markings before a piece joins the table.</p>${link('brands.html', 'Browse brands ↗', 'under')}</article><article class="indexcard"><h3>Room for feedback.</h3><p>Your reviews shape our next colours, sizes and collaborations. Send us a note about what works on your desk.</p>${link('support.html#contact', 'Get in touch ↗', 'under')}</article></section></div>`;
}
function support() {
  main.innerHTML = `<div class="wrap">${title('How can we help?')}<div class="split"><section><input id="faq" type="search" placeholder="Search FAQs" aria-label="Search FAQs"><div id="answers"></div></section>
 <div><form id="lookup" class="slip"><h3>Track your order</h3><div class="row"><input name="order" aria-label="Order ID" required placeholder="BJ-1556"><button class="pill">Find</button></div><div id="found" aria-live="polite"></div></form>
 <form class="slip stack" id="contact"><h3>Leave a note.</h3><p>Demo contact slip · No message will be sent.</p><label>Email<input type="email" name="email" required></label><label>Message<textarea name="message" required></textarea></label><button class="pill red">Submit demo</button></form></div></div>
 ${section('Store policies.', `<div class="policies">${policies.map(([id, h, t]) => `<article id="${id}"><h3>${h}</h3><p>${t}</p></article>`).join('')}</div>`)}</div>`;
  const input = $('#faq');
  input.oninput = () => {
    $('#answers').innerHTML =
      faqs
        .filter((r) => r.join(' ').toLowerCase().includes(input.value.trim().toLowerCase()))
        .map(([q, a]) => `<details class="indexcard"><summary>${q}</summary><p>${a}</p></details>`)
        .join('') || '<p>No matches. Try “delivery”.</p>';
  };
  input.oninput();
  const lookup = $('#lookup');
  lookup.onsubmit = (e) => {
    e.preventDefault();
    const order = orders.find((o) => o.id === lookup.elements.order.value.trim().toUpperCase());
    $('#found').innerHTML = order ? tracker(order) : '<p>Order not found on this device. Try BJ-1556.</p>';
  };
  if (params.has('order')) {
    lookup.elements.order.value = params.get('order');
    lookup.requestSubmit();
  }
  const target = location.href.split('#')[1];
  if (target) document.getElementById(target)?.scrollIntoView();
}
function wish(id, on = !wishes.includes(id)) {
  wishes = wishes.filter((n) => n !== id);
  if (on) wishes.unshift(id);
  set('wishlist', wishes);
  $$('[data-act=wish]').forEach((el) => el.setAttribute('aria-pressed', wishes.includes(+el.dataset.value)));
  if (page === 'account') account();
}
function navigate(url) {
  if (dialog.open) dialog.close();
  if (reduce.matches) {
    location.assign(url);
    return;
  }
  $('.curtain').classList.add('exit');
  setTimeout(() => location.assign(url), 300);
}
const actions = {
  top: () => scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' }),
  close: () => dialog.close(),
  bag: openBag,
  search: predictive,
  menu: () =>
    modal(`<h2>On the table.</h2><nav class="mega">${shopLinks + tools + categoryLinks}</nav>`, 'menu', 'Menu'),
  adult: () => {
    set('age-gate', Date.now() + 30 * 86400000);
    dialog.close();
  },
  minor: () =>
    modal(
      '<h2>Adults only.</h2><p>You must be at least 18 to enter this shop.</p>' +
        link('../index.html', 'Leave the shop', 'under'),
      'gate',
      'Adults only',
    ),
  add: (id) => add(+id),
  quick: (id) => quick(+id),
  quickAdd: (id) => add(+id, 0, 0, true),
  wish: (id) => {
    wish(+id);
    notify(wishes.includes(+id) ? 'Saved to wishlist' : 'Removed from wishlist');
  },
  moveWish: (id) => {
    add(+id);
    wish(+id, false);
  },
  step: (i, el) => {
    const delta = +el.dataset.step;
    cart[i].n += delta;
    if (!delta || cart[i].n <= 0) cart.splice(+i, 1);
    const parent = el.closest('[data-receipt]');
    persist(+i);
    $(`[data-line="${i}"] [data-step="${delta}"]`, parent)?.focus({ preventScroll: true });
  },
  saveLine: (i) => {
    wish(cart[i].id, true);
    cart.splice(+i, 1);
    persist(+i);
  },
  filters: () => {
    const form = $('#facets');
    modal('', 'filterDialog', 'Filters');
    dialog.append(form);
  },
  chip: clearFilter,
  clear: () => clearFilter(),
  view: () => {
    view = view === 'grid' ? 'scattered' : 'grid';
    set('view', view);
    collection();
  },
  angle: (i) => {
    angle = +i;
    renderProduct();
  },
  variant: (i) => {
    variant = +i;
    angle = 0;
    renderProduct();
  },
  pack: (i) => {
    pack = +i;
    renderProduct();
  },
  zoom: () => modal(btn('magnify', galleryPhoto(), 'zoomPhoto'), 'zoom', 'Enlarged product image'),
  magnify: (_, el) => el.classList.toggle('magnified'),
  review: writeReview,
  buy: () => add(product.id, variant, pack, true),
  now: () => {
    add(product.id, variant, pack);
    navigate('checkout.html');
  },
  preset: (i) => {
    selected = [...presets[i].ids];
    currentSlot = selected.length % 5;
    showKit();
  },
  resetKit: () => {
    selected = [];
    currentSlot = 0;
    showKit();
  },
  slot: (i) => {
    currentSlot = +i;
    showKit();
  },
  removeSlot: (i) => {
    selected[i] = null;
    currentSlot = +i;
    showKit();
  },
  pick: (id) => {
    selected[currentSlot] = +id;
    currentSlot = (currentSlot + 1) % 5;
    showKit();
  },
  addKit: () => {
    const kit = String(Date.now());
    cart.unshift(...selected.filter((id) => id != null).map((id) => newLine(id, 0, 0, kit)));
    persist(0);
    navigate('cart.html');
  },
  removePromo: () => {
    promo = '';
    persist(-2);
  },
  back: () => {
    step--;
    checkout();
  },
  invoice: (id) =>
    modal(
      ticket(
        orders.find((o) => o.id === id),
        true,
      ) + btn('print', 'Print invoice', 'pill red'),
      'billDialog',
      'GST invoice demo',
    ),
  print: () => window.print(),
  address: addressModal,
  deleteAddress: (i) => {
    addresses.splice(+i, 1);
    set('addresses', addresses);
    account();
  },
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el) {
    actions[el.dataset.act]?.(el.dataset.value, el);
    return;
  }
  const a = e.target.closest('a');
  if (
    !a ||
    e.defaultPrevented ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.altKey ||
    a.getAttribute('href').startsWith('#') ||
    e.button !== 0
  )
    return;
  e.preventDefault();
  navigate(a.href);
});
document.addEventListener('submit', (e) => {
  if (e.target.closest('dialog.search')) {
    e.preventDefault();
    navigate('shop.html?q=' + enc(e.target.elements.q.value));
    return;
  }
  if (['contact', 'newsletter'].includes(e.target.id)) {
    e.preventDefault();
    e.target.innerHTML = `<p role="status">${e.target.id === 'contact' ? 'Demo note complete. No message sent.' : 'Demo signup complete. No email will be sent.'}</p>`;
  }
});
addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
  $('.curtain').classList.remove('exit');
});
addEventListener('storage', (e) => {
  if (!e.key?.startsWith(prefix)) return;
  if (['cart', 'promo'].includes(e.key.slice(prefix.length))) {
    cart = get('cart', []);
    promo = get('promo', '');
    refreshBag();
  }
  if (e.key === prefix + 'orders') orders.splice(0, orders.length, ...get('orders', []));
  if (e.key === prefix + 'wishlist') {
    wishes = get('wishlist', []);
    $$('.heart').forEach((el) => el.setAttribute('aria-pressed', wishes.includes(+el.dataset.value)));
  }
  if (page === 'account') account();
});
function motion() {
  if (reduce.matches) return;
  $$('.note,.spread .object').forEach((el, i) =>
    move(el, [{ transform: 'translateY(-18px) rotateX(-35deg)', opacity: 0.3 }, {}], 470, {
      delay: 70 + i * 36,
      fill: 'backwards',
    }),
  );
  function load(name, done) {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/' + name + '.min.js';
    script.onload = done;
    document.head.append(script);
  }
  if (navigator.onLine)
    load('gsap', () =>
      load('ScrollTrigger', () => {
        if (!window.gsap || !window.ScrollTrigger || reduce.matches) return;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          $$('.block,.directory>article,.kitTray').forEach((el) => {
            if (el.getBoundingClientRect().top > innerHeight)
              gsap.from(el, {
                scrollTrigger: { trigger: el, start: 'top 97%', once: true },
                y: 28,
                rotation: 0.5,
                duration: 0.6,
                ease: 'power3.out',
                clearProps: 'transform',
              });
          });
        });
      }),
    );
}
shell();
({
  index: home,
  shop,
  product: productPage,
  brands: directory,
  kit: kitPage,
  cart: bagPage,
  checkout: () => {},
  account,
  about,
  support,
})[page]();
refreshBag();
motion();
