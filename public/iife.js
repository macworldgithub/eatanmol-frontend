(function () {
  'use strict';

  const script = document.currentScript;
  if (!script || !script.src || document.querySelector('anmol-chat-widget')) return;

  const endpoint = script.dataset.endpoint && new URL(script.dataset.endpoint, script.src);
  const launcherLabel = 'Chat now';
  const stylesheet = new URL(script.dataset.css || 'iife.css', script.src);
  const contact = { title: 'Contact Anmol', url: 'https://eatanmol.com/contact-us/' };
  const site = 'https://eatanmol.com';
  const menuHub = `${site}/catering/menu/`;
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
    { group: 'Menu by Cuisine', entries: [
      ['pakistani', 'Pakistani Menu', /pakistani/],
      ['indian', 'Indian Menu', /\bindian\b/],
      ['middle-eastern', 'Middle Eastern Menu', /middle.east/],
      ['indo-chinese', 'Indo-Chinese Menu', /indo.chinese/],
      ['continental', 'Continental Menu', /continental/],
      ['fusion', 'Fusion Menu', /fusion/]
    ] },
    { group: 'Menu by Occasion', entries: [] },
    { group: 'Menu by Course', entries: [
      ['action-station', 'Action Station', /action.station/],
      ['butler-passed', 'Butler Passed', /butt?ler.passed/],
      ['display-style', 'Display Style', /display/],
      ['family-style', 'Family Style', /family.style/],
      ['buffet-style', 'Buffet Style Menu', /buffet/],
      ['plated-style', 'Plated Style Menu', /plated/]
    ] },
    { group: 'Other Menus', entries: [
      ['trays', 'Order by Tray', /tray/],
      ['iftar', 'Iftar Menu', /iftar/],
      ['full-service', 'Full Service Menu', /full.service|events.menu/]
    ] }
  ];

  const host = document.createElement('anmol-chat-widget');
  host.hidden = true;
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <div class="widget">
      <section class="panel" id="anmol-panel" role="dialog" aria-labelledby="anmol-title" hidden>
        <header class="header">
          <img class="brand-logo" width="278" height="100" alt="">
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
            <button type="button" data-question="What partner venues does Anmol list?">Find a venue <span aria-hidden="true">→</span></button>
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
            <button type="button" data-view="contact">Contact Anmol</button>
          </div>
        </footer>
        <section class="feature" aria-labelledby="feature-title" hidden>
          <div class="feature-header">
            <button type="button" class="back" data-view="chat"><span aria-hidden="true">←</span> <span>Chat</span></button>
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
          <div class="menu-document" hidden></div>
          <div class="contact-card" hidden>
            <p>Anmol Catering &amp; Events</p>
            <a href="tel:+18334626665">(833) 462-6665</a>
            <a href="mailto:info@eatanmol.com">info@eatanmol.com</a>
            <p>1550 Illinois Rte 59, Suite 170<br>Naperville, IL 60563</p>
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

  root.querySelector('.brand-logo').src = new URL('eat-anmol-logo.png', script.src).href;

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
  const back = root.querySelector('.back');
  const menuBrowser = root.querySelector('.menu-browser');
  const menuGroups = root.querySelector('.menu-groups');
  const menuScroll = root.querySelector('.menu-scroll');
  const menuDocument = root.querySelector('.menu-document');
  const contactCard = root.querySelector('.contact-card');
  const formPanels = Object.fromEntries([...root.querySelectorAll('[data-form]')].map(panel => [panel.dataset.form, panel]));
  const transcript = [];
  let waiting = false;
  let errorMessage;
  let activeView = 'chat';
  let selectedGroup = 0;
  let openDocument;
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

  function renderMenus(index) {
    for (const [i, button] of Array.from(menuGroups.children).entries()) {
      button.setAttribute('aria-pressed', String(i === index));
    }
    selectedGroup = index;
    const { entries } = menus[index];
    if (!entries.length) {
      const note = document.createElement('p');
      note.className = 'menu-note';
      note.textContent = 'Occasion menus are coming soon on the Eat Anmol website.';
      menuScroll.replaceChildren(note);
      return;
    }
    const list = document.createElement('div');
    list.className = 'menu-list';
    for (const entry of entries) {
      const [id, name] = entry;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'menu-card';
      const arrow = document.createElement('span');
      arrow.textContent = '→';
      arrow.setAttribute('aria-hidden', 'true');
      card.append(name, arrow);
      card.addEventListener('click', () => showView(id === 'trays' ? 'trays' : 'menu-document', { group: index, entry }, card));
      list.append(card);
    }
    menuScroll.replaceChildren(list);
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
    info.append(note);
    const frame = document.createElement('iframe');
    frame.title = `${form.title} form by Tripleseat`;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('sandbox', 'allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    frame.src = form.url;
    container.append(info, frame);
  }

  function showView(view, menu, trigger) {
    if (activeView === 'chat' && view !== 'chat') returnFocus = trigger;
    const fromCatalog = activeView === 'menus';
    if (activeView === 'menu-document' && view !== activeView) {
      openDocument?.remove();
      openDocument = undefined;
    }
    activeView = view;
    const showChat = view === 'chat';
    const showMenuDocument = view === 'menu-document';
    panel.classList.toggle('feature-open', !showChat);
    body.hidden = footer.hidden = !showChat;
    feature.hidden = showChat;
    menuBrowser.hidden = view !== 'menus';
    menuDocument.hidden = !showMenuDocument;
    contactCard.hidden = view !== 'contact';
    back.dataset.view = showMenuDocument ? 'menus' : 'chat';
    back.lastElementChild.textContent = showMenuDocument ? 'Menus' : 'Chat';
    for (const [name, container] of Object.entries(formPanels)) container.hidden = name !== view;

    if (showChat) {
      (returnFocus?.isConnected ? returnFocus : title).focus({ preventScroll: true });
      return;
    }
    if (showMenuDocument) {
      const [id, name] = menu.entry;
      featureTitle.textContent = name;
      if (!fromCatalog) renderMenus(menu.group);
      const viewer = new URL('menu-viewer.html', script.src);
      viewer.searchParams.set('menu', id);
      if (Number.isSafeInteger(menu.page) && menu.page > 0) viewer.searchParams.set('page', String(menu.page));
      const frame = document.createElement('iframe');
      frame.title = `${name} PDF viewer`;
      frame.src = viewer.href;
      menuDocument.append(frame);
      openDocument = frame;
    } else if (view === 'menus') {
      featureTitle.textContent = 'Catering menus';
      if (menu || !menuScroll.hasChildNodes()) renderMenus(menu?.group ?? selectedGroup);
    } else if (view === 'contact') {
      featureTitle.textContent = 'Contact Anmol';
    } else {
      featureTitle.textContent = forms[view].title;
      mountForm(view);
    }
    featureTitle.focus({ preventScroll: true });
  }

  function viewForLink(link) {
    for (const [group, { entries }] of menus.entries()) {
      const entry = entries.find(([id]) => id !== 'trays' && id === link.menuId);
      if (entry) return { view: 'menu-document', menu: { group, entry, page: link.page } };
    }
    let url;
    try {
      url = new URL(link.url);
    } catch {
      return null;
    }
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    for (const [view, form] of Object.entries(forms)) {
      if (url.href === form.url || (view === 'trays' && url.href === `${site}/catering/order-by-tray/`)) return { view };
    }
    if (url.href === contact.url) return { view: 'contact' };
    if (!['eatanmol.com', 'www.eatanmol.com'].includes(url.hostname)) return null;
    const isMenuLink = url.href.startsWith(menuHub) || /menu|iftar|\.pdf$/i.test(url.pathname);
    if (!isMenuLink) return null;
    for (const [group, { entries }] of menus.entries()) {
      const entry = entries.find(([id, , aliases]) => id !== 'trays' && aliases.test(`${url.pathname.toLowerCase()} ${link.title.toLowerCase()}`));
      if (entry) return { view: 'menu-document', menu: { group, entry } };
    }
    return url.href.startsWith(menuHub) ? { view: 'menus' } : null;
  }

  function chatAction(link) {
    if (!link || typeof link.title !== 'string') return null;
    const target = viewForLink(link);
    if (!target) return null;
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
    const menuName = value => value.replace(/-/g, ' ').replace(/\b(?:catering|menus?|style)\b/g, '').replace(/\bstations\b/g, 'station').replace(/\s+/g, ' ').trim();
    for (const [group, { entries }] of menus.entries()) {
      const entry = entries.find(([id, name]) => id !== 'trays' && /\bmenus?$/.test(request) && menuName(name.toLowerCase()) === menuName(request));
      if (entry) return { view: 'menu-document', menu: { group, entry } };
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
