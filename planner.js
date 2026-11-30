/* Paper to Pipeline planner: a short worksheet that ends in the booking calendar.
   Opens from the service rows, the starting-point cards, and every #book link. Answers prefill the Cal.com notes. */
(function () {
  var dlg = document.getElementById('planner');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var track = function (n, p) { if (window.aiTrack) window.aiTrack(n, p); };
  var CAL_LINK = 'derek-moore-4gqft7/30min';

  // services and offers come from the page itself, so the planner always matches the copy
  var services = [].map.call(document.querySelectorAll('.service-row'), function (r) {
    return { label: r.querySelector('.service-name').textContent.trim(), desc: r.querySelector('.service-desc').textContent.trim() };
  });
  var offers = [].map.call(document.querySelectorAll('#offers .ind-card'), function (c) {
    return { label: c.querySelector('h3').textContent.trim(), desc: c.querySelector('p').textContent.trim(), badge: c.querySelector('.ind-badge') ? c.querySelector('.ind-badge').textContent.trim() : '' };
  });
  offers.push({ label: 'Not sure yet', desc: 'Help me pick on the call.' });

  var PAINS = {
    'Workflow Automation': ['Re-keying data between systems', 'Chasing approvals and sign-offs', 'Building the same reports every week', 'Follow-ups that slip through'],
    'AI Agents': ['Answering new leads fast', 'The same client questions, again', 'Intake and qualifying', 'Scheduling and reminders'],
    'Integrations': ["Tools that don't talk to each other", 'Copy and paste between apps', 'Duplicate or messy records', 'No single view of a client'],
    'AI Apps': ['A spreadsheet that runs the business', 'A clunky internal tool', 'Clients who need a self-serve portal', 'Approvals buried in email'],
    'Fine-Tuned Models': ['Drafts that need to sound like us', 'Sorting and labeling documents', 'Pulling data out of files', 'Answers grounded in our own documents']
  };
  var STEPS = [
    { key: 'service', q: 'What do you want to fix first?', hint: 'Pick the one that would help most. We can cover the rest on the call.', type: 'one', opts: function () { return services; } },
    { key: 'industry', q: 'What kind of firm are you?', type: 'one', opts: function () { return [{ label: 'Real estate' }, { label: 'Finance' }, { label: 'Legal' }, { label: 'Professional services' }, { label: 'Something else' }]; } },
    { key: 'pains', q: 'Where does the time go today?', hint: 'Pick any that sound familiar.', type: 'many', opts: function (a) { return (PAINS[a.service] || PAINS['Workflow Automation']).map(function (l) { return { label: l }; }); }, other: true },
    { key: 'team', q: 'How many people would use it?', type: 'one', opts: function () { return [{ label: 'Just me' }, { label: '2 to 10' }, { label: '11 to 50' }, { label: '51 to 200' }, { label: 'More than 200' }]; } },
    { key: 'offer', q: 'Pick your starting point.', hint: 'You get a clear price on the call before you commit to anything.', type: 'one', opts: function () { return offers; } },
    { key: 'book', q: 'Book your free 30 minutes.', type: 'book' }
  ];
  var NOTE = { service: 'Wants to fix first', industry: 'Firm', pains: 'Time goes to', team: 'Team size', offer: 'Starting point' };

  var A = {}, i = 0, calReady = false;
  var body = dlg.querySelector('.pl-body'), notes = dlg.querySelector('.pl-notes'), bar = dlg.querySelector('.pl-progress i');
  var count = dlg.querySelector('.pl-count'), back = dlg.querySelector('.pl-back'), next = dlg.querySelector('.pl-next');
  var CHECK = '<svg class="pl-check" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="1.5" pathLength="1"/><path d="M7 12.5l3.2 3.2L17.5 8" pathLength="1"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function chosen(step, label) { var v = A[step.key]; return step.type === 'many' ? (v || []).indexOf(label) > -1 : v === label; }

  function renderNotes() {
    var html = '';
    Object.keys(NOTE).forEach(function (k, n) {
      var v = A[k]; if (!v || (v.join && !v.length)) return;
      html += '<li><button type="button" data-go="' + n + '"><span>' + NOTE[k] + '</span>' + esc(v.join ? v.join(', ') : v) + '</button></li>';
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
      h += '<p class="pl-hint">Pick a time that works. Your answers are already in the booking notes, so the call starts where you left off.</p><div id="cal-plan" class="pl-cal"></div>';
      next.hidden = true;
    } else {
      var opts = s.opts(A);
      h += '<div class="pl-opts' + (opts.length > 4 ? ' many' : '') + '" role="group" aria-label="' + esc(s.q) + '">';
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

  function go(n, dir) { i = Math.max(0, Math.min(STEPS.length - 1, n)); render(dir || 1); track('planner_step', { step: STEPS[i].key }); }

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
      setTimeout(function () { go(i + 1); }, 420);
    }
  });
  body.addEventListener('input', function (e) { if (e.target.matches('.pl-other input')) { A.other = e.target.value.trim(); next.disabled = !(A.pains || []).length && !A.other; } });
  body.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('.pl-other input') && !next.disabled) go(i + 1); });
  notes.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go, -1); });
  back.addEventListener('click', function () { go(i - 1, -1); });
  next.addEventListener('click', function () { go(i + 1); });
  dlg.querySelector('.pl-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('pl-open'); });

  function noteText() {
    var out = ['From the website planner:'];
    Object.keys(NOTE).forEach(function (k) { var v = A[k]; if (v && (!v.join || v.length)) out.push(NOTE[k] + ': ' + (v.join ? v.join(', ') : v)); });
    if (A.other) out.push('Also: ' + A.other);
    return out.join('\n');
  }

  function book() {
    var el = document.getElementById('cal-plan');
    if (!window.Cal || !el) { el.innerHTML = '<p class="pl-hint">The calendar did not load. <a href="contact.html">Use the contact page</a> and we will reply within one business day.</p>'; return; }
    if (!calReady) { window.Cal('init', 'plan', { origin: 'https://cal.com' }); calReady = true; }
    var ns = window.Cal.ns.plan;
    ns('inline', { elementOrSelector: '#cal-plan', calLink: CAL_LINK, layout: 'month_view', config: { layout: 'month_view', notes: noteText() } });
    ns('ui', { theme: 'light', hideEventTypeDetails: true, layout: 'month_view', cssVarsPerTheme: { light: {
      'cal-bg': '#F5EFE3', 'cal-bg-muted': '#EDE5D4', 'cal-bg-emphasis': '#E3D9C6', 'cal-bg-subtle': '#EDE5D4', 'cal-bg-inverted': '#1F1A14',
      'cal-border': '#E3D9C6', 'cal-border-emphasis': '#B8862B', 'cal-border-subtle': '#E3D9C6', 'cal-border-booker': '#E3D9C6',
      'cal-text': '#1F1A14', 'cal-text-emphasis': '#1F1A14', 'cal-text-subtle': '#4A4237', 'cal-text-inverted': '#F5EFE3',
      'cal-brand': '#B8862B', 'cal-brand-emphasis': '#8C6418', 'cal-brand-text': '#1F1A14' } } });
    ns('on', { action: 'bookingSuccessful', callback: function () { track('generate_lead', { method: 'planner', service: A.service || '', offer: A.offer || '' }); } });
  }

  function open(preset) {
    A = {}; var start = 0;
    if (preset && preset.service) { A.service = preset.service; start = 1; }
    if (preset && preset.offer) { A.offer = preset.offer; }
    document.documentElement.classList.add('pl-open');
    dlg.showModal();
    track('planner_open', { from: preset && preset.from || 'cta', service: A.service || '', offer: A.offer || '' });
    i = start; render(1);
  }
  window.aiOpenPlanner = open;

  // service rows: whole row starts the planner; "Learn more" still goes to the services page
  document.querySelectorAll('.service-row').forEach(function (r, n) {
    var name = services[n].label;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pp-plan'; b.textContent = 'Start here';
    b.setAttribute('aria-label', 'Start here: ' + name);
    r.appendChild(b); r.classList.add('is-plannable');
    r.addEventListener('click', function (e) { if (e.target.closest('a')) return; open({ service: name, from: 'service' }); });
  });
  // starting-point cards: pick one, then answer the rest
  document.querySelectorAll('#offers .ind-card').forEach(function (c, n) {
    var name = offers[n].label;
    c.classList.add('is-plannable'); c.tabIndex = 0; c.setAttribute('role', 'button');
    var go2 = function () { open({ offer: name, from: 'offer' }); };
    c.addEventListener('click', go2);
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go2(); } });
  });
  // every booking link opens the planner instead of jumping to the calendar
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#book"]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    open({ from: 'cta' });
  }, true);
})();
