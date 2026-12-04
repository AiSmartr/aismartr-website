/* The live squid: a chat agent on every page. It answers from the site, opens the booking
   calendar inside the chat, and can pass a lead to Derek. The conversation lives in the tab
   (sessionStorage), so it follows the reader from page to page. */
(function () {
  var ENDPOINT = window.AI_AGENT_URL || 'https://agent.aismartr.com/chat';
  var CAL_LINK = 'derek-moore-4gqft7/30min';
  var KEY = 'ai-squid-chat';
  var page = location.pathname.split('/').pop() || 'index.html';
  var track = function (n, p) { if (window.aiTrack) window.aiTrack(n, p); };
  var GREETING = "Hi, I'm the AI Smartr squid. Ask me what we build, how a first project works, or what AI could take off your team's plate. When you're ready, I can put a call on Derek's calendar right here.";
  var CHIPS = ['What do you build?', 'How does a first build work?', 'Book a call'];

  var state = { messages: [], log: [] }; // messages: API history; log: what the reader sees
  try { var saved = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (saved && Array.isArray(saved.messages)) state = saved; } catch (e) {}
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  /* ---- markup ---- */
  var launcher = document.createElement('button');
  launcher.type = 'button'; launcher.className = 'sq-launch';
  launcher.setAttribute('aria-haspopup', 'dialog'); launcher.setAttribute('aria-expanded', 'false');
  launcher.innerHTML = '<img src="squid-tap-sketch.webp" width="320" height="552" alt="" loading="lazy" decoding="async"><span>Ask the squid</span>';

  var panel = document.createElement('section');
  panel.className = 'sq-panel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Chat with the AI Smartr squid');
  panel.innerHTML =
    '<header class="sq-head"><img src="squid-tap-sketch.webp" width="320" height="552" alt="" decoding="async">' +
    '<div><p class="sq-title">AI Smartr</p><p class="sq-sub"><i></i>Live agent. Answers in seconds.</p></div>' +
    '<button type="button" class="sq-x" aria-label="Close chat">&times;</button></header>' +
    '<div class="sq-log" aria-live="polite"></div>' +
    '<div class="sq-chips"></div>' +
    '<form class="sq-form"><label class="sq-sr" for="sq-in">Your message</label>' +
    '<textarea id="sq-in" rows="1" maxlength="1200" placeholder="Ask about your workflow..." autocomplete="off"></textarea>' +
    '<button type="submit" class="sq-send" aria-label="Send">&rarr;</button></form>' +
    '<p class="sq-fine">AI agent. It can make mistakes, so Derek confirms details on the call.</p>';
  document.body.appendChild(launcher); document.body.appendChild(panel);

  var log = panel.querySelector('.sq-log'), chips = panel.querySelector('.sq-chips');
  var form = panel.querySelector('.sq-form'), input = panel.querySelector('textarea'), sendBtn = panel.querySelector('.sq-send');
  var busy = false, calN = 0;

  /* ---- rendering ---- */
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function okUrl(u) { return /^https:\/\/(www\.)?aismartr\.com(\/[\w\-.\/#?=&]*)?$/.test(u) || /^[a-z0-9-]+\.html(#[\w-]+)?$/.test(u); }
  function md(s) {
    return esc(s.trim().replace(/[–—]/g, ', '))
      .replace(/\[([^\]]{1,80})\]\(([^)\s]{1,200})\)/g, function (m, t, u) { return okUrl(u) ? '<a href="' + u + '">' + t + '</a>' : t; })
      .replace(/\*\*([^*]{1,120})\*\*/g, '<strong>$1</strong>')
      .split(/\n{2,}/).map(function (p) { return '<p>' + p.replace(/\n/g, '<br>') + '</p>'; }).join('');
  }
  function bubble(who, text) {
    var d = document.createElement('div'); d.className = 'sq-msg sq-' + who;
    d.innerHTML = who === 'me' ? '<p>' + esc(text) + '</p>' : md(text);
    log.appendChild(d); scroll(); return d;
  }
  function scroll() { log.scrollTop = log.scrollHeight; }
  function renderChips() {
    chips.innerHTML = '';
    if (state.messages.length) return;
    CHIPS.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = c;
      b.addEventListener('click', function () { send(c); });
      chips.appendChild(b);
    });
  }
  function renderAll() {
    log.innerHTML = ''; bubble('sq', GREETING);
    state.log.forEach(function (e) {
      if (e.cal) { var n = document.createElement('p'); n.className = 'sq-note'; n.textContent = 'The calendar was opened earlier. Say "book a call" to bring it back.'; log.appendChild(n); }
      else bubble(e.who, e.text);
    });
    renderChips();
  }

  /* ---- calendar inside the chat ---- */
  function ensureCal() {
    if (window.Cal) return;
    (function (C, A, L) { var p = function (a, ar) { a.q.push(ar); }; var d = C.document; C.Cal = C.Cal || function () { var cal = C.Cal; var ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement('script')).src = A; cal.loaded = true; } if (ar[0] === L) { var api = function () { p(api, arguments); }; var namespace = ar[1]; api.q = api.q || []; if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, 'https://app.cal.com/embed/embed.js', 'init');
  }
  function showCal(notes) {
    ensureCal();
    var ns = 'squid' + (++calN), id = 'sq-cal-' + calN;
    var box = document.createElement('div'); box.className = 'sq-cal'; box.id = id;
    log.appendChild(box); panel.classList.add('sq-wide');
    window.Cal('init', ns, { origin: 'https://cal.com' });
    var api = window.Cal.ns[ns];
    api('inline', { elementOrSelector: '#' + id, calLink: CAL_LINK, layout: 'month_view', config: { layout: 'month_view', notes: notes } });
    api('ui', { theme: 'light', hideEventTypeDetails: true, layout: 'month_view', cssVarsPerTheme: { light: {
      'cal-bg': '#F5EFE3', 'cal-bg-muted': '#EDE5D4', 'cal-bg-emphasis': '#E3D9C6', 'cal-bg-subtle': '#EDE5D4', 'cal-bg-inverted': '#1F1A14',
      'cal-border': '#E3D9C6', 'cal-border-emphasis': '#B8862B', 'cal-border-subtle': '#E3D9C6', 'cal-border-booker': '#E3D9C6',
      'cal-text': '#1F1A14', 'cal-text-emphasis': '#1F1A14', 'cal-text-subtle': '#4A4237', 'cal-text-inverted': '#F5EFE3',
      'cal-brand': '#B8862B', 'cal-brand-emphasis': '#8C6418', 'cal-brand-text': '#1F1A14' } } });
    api('on', { action: 'bookingSuccessful', callback: function () { track('generate_lead', { method: 'squid', page: page }); } });
    state.log.push({ cal: true }); save();
    track('squid_booking_shown', { page: page });
    setTimeout(function () { box.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60);
  }

  /* ---- talking to the agent ---- */
  function fail(why) {
    var d = bubble('sq', why === 'busy'
      ? "I'm getting a lot of questions right now. You can still grab a time with Derek directly."
      : "I lost my connection for a second. You can try again, or grab a time with Derek directly.");
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sq-fallback'; b.textContent = 'Open the calendar';
    b.addEventListener('click', function () { showCal('From the website chat (' + page + '): the visitor asked to book.'); });
    d.appendChild(b);
  }
  function send(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    busy = true; sendBtn.disabled = true; chips.innerHTML = '';
    bubble('me', text);
    var outgoing = state.messages.concat([{ role: 'user', content: text }]);
    track('squid_message', { page: page, turn: outgoing.filter(function (m) { return typeof m.content === 'string'; }).length });
    var reply = bubble('sq', ''); reply.classList.add('sq-typing');
    var acc = '', doneMsgs = null, errored = false, logMark = state.log.length;

    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page: page, messages: outgoing }) })
      .then(function (r) {
        if (!r.ok || !r.body) { errored = true; return fail(r.status === 429 ? 'busy' : 'failed'); }
        var reader = r.body.getReader(), dec = new TextDecoder(), buf = '';
        function handle(ev, data) {
          if (ev === 'text') { acc += data.t; reply.classList.remove('sq-typing'); reply.innerHTML = md(acc); scroll(); }
          else if (ev === 'booking') showCal(data.notes);
          else if (ev === 'lead') track('generate_lead', { method: 'squid_email', page: page });
          else if (ev === 'done') doneMsgs = data.messages;
          else if (ev === 'error') { errored = true; fail(data.error); }
        }
        function pump() {
          return reader.read().then(function (x) {
            if (x.done) return;
            buf += dec.decode(x.value, { stream: true });
            var parts = buf.split('\n\n'); buf = parts.pop();
            parts.forEach(function (p) {
              var ev = (p.match(/^event: (.*)$/m) || [])[1], data = (p.match(/^data: (.*)$/m) || [])[1];
              if (ev && data) { try { handle(ev, JSON.parse(data)); } catch (e) {} }
            });
            return pump();
          });
        }
        return pump();
      })
      .catch(function () { errored = true; fail('failed'); })
      .then(function () {
        reply.classList.remove('sq-typing');
        if (!acc.trim()) reply.remove();
        if (doneMsgs && !errored) {
          state.messages = doneMsgs;
          state.log.splice(logMark, 0, { who: 'me', text: text });
          if (acc.trim()) state.log.push({ who: 'sq', text: acc.trim() });
        }
        save(); busy = false; sendBtn.disabled = false; input.focus();
      });
  }

  /* ---- open / close ---- */
  var lastFocus = null;
  function open(from) {
    if (!panel.hidden) return;
    lastFocus = document.activeElement;
    panel.hidden = false; launcher.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('sq-open');
    if (!log.childNodes.length) renderAll();
    track('squid_open', { page: page, from: from || 'launcher', resumed: state.messages.length > 0 });
    setTimeout(function () { input.focus(); scroll(); }, 30);
  }
  function close() {
    panel.hidden = true; launcher.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('sq-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  window.aiOpenSquid = open;
  launcher.addEventListener('click', function () { panel.hidden ? open('launcher') : close(); });
  panel.querySelector('.sq-x').addEventListener('click', close);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var t = input.value; input.value = ''; input.style.height = ''; send(t); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); } });
  input.addEventListener('input', function () { input.style.height = ''; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; });

  /* "Start My 48-Hour Demo" buttons start the demo request in the chat (without the chat, the link goes to the contact page) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-demo]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    track('demo_click', { page: page });
    open('demo');
    if (!busy) send("I'd like the 48-hour demo.");
  });

  /* the hero squid on the home page is the agent too */
  var hero = document.querySelector('.pp-squid');
  if (hero) {
    hero.classList.add('sq-live'); hero.setAttribute('role', 'button'); hero.setAttribute('tabindex', '0');
    hero.setAttribute('title', 'Ask the squid');
    hero.addEventListener('click', function () { open('hero'); });
    hero.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('hero'); } });
  }
})();
