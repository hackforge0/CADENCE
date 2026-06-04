// ─── ADD YOUR PAGES HERE ───────────────────────────────────────────────────
const PAGES = [
    { label: 'Workout',      icon: '💪', href: 'workout.html' },
    { label: 'Workout Timer', icon: '⏱️', href: 'timer.html'   },
    // { label: 'History',   icon: '📋', href: 'history.html' },  // just uncomment to add
];
// ───────────────────────────────────────────────────────────────────────────

(function () {
    // Inject styles
    const style = document.createElement('style');
    style.textContent = `
        #nav-hamburger {
            position: fixed;
            top: 14px;
            left: 14px;
            z-index: 1000;
            background: white;
            border: 1px solid black;
            border-radius: 5px;
            padding: 8px 12px;
            cursor: pointer;
            font-size: 1.2rem;
            line-height: 1;
        }
        #nav-overlay {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.3);
            z-index: 1001;
        }
        #nav-drawer {
            position: fixed;
            top: 0; left: 0; bottom: 0;
            width: 240px;
            background: white;
            border-right: 1px solid black;
            z-index: 1002;
            transform: translateX(-100%);
            transition: transform 0.2s ease;
            display: flex;
            flex-direction: column;
            padding: 20px 0;
        }
        #nav-overlay.open { display: block; }
        #nav-drawer.open  { transform: translateX(0); }
        #nav-close {
            align-self: flex-end;
            background: none;
            border: none;
            font-size: 1.4rem;
            cursor: pointer;
            margin: 0 16px 10px;
            font-weight: bold;
        }
        .nav-title {
            font-size: 0.75rem;
            font-weight: bold;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            padding: 0 20px 10px;
            border-bottom: 1px solid black;
            margin-bottom: 10px;
        }
        .nav-link {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 20px;
            text-decoration: none;
            color: black;
            font-size: 1rem;
            font-weight: bold;
            border-bottom: 1px solid #eee;
            cursor: pointer;
        }
        .nav-link:hover { background: #f5f5f5; }
        .nav-link.active { background: black; color: white; }
        .nav-icon { font-size: 1.2rem; }
        body { padding-top: 56px; }
    `;
    document.head.appendChild(style);

    // Build HTML
    const currentPage = location.pathname.split('/').pop();

    const links = PAGES.map(p => `
        <a class="nav-link ${p.href === currentPage ? 'active' : ''}" href="${p.href}">
            <span class="nav-icon">${p.icon}</span>${p.label}
        </a>
    `).join('');

    document.body.insertAdjacentHTML('afterbegin', `
        <button id="nav-hamburger" aria-label="Open menu">&#9776;</button>
        <div id="nav-overlay"></div>
        <nav id="nav-drawer" aria-label="Main navigation">
            <button id="nav-close" aria-label="Close menu">&times;</button>
            <div class="nav-title">Menu - CADENCE</div>
            ${links}
        </nav>
    `);

    // Behaviour
    const drawer  = document.getElementById('nav-drawer');
    const overlay = document.getElementById('nav-overlay');

    function open()  { drawer.classList.add('open');  overlay.classList.add('open');  }
    function close() { drawer.classList.remove('open'); overlay.classList.remove('open'); }

    document.getElementById('nav-hamburger').onclick = open;
    document.getElementById('nav-close').onclick     = close;
    overlay.onclick                                  = close;
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();