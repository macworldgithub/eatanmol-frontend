(function () {
  'use strict';

  const script = document.currentScript;
  if (!script || !script.src || document.querySelector('anmol-chat-widget')) return;

  const endpoint = script.dataset.endpoint && new URL(script.dataset.endpoint, script.src);
  const launcherLabel = 'Chat now';
  const stylesheet = new URL(script.dataset.css || 'iife.css', script.src);
  const contact = { title: 'Contact Anmol', url: 'https://eatanmol.com/contact-us/' };
  const officialHosts = new Set(['eatanmol.com', 'www.eatanmol.com', 'shop-anmol.com', 'anmol.tripleseat.com', 'portal.tripleseat.com']);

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
          <div class="suggestions" aria-label="Suggested questions">
            <button type="button" data-question="What catering menus do you offer?">Catering menus <span aria-hidden="true">↗</span></button>
            <button type="button" data-question="How do I order by tray?">Order by tray <span aria-hidden="true">↗</span></button>
            <button type="button" data-question="How do I get a catering quote for an event?">Plan an event <span aria-hidden="true">↗</span></button>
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
          <div class="footer-note"><span>AI assistant</span><a href="https://eatanmol.com/contact-us/" target="_blank" rel="noopener noreferrer">Contact Anmol <span aria-hidden="true">↗</span></a></div>
        </footer>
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
  const transcript = [];
  let waiting = false;
  let errorMessage;

  function setOpen(open) {
    panel.hidden = !open;
    widget.classList.toggle('open', open);
    launcher.setAttribute('aria-expanded', String(open));
    launcher.lastElementChild.textContent = open ? 'Close chat' : launcherLabel;
    if (open) {
      title.focus({ preventScroll: true });
      scrollToLatest();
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

  function appendMessage(role, content, links = []) {
    const row = document.createElement('div');
    row.className = `message ${role}`;
    const attribution = document.createElement('span');
    attribution.className = 'visually-hidden';
    attribution.textContent = role === 'user' ? 'You: ' : 'EatAnmol Assistant: ';
    const text = document.createElement('p');
    text.textContent = content;
    row.append(attribution, text);
    const actions = links.slice(0, 3).map(officialLink).filter(Boolean);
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
  suggestions.addEventListener('click', (event) => {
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
