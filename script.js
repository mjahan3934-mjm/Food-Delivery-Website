const { useState, useEffect, useContext } = React;
const html = htm.bind(React.createElement);
const money = n => '৳' + n.toLocaleString('en-IN');

// Edit this data to change restaurants and dishes: [name, price, category, icon, veg]
const RESTAURANTS = [
  { id: 1, name: 'Puran Dhaka Kitchen', cuisine: 'Bangla', icon: '🍛', time: '30–40 min', menu: [
    ['Chicken Biryani', 220, 'Rice', '🍗'], ['Beef Tehari', 200, 'Rice', '🍛'], ['Vegetable Khichuri', 150, 'Rice', '🍲', true],
    ['Borhani', 60, 'Drinks', '🥛', true], ['Firni', 80, 'Dessert', '🍮', true]] },
  { id: 2, name: 'Burger Adda', cuisine: 'Fast food', icon: '🍔', time: '25–35 min', menu: [
    ['Chicken Burger', 180, 'Burgers', '🍔'], ['Beef Burger', 250, 'Burgers', '🍔'], ['Veggie Burger', 160, 'Burgers', '🥬', true],
    ['French Fries', 120, 'Sides', '🍟', true], ['Cold Coffee', 140, 'Drinks', '🥤', true]] },
  { id: 3, name: 'Pizza Ghor', cuisine: 'Italian', icon: '🍕', time: '35–45 min', menu: [
    ['Margherita Pizza', 350, 'Pizza', '🍕', true], ['Chicken BBQ Pizza', 480, 'Pizza', '🍕'], ['Creamy Pasta', 280, 'Pasta', '🍝'],
    ['Garlic Bread', 130, 'Sides', '🥖', true], ['Lemonade', 90, 'Drinks', '🍋', true]] }
];
const SIZES = [['Regular', 0], ['Large', 80]];
const ADDONS = { food: [['Extra cheese', 40], ['Extra sauce', 20], ['Boiled egg', 25]], Drinks: [['Extra ice', 0]], Dessert: [['Extra nuts', 30]] };
const STAGES = ['Order placed', 'Preparing', 'On the way', 'Delivered'];
const STEP = 20000; // demo: each stage lasts 20 seconds

const isEmail = v => /^\S+@\S+\.\S+$/.test(v);
const isPhone = v => /^(\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ''));
const hash = t => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

function useSaved(key, start) {
  const [v, set] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) || start; } catch { return start; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [v]);
  return [v, set];
}

// Shows images/<name-in-lowercase>.jpg, or the emoji if there is no photo
function Photo({ name, icon }) {
  const [missing, setMissing] = useState(false);
  const file = 'images/' + name.toLowerCase().replace(/ /g, '-') + '.jpg';
  return html`<div className="icon">${missing ? icon : html`<img src=${file} alt="" onError=${() => setMissing(true)} />`}</div>`;
}

const CartContext = React.createContext(null);
function CartProvider({ children }) {
  const [cart, setCart] = useSaved('khabo-cart', []);
  const add = line => setCart(c => {
    const same = c.filter(i => i.rid === line.rid); // one restaurant per order
    return same.some(i => i.key === line.key)
      ? same.map(i => i.key === line.key ? { ...i, qty: i.qty + line.qty } : i) : [...same, line];
  });
  const change = (key, by) => setCart(c => c.map(i => i.key === key ? { ...i, qty: i.qty + by } : i).filter(i => i.qty > 0));
  const value = { cart, add, change, clear: () => setCart([]), subtotal: cart.reduce((s, i) => s + i.price * i.qty, 0) };
  return html`<${CartContext.Provider} value=${value}>${children}<//>`;
}

const Field = ({ label, value, set, type = 'text' }) => html`<label>${label}<input type=${type} value=${value} onChange=${e => set(e.target.value)} /></label>`;
const Check = ({ type, checked, onChange, text }) => html`<label className="check"><input type=${type} checked=${checked} onChange=${onChange} />${text}</label>`;

function Customize({ r, dish, close }) {
  const [name, base, category, icon] = dish;
  const { cart, add } = useContext(CartContext);
  const [size, setSize] = useState(0);
  const [extras, setExtras] = useState([]);
  const [qty, setQty] = useState(1);
  const list = ADDONS[category] || ADDONS.food;
  const price = base + SIZES[size][1] + list.filter(a => extras.includes(a[0])).reduce((s, a) => s + a[1], 0);
  const other = cart.length > 0 && cart[0].rid !== r.id;
  const details = [SIZES[size][0], ...[...extras].sort()].join(', ');
  return html`<div className="overlay" onClick=${close}><div className="panel modal" role="dialog" onClick=${e => e.stopPropagation()}>
    <div className="row"><b>${icon} ${name}</b><button onClick=${close}>Close</button></div>
    <b>Size</b>${SIZES.map(([s, p], i) => html`<${Check} key=${s} type="radio" checked=${size === i} onChange=${() => setSize(i)} text=${s + (p ? ' +' + money(p) : '')} />`)}
    <b>Add-ons</b>${list.map(([a, p]) => html`<${Check} key=${a} type="checkbox" checked=${extras.includes(a)}
      onChange=${() => setExtras(x => x.includes(a) ? x.filter(y => y !== a) : [...x, a])} text=${a + (p ? ' +' + money(p) : '')} />`)}
    <div className="row"><span>Quantity</span><span><button onClick=${() => setQty(Math.max(1, qty - 1))}>−</button> ${qty} <button onClick=${() => setQty(Math.min(20, qty + 1))}>+</button></span></div>
    ${other && html`<span className="error">Your cart has food from ${cart[0].restaurant}. Adding this will replace it.</span>`}
    <button className="primary" onClick=${() => { add({ key: r.id + name + details, rid: r.id, restaurant: r.name, name, details, price, qty }); close(); }}>
      ${other ? 'Replace cart' : 'Add to cart'}: ${money(price * qty)}</button>
  </div></div>`;
}

function Home({ open }) {
  const [q, setQ] = useState('');
  const [cuisine, setCuisine] = useState('All');
  const shown = RESTAURANTS.filter(r => (cuisine === 'All' || r.cuisine === cuisine) &&
    (r.name + r.menu.map(d => d[0])).toLowerCase().includes(q.toLowerCase()));
  return html`<div><h2>What would you like to eat?</h2>
    <input type="search" aria-label="Search" placeholder="Search restaurants or dishes" value=${q} onChange=${e => setQ(e.target.value)} />
    <div className="chips">${['All', ...RESTAURANTS.map(r => r.cuisine)].map(c => html`<button key=${c} className=${c === cuisine ? 'on' : ''} onClick=${() => setCuisine(c)}>${c}</button>`)}</div>
    <div className="grid">${shown.map(r => html`<button key=${r.id} className="card" onClick=${() => open(r)}>
      <${Photo} name=${r.name} icon=${r.icon} /><b>${r.name}</b><span>${r.cuisine}, ${r.time}</span></button>`)}</div>
    ${!shown.length && html`<p>Nothing matches. Try another search.</p>`}
  </div>`;
}

function Menu({ r, back }) {
  const [q, setQ] = useState('');
  const [veg, setVeg] = useState(false);
  const [dish, setDish] = useState(null);
  const shown = r.menu.filter(d => d[0].toLowerCase().includes(q.toLowerCase()) && (!veg || d[4]));
  const cats = [...new Set(shown.map(d => d[2]))];
  return html`<div><button onClick=${back}>All restaurants</button><h2>${r.icon} ${r.name}</h2>
    <input type="search" aria-label="Search menu" placeholder="Search this menu" value=${q} onChange=${e => setQ(e.target.value)} />
    <${Check} type="checkbox" checked=${veg} onChange=${() => setVeg(!veg)} text="Vegetarian only" />
    <nav className="chips sticky">${cats.map(c => html`<button key=${c} onClick=${() => document.getElementById(c).scrollIntoView()}>${c}</button>`)}</nav>
    ${cats.map(c => html`<section key=${c}><h3 id=${c}>${c}</h3><div className="grid">
      ${shown.filter(d => d[2] === c).map(d => html`<div className="card" key=${d[0]}><${Photo} name=${d[0]} icon=${d[3]} /><b>${d[0]}</b>
        <div className="row"><span>${money(d[1])}</span><button onClick=${() => setDish(d)}>Add</button></div></div>`)}
    </div></section>`)}
    ${!shown.length && html`<p>No dishes match.</p>`}
    ${dish && html`<${Customize} r=${r} dish=${dish} close=${() => setDish(null)} />`}
  </div>`;
}

function Lines({ edit }) {
  const { cart, change } = useContext(CartContext);
  return cart.map(i => html`<div className="row" key=${i.key}><div>${i.qty} × ${i.name}<br/><small>${i.details}</small></div>
    <div>${money(i.price * i.qty)} ${edit && html`<span><button aria-label="Decrease" onClick=${() => change(i.key, -1)}>−</button><button aria-label="Increase" onClick=${() => change(i.key, 1)}>+</button></span>`}</div></div>`);
}

function Login({ done }) {
  const [users, setUsers] = useSaved('khabo-users', []);
  const [f, setF] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  function submit(isNew) {
    const email = f.email.trim().toLowerCase(), found = users.find(u => u.email === email);
    if (!isEmail(email) || f.password.length < 6) return setError('Enter a valid email and a password of 6 or more characters.');
    if (isNew && found) return setError('This email has an account. Log in instead.');
    if (!isNew && (!found || found.password !== hash(f.password))) return setError('Wrong email or password. New here? Create an account.');
    if (isNew) setUsers([...users, { email, password: hash(f.password) }]);
    setTimeout(() => done(email));
  }
  return html`<div className="panel"><h2>Log in to order</h2>
    <${Field} label="Email" type="email" value=${f.email} set=${email => setF({ ...f, email })} />
    <${Field} label="Password" type="password" value=${f.password} set=${password => setF({ ...f, password })} />
    ${error && html`<span className="error">${error}</span>`}
    <button className="primary" onClick=${() => submit(false)}>Log in</button>
    <button onClick=${() => submit(true)}>Create account</button></div>`;
}

function Checkout({ user, place }) {
  const { cart, subtotal } = useContext(CartContext);
  const [f, setF] = useState({ name: '', email: user, phone: '', address: '', card: '' });
  const [fee, setFee] = useState(80);
  const [method, setMethod] = useState('Cash on delivery');
  const [error, setError] = useState('');
  const field = (k, label) => html`<${Field} label=${label} value=${f[k]} set=${v => setF({ ...f, [k]: v })} />`;
  function submit() {
    if (!f.name.trim()) return setError('Enter your name.');
    if (!isEmail(f.email)) return setError('Enter a valid email address.');
    if (!isPhone(f.phone)) return setError('Enter a mobile number like 01712345678.');
    if (f.address.trim().length < 8) return setError('Enter your full delivery address.');
    if (method === 'Card payment' && f.card.replace(/\s/g, '') !== '4242424242424242') return setError('Use the test card 4242 4242 4242 4242.');
    place({ total: subtotal + fee, fee, method, address: f.address, phone: f.phone });
  }
  if (!cart.length) return html`<p>Your cart is empty. Choose a restaurant first.</p>`;
  return html`<div><h2>Checkout</h2><div className="panel">
    ${field('name', 'Full name')}${field('email', 'Email address')}${field('phone', 'Phone number')}${field('address', 'Delivery address')}
    ${[[80, 'Inside Dhaka'], [150, 'Outside Dhaka']].map(([v, t]) => html`<${Check} key=${v} type="radio" checked=${fee === v} onChange=${() => setFee(v)} text=${t + ' (' + money(v) + ')'} />`)}
    <b>Payment</b>${['Cash on delivery', 'Card payment'].map(m => html`<${Check} key=${m} type="radio" checked=${method === m} onChange=${() => setMethod(m)} text=${m} />`)}
    ${method === 'Card payment' && field('card', 'Test card number (never enter a real card)')}
  </div><div className="panel"><${Lines} />
    <div className="row"><span>Delivery fee</span><span>${money(fee)}</span></div>
    <div className="row"><b>Total</b><b>${money(subtotal + fee)}</b></div>
    ${error && html`<span className="error" role="alert">${error}</span>`}
    <button className="primary" onClick=${submit}>Place order</button></div></div>`;
}

function Orders({ orders, cancel }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  return html`<div><h2>Your orders</h2>${!orders.length && html`<p>No orders yet.</p>`}
    ${orders.map(o => {
      const stage = Math.min(3, Math.floor(Math.max(0, now - o.id) / STEP));
      return html`<div className="panel" key=${o.id}>
        <div className="row"><b>${o.restaurant}</b><b>${money(o.total)}</b></div>
        ${o.cancelled ? html`<span className="error">Cancelled</span>` : html`<ol className="stages">${STAGES.map((s, i) => html`<li key=${s} className=${i <= stage ? 'done' : ''}>${s}</li>`)}</ol>`}
        ${o.items.map(i => html`<small key=${i.key}>${i.qty} × ${i.name} (${i.details})</small>`)}
        <small>${o.method}, delivery ${money(o.fee)}. ${o.address}, ${o.phone}</small>
        ${!o.cancelled && stage === 0 && html`<button onClick=${() => cancel(o.id)}>Cancel order</button>`}
      </div>`;
    })}</div>`;
}

function App() {
  const { cart, subtotal, clear } = useContext(CartContext);
  const [user, setUser] = useSaved('khabo-user', '');
  const [orders, setOrders] = useSaved('khabo-orders', []);
  const [page, setPage] = useState('home');
  const [r, setR] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const go = p => { setPage(p); setDrawer(false); window.scrollTo && window.scrollTo(0, 0); };
  function place(details) {
    setOrders(o => [{ id: Date.now(), user, restaurant: cart[0].restaurant, items: cart, ...details }, ...o]);
    clear(); go('orders');
  }
  return html`<div>
    <header><h1>Khabo</h1>
      <button onClick=${() => { setR(null); go('home'); }}>Home</button>
      <button onClick=${() => go('orders')}>Orders</button>
      ${user && html`<button onClick=${() => { setUser(''); go('home'); }}>Log out</button>`}
      <button className="primary" onClick=${() => setDrawer(true)}>Cart (${cart.reduce((s, i) => s + i.qty, 0)})</button>
    </header>
    <main>
      ${page === 'home' && (r ? html`<${Menu} r=${r} back=${() => setR(null)} />` : html`<${Home} open=${setR} />`)}
      ${page !== 'home' && !user && html`<${Login} done=${setUser} />`}
      ${page === 'checkout' && user && html`<${Checkout} user=${user} place=${place} />`}
      ${page === 'orders' && user && html`<${Orders} orders=${orders.filter(o => o.user === user)} cancel=${id => setOrders(all => all.map(o => o.id === id ? { ...o, cancelled: true } : o))} />`}
    </main>
    ${drawer && html`<div className="overlay" onClick=${() => setDrawer(false)}><aside className="panel drawer" onClick=${e => e.stopPropagation()}>
      <div className="row"><b>Your cart</b><button onClick=${() => setDrawer(false)}>Close</button></div>
      ${cart.length ? html`<b>${cart[0].restaurant}</b>` : html`<p>Your cart is empty.</p>`}
      <${Lines} edit=${true} />
      <div className="row"><span>Subtotal</span><b>${money(subtotal)}</b></div>
      <button className="primary" disabled=${!cart.length} onClick=${() => go('checkout')}>Go to checkout</button>
    </aside></div>`}
  </div>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${CartProvider}><${App} /><//>`);
