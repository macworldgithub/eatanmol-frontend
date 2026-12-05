(function () {
  'use strict';

  const script = document.currentScript;
  if (!script || !script.src || document.querySelector('anmol-chat-widget')) return;

  const endpoint = script.dataset.endpoint && new URL(script.dataset.endpoint, script.src);
  const launcherLabel = 'Chat now';
  const stylesheet = new URL(script.dataset.css || 'iife.css', script.src);
  const contact = { title: 'Contact Anmol', url: 'https://eatanmol.com/contact-us/' };
  const officialHosts = new Set(['eatanmol.com', 'www.eatanmol.com', 'shop-anmol.com', 'anmol.tripleseat.com', 'portal.tripleseat.com']);
  const site = 'https://eatanmol.com';
  const menuHub = `${site}/catering/menu/`;
  const menuBook = `${site}/wp-content/uploads/2025/11/Anmol_Events_Menu_October_2025-1.pdf`;
  const cuisinePDFs = `${site}/wp-content/uploads/2025/10/`;
  const forms = {
    inquiry: {
      title: 'Catering inquiry',
      url: 'https://anmol.tripleseat.com/party_request/11279',
      note: 'The form lists a 100-guest minimum. Anmol’s team will confirm availability and pricing.'
    },
    trays: {
      title: 'Order by tray',
      url: 'https://portal.tripleseat.com/direct_bookings/yvh2qbz25vj1',
      note: 'Choose pickup or drop-off, then see available dates and trays in the Naperville portal.'
    }
  };

  const menus = [
    { group: 'Cuisines', entries: [
      ['Pakistani', `${cuisinePDFs}Anmol-Pakistani-Menu.pdf`, [
        ['Rice & curries', 'Chicken Sindhi biryani', 'Peshawari karahi', 'Beef nihari', 'Beef haleem'],
        ['Grill & sweets', 'Chicken malai boti', 'Lahori fish', 'Shahi kheer', 'Gulab jamun']
      ]],
      ['Indian', `${cuisinePDFs}Anmol-Indian-Menu.pdf`, [
        ['Rice & curries', 'Hyderabadi biryani', 'Bombay biryani', 'Delhi korma', 'Palak paneer'],
        ['Appetizers & sides', 'Masala dosa', 'Paneer tikka', 'Punjabi samosa', 'Tandoori naan']
      ]],
      ['Middle Eastern', `${cuisinePDFs}Anmol-Middle-Eastern-Menu.pdf`, [
        ['Entrées', 'Shawarma', 'Lamb mandi', 'Seasoned minced meat skewers'],
        ['Sides', 'Hummus with pita', 'Fattoush']
      ]],
      ['Indo-Chinese', `${menuHub}indo-chinese-catering-menu/`, [
        ['Entrées', 'Kung Pao chicken', 'Gobi Manchurian', 'Mongolian beef'],
        ['Rice, noodles & sides', 'Fried rice', 'Lo mein', 'Vegetable spring rolls']
      ]],
      ['Continental', `${cuisinePDFs}Continental-Menu.pdf`, [
        ['Entrées', 'Smash beef burgers', 'Southern fried chicken', 'BBQ ribs', 'Buffalo wings'],
        ['Sides & lighter dishes', 'Club sandwich', 'Caesar salad', 'Mac and cheese']
      ]],
      ['Fusion', `${cuisinePDFs}Anmol-Fusion-Menu.pdf`, [
        ['Small plates & mains', 'Papdi chaat tostada', 'Nihari bao', 'Chicken tikka quesadillas', 'Torched Wagyu kebap'],
        ['Desserts', 'Ras malai tres leches', 'Gulab jamun mousse', 'Paan falooda']
      ]]
    ] },
    { group: 'Service styles', entries: [
      ['Buffet', `${menuBook}#page=2`, [
        ['Starters', 'Channa papdi chaat', 'Punjabi samosa', 'Chicken pakora'],
        ['Mains & desserts', 'Chicken Sindhi biryani', 'Daal makhani', 'Peshawari karahi', 'Rasmalai']
      ]],
      ['Plated', `${menuBook}#page=15`, [
        ['Entrées', 'Smoked chicken sajji', 'Tandoori red snapper', 'Stuffed paneer'],
        ['Sides & desserts', 'Caprese salad', 'Saffron and dill rice', 'Rasmalai cheesecake']
      ]],
      ['Family style', `${menuBook}#page=12`, [
        ['Shared at the table', 'Chicken pulao', 'Palak paneer', 'Peshawari karahi', 'Chicken malai boti', 'Garlic naan']
      ]],
      ['Action stations', `${menuBook}#page=6`, [
        ['Prepared at the station', 'Pani puri', 'Chaat', 'Masala dosa', 'Kati rolls', 'Sliders', 'Falooda']
      ]],
      ['Butler-passed', `${menuBook}#page=8`, [
        ['Passed appetizers', 'Chicken malai boti bites', 'Paneer tikka skewers', 'Shrimp tempura', 'Tomato basil bruschetta']
      ]],
      ['Display style', `${menuBook}#page=9`, [
        ['Display stations', 'Chicken shawarma bites', 'Khaman dhokla', 'Punjabi samosa', 'Mango lassi', 'Kashmiri chai']
      ]]
    ] },
    { group: 'Seasonal', entries: [
      ['Iftar', `${site}/wp-content/uploads/2026/02/Iftar-Packages-2026.pdf`, [
        ['Ramadan menu examples', 'Medjool dates', 'Chicken pakora', 'Channa papdi chaat', 'Chicken biryani', 'Beef seekh kabab', 'Gajar halwa']
      ]]
    ] }
  ];

  const host = document.createElement('anmol-chat-widget');
  host.hidden = true;
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <div class="widget">
      <section class="panel" id="anmol-panel" role="dialog" aria-labelledby="anmol-title" hidden>
        <header class="header">
          <span class="mark" aria-hidden="true">A</span>
          <div class="identity">
            <h2 id="anmol-title" tabindex="-1">EatAnmol Assistant</h2>
            <p>Catering &amp; Events</p>
          </div>
          <button class="close" type="button" aria-label="Close chat"><span aria-hidden="true">×</span></button>
        </header>
        <div class="body">
          <div class="welcome">
            <div class="greeting">Welcome to Anmol</div>
            <p>I can help you explore halal catering, order by tray, or plan your next gathering.</p>
          </div>
          <div class="suggestions" aria-label="Quick actions">
            <button type="button" data-view="menus">Catering menus <span aria-hidden="true">→</span></button>
            <button type="button" data-view="trays">Order by tray <span aria-hidden="true">→</span></button>
            <button type="button" data-view="inquiry">Plan an event <span aria-hidden="true">→</span></button>
            <button type="button" data-question="Where can I see your partner venues?">Find a venue <span aria-hidden="true">↗</span></button>
          </div>
          <div class="messages" role="log" aria-live="polite" aria-label="Chat messages"></div>
          <div class="status" role="status"></div>
        </div>
        <footer class="footer">
          <form class="composer">
            <label class="visually-hidden" for="anmol-message">Your message</label>
            <input id="anmol-message" type="text" maxlength="800" placeholder="Ask about Anmol…" autocomplete="off" enterkeyhint="send" required>
            <button class="send" type="submit" aria-label="Send message" disabled><span class="arrow" aria-hidden="true"></span></button>
          </form>
          <div class="footer-note">
            <button type="button" data-view="menus">Menus</button>
            <button type="button" data-view="inquiry">Catering inquiry</button>
            <a href="https://eatanmol.com/contact-us/" target="_blank" rel="noopener noreferrer">Contact Anmol <span aria-hidden="true">↗</span></a>
          </div>
        </footer>
        <section class="feature" aria-labelledby="feature-title" hidden>
          <div class="feature-header">
            <button type="button" class="back" data-view="chat"><span aria-hidden="true">←</span> Chat</button>
            <h3 id="feature-title" tabindex="-1"></h3>
          </div>
          <div class="menu-browser" hidden>
            <div class="menu-groups" aria-label="Menu categories"></div>
            <div class="menu-scroll" tabindex="0" aria-label="Menu listings"></div>
            <div class="menu-actions">
              <button type="button" data-view="trays">Order by tray</button>
              <button type="button" data-view="inquiry">Catering inquiry</button>
            </div>
          </div>
          <div class="form-browser" data-form="inquiry" hidden></div>
          <div class="form-browser" data-form="trays" hidden></div>
        </section>
      </section>
      <button class="launcher" type="button" aria-expanded="false" aria-controls="anmol-panel">
        <span class="chat-icon" aria-hidden="true"><i></i></span>
        <span>${launcherLabel}</span>
      </button>
    </div>`;

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = stylesheet.href;
  link.addEventListener('load', () => { host.hidden = false; }, { once: true });
  link.addEventListener('error', () => console.error('Anmol chat could not load iife.css.'), { once: true });
  root.prepend(link);

  const widget = root.querySelector('.widget');
  const panel = root.querySelector('.panel');
  const launcher = root.querySelector('.launcher');
  const title = root.querySelector('#anmol-title');
  const close = root.querySelector('.close');
  const body = root.querySelector('.body');
  const composer = root.querySelector('.composer');
  const input = root.querySelector('#anmol-message');
  const send = root.querySelector('.send');
  const messages = root.querySelector('.messages');
  const suggestions = root.querySelector('.suggestions');
  const status = root.querySelector('.status');
  const footer = root.querySelector('.footer');
  const feature = root.querySelector('.feature');
  const featureTitle = root.querySelector('#feature-title');
  const menuBrowser = root.querySelector('.menu-browser');
  const menuGroups = root.querySelector('.menu-groups');
  const menuScroll = root.querySelector('.menu-scroll');
  const formPanels = Object.fromEntries([...root.querySelectorAll('[data-form]')].map(panel => [panel.dataset.form, panel]));
  const transcript = [];
  let waiting = false;
  let errorMessage;
  let activeView = 'chat';
  let selectedGroup = 0;
  let returnFocus;

  function setOpen(open) {
    panel.hidden = !open;
    widget.classList.toggle('open', open);
    launcher.setAttribute('aria-expanded', String(open));
    launcher.lastElementChild.textContent = open ? 'Close chat' : launcherLabel;
    if (open) {
      (activeView === 'chat' ? title : featureTitle).focus({ preventScroll: true });
      if (activeView === 'chat') scrollToLatest();
    } else {
      launcher.focus({ preventScroll: true });
    }
  }

  function officialLink({ title: label, url }) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' || parsed.username || parsed.password || !officialHosts.has(parsed.hostname)) return null;
      const anchor = document.createElement('a');
      anchor.href = parsed.href;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = `${label} ↗`;
      return anchor;
    } catch {
      return null;
    }
  }

  function renderMenus(index, selected) {
    for (const [i, button] of Array.from(menuGroups.children).entries()) {
      button.setAttribute('aria-pressed', String(i === index));
    }
    selectedGroup = index;
    const note = document.createElement('p');
    note.className = 'menu-note';
    note.textContent = index === 2 ? 'Seasonal samples. Ask Anmol about current Iftar packages.' : 'Sample dishes from Anmol’s catering menus.';
    menuScroll.replaceChildren(note);
    for (const [name, url, sections] of menus[index].entries) {
      const card = document.createElement('details');
      card.className = 'menu-card';
      card.open = selected ? name === selected : name === menus[index].entries[0][0];
      const summary = document.createElement('summary');
      summary.textContent = name;
      const content = document.createElement('div');
      content.className = 'menu-card-content';
      for (const [label, ...dishes] of sections) {
        const heading = document.createElement('h4');
        heading.textContent = label;
        const items = document.createElement('ul');
        for (const dish of dishes) {
          const item = document.createElement('li');
          item.textContent = dish;
          items.append(item);
        }
        content.append(heading, items);
      }
      content.append(officialLink({ title: 'View full menu', url }));
      card.append(summary, content);
      menuScroll.append(card);
      if (selected === name) {
        requestAnimationFrame(() => {
          menuScroll.scrollTop += card.getBoundingClientRect().top - menuScroll.getBoundingClientRect().top;
        });
      }
    }
    menuScroll.scrollTop = 0;
  }

  for (const [index, { group }] of menus.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = group;
    button.addEventListener('click', () => renderMenus(index));
    menuGroups.append(button);
  }

  function mountForm(view) {
    const container = formPanels[view];
    if (container.hasChildNodes()) return;
    const form = forms[view];
    const info = document.createElement('div');
    info.className = 'form-info';
    const note = document.createElement('p');
    note.textContent = form.note;
    info.append(note, officialLink({ title: 'Open in a new tab', url: form.url }));
    const frame = document.createElement('iframe');
    frame.title = `${form.title} form by Tripleseat`;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('sandbox', 'allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    frame.src = form.url;
    container.append(info, frame);
  }

  function showView(view, menu, trigger) {
    if (activeView === 'chat' && view !== 'chat') returnFocus = trigger;
    activeView = view;
    const showChat = view === 'chat';
    panel.classList.toggle('feature-open', !showChat);
    body.hidden = footer.hidden = !showChat;
    feature.hidden = showChat;
    menuBrowser.hidden = view !== 'menus';
    for (const [name, container] of Object.entries(formPanels)) container.hidden = name !== view;

    if (showChat) {
      (returnFocus?.isConnected ? returnFocus : title).focus({ preventScroll: true });
      return;
    }
    featureTitle.textContent = view === 'menus' ? 'Catering menus' : forms[view].title;
    if (view === 'menus') {
      if (menu || !menuScroll.hasChildNodes()) renderMenus(menu?.group ?? selectedGroup, menu?.name);
    } else {
      mountForm(view);
    }
    featureTitle.focus({ preventScroll: true });
  }

  function viewForLink(link) {
    const official = officialLink(link);
    if (!official) return null;
    for (const [view, form] of Object.entries(forms)) {
      if (official.href === form.url || (view === 'trays' && official.href === `${site}/catering/order-by-tray/`)) return { view };
    }
    const url = new URL(official.href);
    if (!['eatanmol.com', 'www.eatanmol.com'].includes(url.hostname)) return null;
    if ([new URL(menuBook).pathname, '/anmol_events_menu_october_2025-1/', '/catering/menu/events-menu/'].includes(url.pathname)) {
      return { view: 'menus', menu: { group: 1 } };
    }
    const isMenuLink = url.href.startsWith(menuHub) || /menu|iftar/.test(url.pathname);
    const label = link.title.toLowerCase();
    for (const [group, { entries }] of menus.entries()) {
      const entry = entries.find(([name, address]) => new URL(address).pathname === url.pathname ||
        (isMenuLink && label.includes(name.toLowerCase().replace(/stations$/, 'station'))));
      if (entry) return { view: 'menus', menu: { group, name: entry[0] } };
    }
    return url.href.startsWith(menuHub) ? { view: 'menus' } : null;
  }

  function chatAction(link) {
    const target = viewForLink(link);
    if (!target) return officialLink(link);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = link.title;
    button.addEventListener('click', () => showView(target.view, target.menu, button));
    return button;
  }

  function menuShortcut(text) {
    const request = text.toLowerCase().trim().replace(/[.!?]+$/, '').replace(/^(?:please )?(?:show|open|browse|view|see) (?:me )?(?:the )?/, '');
    if (/^(?:catering )?menus?$/.test(request)) return { view: 'menus' };
    if (/^(?:(?:catering|event) )?(?:inquiry|enquiry|request) form$/.test(request)) return { view: 'inquiry' };
    if (/^(?:order by tray|tray order form)$/.test(request)) return { view: 'trays' };
    for (const [group, { entries }] of menus.entries()) {
      const entry = entries.find(([name]) => new RegExp(`^${name.toLowerCase()}(?: catering)? menus?$`).test(request));
      if (entry) return { view: 'menus', menu: { group, name: entry[0] } };
    }
    return null;
  }

  function appendMessage(role, content, links = []) {
    const row = document.createElement('div');
    row.className = `message ${role}`;
    const attribution = document.createElement('span');
    attribution.className = 'visually-hidden';
    attribution.textContent = role === 'user' ? 'You: ' : 'EatAnmol Assistant: ';
    const text = document.createElement('p');
    text.textContent = content;
    row.append(attribution, text);
    const actions = links.slice(0, 3).map(chatAction).filter(Boolean);
    if (actions.length) {
      const group = document.createElement('div');
      group.className = 'message-links';
      group.append(...actions);
      row.append(group);
    }
    messages.append(row);
    return row;
  }

  function scrollToLatest() {
    body.scrollTop = body.scrollHeight;
  }

  function updateComposer() {
    send.disabled = waiting || !input.value.trim();
  }

  async function ask(content, retry = false) {
    if (!content || waiting) return;
    waiting = true;
    updateComposer();
    errorMessage?.remove();
    suggestions.hidden = true;
    if (!retry) appendMessage('user', content);
    status.textContent = 'EatAnmol Assistant is typing…';
    scrollToLatest();

    try {
      if (!endpoint) {
        console.error('EatAnmol Assistant requires data-endpoint on the widget script tag.');
        throw new Error('Chat endpoint is unavailable.');
      }
      const question = { role: 'user', content };
      const request = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({ messages: [...transcript.slice(-8), question] })
      });
      const reply = await request.json();
      if (!request.ok || typeof reply.answer !== 'string' || !reply.answer.trim()) {
        throw new Error(request.status === 429 ? 'Chat is busy. Try again in a moment.' : 'Chat is temporarily unavailable.');
      }
      transcript.push(question, { role: 'assistant', content: reply.answer });
      if (transcript.length > 8) transcript.splice(0, transcript.length - 8);
      appendMessage('assistant', reply.answer, Array.isArray(reply.links) ? reply.links : []);
    } catch (error) {
      const message = error.message === 'Chat is busy. Try again in a moment.' ? error.message : 'Chat is temporarily unavailable.';
      errorMessage = appendMessage('error', message, [contact]);
      const retryButton = document.createElement('button');
      retryButton.type = 'button';
      retryButton.className = 'retry';
      retryButton.textContent = 'Try again';
      retryButton.addEventListener('click', () => {
        input.focus({ preventScroll: true });
        ask(content, true);
      });
      errorMessage.append(retryButton);
    } finally {
      waiting = false;
      status.textContent = '';
      updateComposer();
      scrollToLatest();
    }
  }

  launcher.addEventListener('click', () => setOpen(panel.hidden));
  close.addEventListener('click', () => setOpen(false));
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.stopPropagation();
      setOpen(false);
    }
  });
  panel.addEventListener('click', (event) => {
    const control = event.target.closest('button[data-view]');
    if (control) showView(control.dataset.view, undefined, control);
    const button = event.target.closest('button[data-question]');
    if (!button) return;
    title.focus({ preventScroll: true });
    ask(button.dataset.question);
  });
  input.addEventListener('input', updateComposer);
  composer.addEventListener('submit', (event) => {
    event.preventDefault();
    const content = input.value.trim();
    if (!content || waiting) return;
    input.value = '';
    updateComposer();
    const action = menuShortcut(content);
    if (action) {
      showView(action.view, action.menu, input);
      return;
    }
    ask(content);
  });

  function adjustViewport() {
    const viewport = window.visualViewport;
    if (!viewport || viewport.scale !== 1) return;
    const keyboard = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
    widget.style.setProperty('--visible-height', `${viewport.height}px`);
    widget.style.setProperty('--keyboard', `${keyboard}px`);
    widget.classList.toggle('keyboard', keyboard > 75);
  }

  window.visualViewport?.addEventListener('resize', adjustViewport);
  window.visualViewport?.addEventListener('scroll', adjustViewport);
  adjustViewport();

  if (document.body) {
    document.body.append(host);
  } else {
    document.addEventListener('DOMContentLoaded', () => document.body.append(host), { once: true });
  }
})();
