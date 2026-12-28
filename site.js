// Small demos on the project sections. Each one starts from its data-demo attribute.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const demos = {
    retail(el) {
        const steps = {
            add: ['Receives the new product and checks its format.', "Applies the shop's rules.", 'Saves it to storage.', 'Product', '201 Created'],
            stock: ['Receives a request for one item.', 'Asks for the current quantity.', 'Looks it up in storage.', 'Inventory', '200 OK'],
            order: ['Receives the order and checks its format.', 'Checks that the items are in stock.', 'Saves the order.', 'Order', '201 Created']
        };
        const rows = [...el.querySelectorAll('.layers li')];
        const out = el.querySelector('.out');
        const buttons = [...el.querySelectorAll('[data-act]')];
        let timers = [];
        buttons.forEach(b => b.addEventListener('click', () => {
            timers.forEach(clearTimeout);
            buttons.forEach(x => x.setAttribute('aria-pressed', x === b));
            const text = steps[b.dataset.act];
            rows.forEach((r, i) => { r.classList.remove('on'); r.querySelector('span').textContent = text[i]; });
            out.textContent = '';
            const wait = calm ? 0 : 450;
            timers = rows.map((r, i) => setTimeout(() => r.classList.add('on'), wait * i));
            timers.push(setTimeout(() => { out.textContent = text[4]; }, wait * 4));
        }));
    },

    circle(el) {
        const ctx = el.querySelector('canvas').getContext('2d');
        const input = el.querySelector('input');
        const size = 41, cell = 10, mid = 20;
        const plot = (x, y, color) => { ctx.fillStyle = color; ctx.fillRect((mid + x) * cell + 1, (mid - y) * cell + 1, cell - 1, cell - 1); };
        const draw = () => {
            const css = getComputedStyle(document.documentElement), color = name => css.getPropertyValue(name).trim();
            const grid = color('--grid'), ink = color('--navy'), accent = color('--accent');
            const r = +input.value, seen = new Set();
            for (let x = -mid; x <= mid; x++) for (let y = -mid; y <= mid; y++) plot(x, y, grid);
            let x = 0, y = r, p = 1 - r, computed = 0;
            const octant = [];
            while (x <= y) {
                computed++;
                octant.push([x, y]);
                for (const [a, b] of [[x, y], [y, x], [-x, y], [-y, x], [x, -y], [y, -x], [-x, -y], [-y, -x]]) { seen.add(a + ',' + b); plot(a, b, ink); }
                x++;
                if (p < 0) p += 2 * x + 1; else { y--; p += 2 * (x - y) + 1; }
            }
            octant.forEach(([a, b]) => plot(a, b, accent));
            el.querySelector('.out').textContent = `${computed} pixels calculated, ${seen.size} drawn`;
        };
        input.addEventListener('input', draw);
        draw();
    },

    invoice(el) {
        const rows = [...el.querySelectorAll('tbody tr')];
        const fmt = n => n.toLocaleString('en-US');
        rows.forEach(row => row.addEventListener('click', e => {
            const step = +(e.target.dataset.step || 0);
            if (!step) return;
            const q = row.querySelector('output');
            q.value = Math.min(99, Math.max(0, +q.value + step));
            row.querySelector('.amt').textContent = fmt(q.value * row.dataset.price);
            el.querySelector('tfoot .amt').textContent = fmt(rows.reduce((t, r) => t + r.querySelector('output').value * r.dataset.price, 0));
        }));
    },

    gas(el) {
        const input = el.querySelector('input'), out = el.querySelector('.out');
        input.addEventListener('input', () => {
            const danger = +input.value > 60;
            el.querySelector('.fill').style.width = input.value + '%';
            el.classList.toggle('alarm', danger);
            const text = danger ? 'Gas detected. Sending an SMS and calling saved contacts.' : 'Air is normal. Still watching.';
            if (out.textContent !== text) out.textContent = text;
        });
    }
};

document.querySelectorAll('[data-demo]').forEach(el => demos[el.dataset.demo]?.(el));

// Phone menu
const menu = document.querySelector('.menu'), nav = document.querySelector('#nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Copy the email address
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Email copied'; }
    catch { b.textContent = 'Select the address to copy it'; }
    setTimeout(() => { b.textContent = label; }, 2000);
}));

// Mark the section being read in the navigation
const spied = [...document.querySelectorAll('[data-spy], #contact')];
if (document.querySelector('[data-spy]')) {
    const mark = () => {
        const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
        const shown = spied.filter(s => s.offsetParent !== null);
        const now = atEnd ? shown.at(-1) : shown.filter(s => s.getBoundingClientRect().top < innerHeight * .4).at(-1);
        nav.querySelectorAll('a').forEach(a => {
            if (now && a.hash === '#' + now.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
    };
    addEventListener('scroll', mark, { passive: true });
    mark();
}
