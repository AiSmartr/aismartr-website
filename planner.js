/* Paper to Pipeline planner: a short worksheet that ends in the booking calendar.
   Works on every page. It knows the page it is on (industry, topic), pre-fills what the reader already told us,
   and places one question inside articles and industry pages so answering it starts the worksheet. */
(function () {
  if (typeof HTMLDialogElement !== 'function') return;
  var track = function (n, p) { if (window.aiTrack) window.aiTrack(n, p); };
  var CAL_LINK = 'derek-moore-4gqft7/30min';
  var page = location.pathname.split('/').pop() || 'index.html';
  var SHEET_URL = (window.AI_AGENT_URL || 'https://agent.aismartr.com/chat').replace(/\/chat$/, '/worksheet');

  var SERVICES = [
    { label: 'Workflow Automation', desc: 'We map your process, find the waste, and build pipelines that handle the repetitive work.' },
    { label: 'AI Agents', desc: 'Agents for support, sales and marketing, finance and back office, and IT operations. Built for real estate, finance, legal, and professional services firms.' },
    { label: 'Integrations', desc: "HubSpot, Salesforce, Gmail, Slack, Notion, Monday. We connect AI to what you're already using." },
    { label: 'AI Apps', desc: 'Internal dashboards, client portals, document generators, reporting tools. We build it.' },
    { label: 'Fine-Tuned Models', desc: 'Generic AI gives generic results. We train models on your data so the output sounds like your business.' }
  ];
  var OFFERS = [
    { label: 'Starter Build', desc: 'One workflow, built, tested, and live in about 2 weeks. A clean first win that connects to the tools you already use.' },
    { label: 'Growth Build', desc: 'Three workflows and one AI agent, live in about 4 weeks. Approval gates and audit logging built in.', badge: 'Most Popular' },
    { label: 'Retainers', desc: 'Monitoring, optimization, and new builds every month on a flat fee, so your agents keep getting better.' },
    { label: 'White Glove', desc: 'Multi-department rollouts, scoped on a call. We embed with your team and own the result.' },
    { label: 'Not sure yet', desc: 'Help me pick on the call.' }
  ];
  var PAINS = {
    'Workflow Automation': ['Re-keying data between systems', 'Chasing approvals and sign-offs', 'Building the same reports every week', 'Follow-ups that slip through'],
    'AI Agents': ['Answering new leads fast', 'The same client questions, again', 'Intake and qualifying', 'Scheduling and reminders'],
    'Integrations': ["Tools that don't talk to each other", 'Copy and paste between apps', 'Duplicate or messy records', 'No single view of a client'],
    'AI Apps': ['A spreadsheet that runs the business', 'A clunky internal tool', 'Clients who need a self-serve portal', 'Approvals buried in email'],
    'Fine-Tuned Models': ['Drafts that need to sound like us', 'Sorting and labeling documents', 'Pulling data out of files', 'Answers grounded in our own documents']
  };

  /* one question per topic, asked inside the article. Each answer pre-fills the worksheet. */
  var TOPICS = {
    leads: { industry: 'Real estate', service: 'AI Agents', q: 'How fast does a new lead hear back from you today?',
      a: [['Under 5 minutes'], ['Within the hour', 'Answering new leads fast'], ['Same day', 'Answering new leads fast'], ['Next day or later', 'Answering new leads fast']] },
    finance: { industry: 'Finance', service: 'Workflow Automation', q: 'How do invoices get into your system today?',
      a: [['Typed in by hand', 'Re-keying data between systems'], ['Some of it is automated', 'Chasing approvals and sign-offs'], ['Mostly automated, but approvals stall', 'Chasing approvals and sign-offs']] },
    legal: { industry: 'Legal', service: 'AI Agents', q: 'How does a new client inquiry reach an attorney today?',
      a: [['Phone and email, sorted by hand', 'Intake and qualifying'], ['An intake form someone reviews', 'Intake and qualifying'], ['A system that routes it', 'Scheduling and reminders']] },
    proserv: { industry: 'Professional services', service: 'Workflow Automation', q: "Where do your team's unbilled hours go?",
      a: [['Admin and follow-ups', 'Follow-ups that slip through'], ['Client intake and onboarding', 'Re-keying data between systems'], ['Reports and status updates', 'Building the same reports every week'], ['Not sure, they just disappear']] },
    stack: { service: 'Integrations', q: "How many tools does one client's information pass through?",
      a: [['2 or 3'], ['4 to 6', "Tools that don't talk to each other"], ['More than 6', 'Copy and paste between apps'], ['Lost count', 'No single view of a client']] },
    models: { service: 'Fine-Tuned Models', q: 'Does generic AI sound like your firm?',
      a: [["Yes, it's fine"], ['Close, but we edit a lot', 'Drafts that need to sound like us'], ['No, we rewrite most of it', 'Drafts that need to sound like us']] },
    start: { q: "What's kept you from trying an agent so far?",
      a: [['Not sure where to start'], ['Worried about data and security'], ['No time to set it up'], ["Tried one, it didn't stick"]] }
  };
  var CAT = { 'Real Estate': 'leads', 'Finance': 'finance', 'Legal': 'legal', 'Professional Services': 'proserv', 'Integrations': 'stack', 'AI Models': 'models' };
  var PAGES = { 'ai-agents-for-real-estate.html': 'leads', 'ai-agents-for-finance.html': 'finance', 'ai-agents-for-legal.html': 'legal', 'ai-agents-for-professional-services.html': 'proserv' };
  var catEl = document.querySelector('.post-hero .post-cat');
  var topicKey = PAGES[page] || (catEl ? (CAT[catEl.textContent.trim()] || 'start') : null);
  var topic = topicKey ? TOPICS[topicKey] : null;

  var STEPS = [
    { key: 'service', q: 'What do you want to fix first?', hint: 'Pick the one that would help most. We can cover the rest on the call.', type: 'one', opts: function () { return SERVICES; } },
    { key: 'industry', q: 'What kind of firm are you?', type: 'one', opts: function () { return [{ label: 'Real estate' }, { label: 'Finance' }, { label: 'Legal' }, { label: 'Professional services' }, { label: 'Something else' }]; } },
    { key: 'pains', q: 'Where does the time go today?', hint: 'Pick any that sound familiar.', type: 'many', opts: function (a) { return (PAINS[a.service] || PAINS['Workflow Automation']).map(function (l) { return { label: l }; }); }, other: true },
    { key: 'team', q: 'How many people work at your firm?', type: 'one', opts: function () { return [{ label: 'Under 50' }, { label: '50 to 250' }, { label: '251 to 1,000' }, { label: 'More than 1,000' }]; } },
    { key: 'offer', q: 'Pick your starting point.', hint: 'You get a clear price on the call before you commit to anything.', type: 'one', opts: function () { return OFFERS; } },
    { key: 'book', q: 'Book your complimentary 30 minutes.', type: 'book' }
  ];
  var NOTE = { ctx: 'From the article', service: 'Wants to fix first', industry: 'Firm', pains: 'Time goes to', team: 'Team size', offer: 'Starting point' };
  var STEP_OF = { service: 0, industry: 1, pains: 2, team: 3, offer: 4 };

  /* ---------- dialog (built once, shared by every page) ---------- */
  var dlg = document.getElementById('planner');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'planner'; dlg.className = 'pl'; dlg.setAttribute('aria-labelledby', 'pl-title');
    dlg.innerHTML = '<div class="pl-sheet"><header class="pl-head"><span class="pl-title" id="pl-title">Your first-agent worksheet</span><span class="pl-count" aria-live="polite"></span>' +
      '<button type="button" class="pl-close" aria-label="Close the worksheet">Close</button><span class="pl-progress" aria-hidden="true"><i></i></span></header>' +
      '<div class="pl-main"><aside class="pl-side" aria-label="Your answers so far"><p class="pl-side-h">Notes for the call</p><ul class="pl-notes"></ul>' +
      '<button type="button" class="pl-side-mail">Email me this as a PDF</button>' +
      '<img class="pl-squid" src="squid-phone-sketch.webp" width="320" height="612" alt="" loading="lazy" decoding="async"></aside><div class="pl-body"></div></div>' +
      '<footer class="pl-foot"><button type="button" class="pl-back">Back</button><button type="button" class="pl-next pp-btn">Next</button></footer></div>';
    document.body.appendChild(dlg);
  }
  var A = {}, i = 0, calReady = false, dirty = false;
  var body = dlg.querySelector('.pl-body'), notes = dlg.querySelector('.pl-notes'), bar = dlg.querySelector('.pl-progress i');
  var count = dlg.querySelector('.pl-count'), back = dlg.querySelector('.pl-back'), next = dlg.querySelector('.pl-next');
  var CHECK = '<svg class="pl-check" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="1.5" pathLength="1"/><path d="M7 12.5l3.2 3.2L17.5 8" pathLength="1"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function chosen(step, label) { var v = A[step.key]; return step.type === 'many' ? (v || []).indexOf(label) > -1 : v === label; }
  function filled(k) { var v = A[k]; return !!v && (!v.join || v.length > 0); }

  function renderNotes() {
    var html = '';
    Object.keys(NOTE).forEach(function (k) {
      if (!filled(k)) return;
      var go = STEP_OF[k] != null ? ' data-go="' + STEP_OF[k] + '"' : ' disabled';
      html += '<li><button type="button"' + go + '><span>' + NOTE[k] + '</span>' + esc(A[k].join ? A[k].join(', ') : A[k]) + '</button></li>';
    });
    notes.innerHTML = html || '<li class="pl-empty">Your answers show up here.</li>';
  }

  function render(dir) {
    var s = STEPS[i];
    count.textContent = 'Step ' + (i + 1) + ' of ' + STEPS.length;
    bar.style.transform = 'scaleX(' + ((i + 1) / STEPS.length) + ')';
    back.hidden = i === 0;
    var h = '<div class="pl-step ' + (dir < 0 ? 'from-left' : '') + '"><h2 class="pl-q" tabindex="-1">' + s.q + '</h2>' + (s.hint ? '<p class="pl-hint">' + s.hint + '</p>' : '');
    if (s.type === 'book') {
      h += '<form class="pl-mail" novalidate><p class="pl-mail-h">Not ready to book? Get this worksheet as a PDF.</p>' +
        '<div class="pl-mail-row"><input type="text" name="name" maxlength="80" autocomplete="given-name" placeholder="First name (optional)" aria-label="First name (optional)">' +
        '<input type="email" name="email" maxlength="200" autocomplete="email" required placeholder="Work email" aria-label="Work email">' +
        '<button type="submit" class="pp-btn">Email me the PDF</button></div>' +
        '<label class="pl-optin"><input type="checkbox" name="optin"> Send me occasional notes on AI for firms like mine.</label>' +
        '<p class="pl-mail-msg" aria-live="polite"></p></form>' +
        '<p class="pl-hint">Or pick a time that works. Your answers are already in the booking notes, so the call starts where you left off.</p><div id="cal-plan" class="pl-cal"></div>';
      next.hidden = true;
    } else {
      var opts = s.opts(A);
      h += '<div class="pl-opts" role="group" aria-label="' + esc(s.q) + '">';
      opts.forEach(function (o) {
        h += '<button type="button" class="pl-opt" aria-pressed="' + chosen(s, o.label) + '" data-v="' + esc(o.label) + '">' + CHECK +
          '<span class="pl-opt-t">' + esc(o.label) + (o.badge ? ' <em>' + esc(o.badge) + '</em>' : '') + '</span>' + (o.desc ? '<span class="pl-opt-d">' + esc(o.desc) + '</span>' : '') + '</button>';
      });
      h += '</div>';
      if (s.other) h += '<label class="pl-other">Anything else? <input type="text" maxlength="160" value="' + esc(A.other || '') + '" placeholder="A few words is plenty"></label>';
      next.hidden = s.type === 'one' && !A[s.key];
      next.disabled = s.type === 'many' && !(A.pains || []).length && !A.other;
    }
    body.innerHTML = h + '</div>';
    renderNotes();
    var qh = body.querySelector('.pl-q'); if (qh) qh.focus({ preventScroll: true });
    body.scrollTop = 0;
    if (s.type === 'book') book();
  }

  function firstOpen(from) { for (var k = from || 0; k < STEPS.length; k++) { if (STEPS[k].type === 'book' || !filled(STEPS[k].key)) return k; } return STEPS.length - 1; }
  function go(n, dir) { i = Math.max(0, Math.min(STEPS.length - 1, n)); render(dir || 1); track('planner_step', { step: STEPS[i].key, page: page }); }
  /* skip steps the reader already answered; after they go back to edit, walk forward one step at a time */
  function advance() { go(dirty ? i + 1 : firstOpen(i + 1)); }

  body.addEventListener('click', function (e) {
    var b = e.target.closest('.pl-opt'); if (!b) return;
    var s = STEPS[i], v = b.dataset.v;
    if (s.type === 'many') {
      var arr = A.pains || (A.pains = []), k = arr.indexOf(v);
      if (k > -1) arr.splice(k, 1); else arr.push(v);
      b.setAttribute('aria-pressed', k < 0);
      next.disabled = !arr.length && !A.other;
      renderNotes();
    } else {
      if (s.key === 'service' && A.service !== v) A.pains = [];
      A[s.key] = v;
      body.querySelectorAll('.pl-opt').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      renderNotes();
      setTimeout(advance, 420);
    }
  });
  body.addEventListener('input', function (e) { if (e.target.matches('.pl-other input')) { A.other = e.target.value.trim(); next.disabled = !(A.pains || []).length && !A.other; } });
  body.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('.pl-other input') && !next.disabled) advance(); });
  body.addEventListener('submit', function (e) {
    var f = e.target.closest('.pl-mail'); if (!f) return;
    e.preventDefault();
    var msg = f.querySelector('.pl-mail-msg'), btn = f.querySelector('button'), em = f.elements.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em)) { msg.textContent = 'That email looks off. Mind checking it?'; f.elements.email.focus(); return; }
    btn.disabled = true; msg.textContent = 'Sending...';
    fetch(SHEET_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em, name: f.elements.name.value.trim(), optin: f.elements.optin.checked, answers: A, page: page }) })
      .then(function (r) {
        if (r.ok) {
          f.innerHTML = '<p class="pl-mail-h">Sent. Your worksheet is on its way to ' + esc(em) + '.</p><p class="pl-mail-msg">Check your inbox (and spam, just in case). You can still book a time below.</p>';
          track('generate_lead', { method: 'worksheet', page: page, service: A.service || '' });
        } else { btn.disabled = false; msg.textContent = r.status === 429 ? "We've hit today's limit for PDFs. Book a time below and we'll bring it to the call." : "That didn't send. Try again, or book a time below."; }
      })
      .catch(function () { btn.disabled = false; msg.textContent = "That didn't send. Try again, or book a time below."; });
  });
  var sideMail = dlg.querySelector('.pl-side-mail');
  if (sideMail) sideMail.addEventListener('click', function () {
    go(STEPS.length - 1);
    var em = body.querySelector('.pl-mail input[name=email]'); if (em) em.focus();
    track('worksheet_pdf_click', { page: page });
  });
  notes.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) { dirty = true; go(+b.dataset.go, -1); } });
  back.addEventListener('click', function () { dirty = true; go(i - 1, -1); });
  next.addEventListener('click', advance);
  dlg.querySelector('.pl-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('pl-open'); });

  function noteText() {
    var out = ['From the website planner (' + page + '):'];
    Object.keys(NOTE).forEach(function (k) { if (filled(k)) out.push(NOTE[k] + ': ' + (A[k].join ? A[k].join(', ') : A[k])); });
    if (A.other) out.push('Also: ' + A.other);
    return out.join('\n');
  }

  /* Cal.com loader for pages that don't embed a calendar themselves */
  function ensureCal() {
    if (window.Cal) return;
    (function (C, Aa, L) { var p = function (a, ar) { a.q.push(ar); }; var d = C.document; C.Cal = C.Cal || function () { var cal = C.Cal; var ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement('script')).src = Aa; cal.loaded = true; } if (ar[0] === L) { var api = function () { p(api, arguments); }; var namespace = ar[1]; api.q = api.q || []; typeof namespace === 'string' ? (cal.ns[namespace] = api) && p(api, ar) : p(cal, ar); return; } p(cal, ar); }; })(window, 'https://app.cal.com/embed/embed.js', 'init');
  }
  function book() {
    ensureCal();
    if (!calReady) { window.Cal('init', 'plan', { origin: 'https://cal.com' }); calReady = true; }
    var ns = window.Cal.ns.plan;
    ns('inline', { elementOrSelector: '#cal-plan', calLink: CAL_LINK, layout: 'month_view', config: { layout: 'month_view', notes: noteText() } });
    ns('ui', { theme: 'light', hideEventTypeDetails: true, layout: 'month_view', cssVarsPerTheme: { light: {
      'cal-bg': '#F5EFE3', 'cal-bg-muted': '#EDE5D4', 'cal-bg-emphasis': '#E3D9C6', 'cal-bg-subtle': '#EDE5D4', 'cal-bg-inverted': '#1F1A14',
      'cal-border': '#E3D9C6', 'cal-border-emphasis': '#B8862B', 'cal-border-subtle': '#E3D9C6', 'cal-border-booker': '#E3D9C6',
      'cal-text': '#1F1A14', 'cal-text-emphasis': '#1F1A14', 'cal-text-subtle': '#4A4237', 'cal-text-inverted': '#F5EFE3',
      'cal-brand': '#B8862B', 'cal-brand-emphasis': '#8C6418', 'cal-brand-text': '#1F1A14' } } });
    ns('on', { action: 'bookingSuccessful', callback: function () { track('generate_lead', { method: 'planner', page: page, service: A.service || '', offer: A.offer || '' }); } });
  }

  /* open with whatever we already know: the page's topic, plus anything passed in */
  function open(preset) {
    preset = preset || {};
    A = {}; dirty = false;
    if (topic) { if (topic.industry) A.industry = topic.industry; if (topic.service) A.service = topic.service; }
    ['service', 'industry', 'offer', 'ctx'].forEach(function (k) { if (preset[k]) A[k] = preset[k]; });
    if (preset.pain) A.pains = [preset.pain];
    document.documentElement.classList.add('pl-open');
    dlg.showModal();
    track('planner_open', { from: preset.from || 'cta', page: page, service: A.service || '', offer: A.offer || '' });
    i = firstOpen(0); render(1);
  }
  window.aiOpenPlanner = open;

  /* home page: service rows and starting-point cards start the worksheet */
  document.querySelectorAll('.service-row').forEach(function (r) {
    var name = r.querySelector('.service-name').textContent.trim();
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pp-plan'; b.textContent = 'Start here';
    b.setAttribute('aria-label', 'Start here: ' + name);
    r.appendChild(b); r.classList.add('is-plannable');
    r.addEventListener('click', function (e) { if (e.target.closest('a')) return; open({ service: name, from: 'service' }); });
  });
  document.querySelectorAll('#offers .ind-card').forEach(function (c) {
    var name = c.querySelector('h3').textContent.trim();
    c.classList.add('is-plannable'); c.tabIndex = 0; c.setAttribute('role', 'button');
    var go2 = function () { open({ offer: name, from: 'offer' }); };
    c.addEventListener('click', go2);
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go2(); } });
  });

  /* services page: "Start with ..." buttons open the worksheet with that service picked */
  document.querySelectorAll('[data-plan-service]').forEach(function (b) {
    b.addEventListener('click', function () { open({ service: b.getAttribute('data-plan-service'), from: 'service_glance' }); });
  });

  /* booking links on every page open the worksheet (the contact page keeps its own calendar; footer links stay plain) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.hasAttribute('data-demo') || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var href = a.getAttribute('href');
    var isBook = href === '#book' || (page !== 'contact.html' && /^contact\.html(#.*)?$/.test(href) && !a.closest('.footer'));
    if (!isBook) return;
    e.preventDefault(); e.stopPropagation();
    open({ from: a.closest('.nav') ? 'nav' : 'cta' });
  }, true);

  /* one question inside the reading: posts get it before their third section, industry pages after the short answer */
  if (topic) {
    var spot = null, where = 'before';
    var hs = document.querySelectorAll('.post-body > h2');
    if (hs.length >= 3) spot = hs[2];
    else if (hs.length) spot = hs[hs.length - 1];
    else if (document.querySelector('.ind-answer')) { spot = document.querySelector('.ind-answer'); where = 'after'; }
    if (spot) {
      var card = document.createElement('aside');
      card.className = 'pp-ask' + (where === 'after' ? ' in-section' : '');
      card.setAttribute('aria-label', 'Quick question');
      var h = '<span class="pp-ask-tag">One quick question</span><p class="pp-ask-q">' + esc(topic.q) + '</p><div class="pp-ask-opts">';
      topic.a.forEach(function (o, n) { h += '<button type="button" class="pp-ask-opt" aria-pressed="false" data-n="' + n + '">' + CHECK + '<span>' + esc(o[0]) + '</span></button>'; });
      h += '</div><p class="pp-ask-foot">Your answer starts a short worksheet that ends with a complimentary 30-minute call. No email needed.</p>';
      card.innerHTML = h;
      spot.parentNode.insertBefore(card, where === 'before' ? spot : spot.nextSibling);
      card.addEventListener('click', function (e) {
        var b = e.target.closest('.pp-ask-opt'); if (!b) return;
        var o = topic.a[+b.dataset.n];
        card.querySelectorAll('.pp-ask-opt').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        track('inline_answer', { page: page, topic: topicKey, answer: o[0] });
        setTimeout(function () { open({ ctx: topic.q + ' ' + o[0], pain: o[1], from: 'inline_question' }); }, 380);
      });
      if ('IntersectionObserver' in window) {
        var seen = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { track('inline_question_view', { page: page, topic: topicKey }); seen.disconnect(); } }, { threshold: 0.6 });
        seen.observe(card);
      }
    }
  }
})();
