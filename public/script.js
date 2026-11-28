(function () {
  'use strict';
  var STORAGE_KEY = 'eventpass.confirmation';
  var $ = function (id) { return document.getElementById(id); };
  var submitting = false;

  function show(el, on) { el.hidden = !on; }

  /* ---------- Event page (US-01) ---------- */
  function formatDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) { return iso || ''; }
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  }

  function renderEvent(ev) {
    if (!ev || typeof ev !== 'object' || !ev.name) { throw new Error('bad event'); }
    $('event-name').textContent = ev.name;
    $('event-desc').textContent = ev.description || '';
    var when = formatDate(ev.date);
    if (ev.startTime) { when += ' · ' + ev.startTime; }
    $('event-date').textContent = when;
    $('event-venue').textContent = ev.venue || '';
    var list = $('agenda');
    list.textContent = '';
    (Array.isArray(ev.agenda) ? ev.agenda : []).forEach(function (s) {
      var li = document.createElement('li');
      var t = document.createElement('time');
      t.textContent = s.time || '';
      var span = document.createElement('span');
      span.textContent = s.title || '';
      li.appendChild(t); li.appendChild(span);
      list.appendChild(li);
    });
    var notice = $('sample-notice');
    if (ev.isSample) {
      notice.textContent = ev.sampleNotice || 'Sample data: details are placeholders.';
      show(notice, true);
    }
    show($('event'), true);
    show($('agenda-section'), true);
    show($('event-status'), false);
  }

  function showEventError(msg) {
    var box = $('event-status');
    box.className = 'status-box error';
    box.textContent = msg + ' ';
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-small'; b.textContent = 'Retry';
    b.addEventListener('click', loadEvent);
    box.appendChild(b);
    show(box, true);
  }

  function loadEvent() {
    var box = $('event-status');
    box.className = 'status-box';
    box.textContent = 'Loading event details…';
    show(box, true);
    fetch('/api/event', { headers: { 'Accept': 'application/json' } })
      .then(function (r) {
        if (!r.ok) { throw new Error('status ' + r.status); }
        return r.json();
      })
      .then(renderEvent)
      .catch(function () {
        showEventError('Could not load event details. Please check that the server is running and try again.');
      });
  }

  /* ---------- Validation (US-02) ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function validate(v) {
    var e = {};
    if (!v.name) { e.name = 'Enter your name.'; }
    if (!v.email) { e.email = 'Enter your email address.'; }
    else if (!EMAIL_RE.test(v.email)) { e.email = 'Enter a valid email address.'; }
    if (!v.phone) { e.phone = 'Enter your phone number.'; }
    else {
      var stripped = v.phone.replace(/[\s\-()\[\]]/g, '');
      if (!/^\+?\d{10,15}$/.test(stripped)) { e.phone = 'Phone must have 10-15 digits with an optional leading +.'; }
    }
    if (!v.company) { e.company = 'Enter your company.'; }
    return e;
  }

  var FIELDS = ['name', 'email', 'phone', 'company'];
  function setErrors(errors) {
    var first = null;
    FIELDS.forEach(function (f) {
      var msg = errors[f] || '';
      $(f + '-err').textContent = msg;
      var input = $(f);
      if (msg) { input.setAttribute('aria-invalid', 'true'); first = first || input; }
      else { input.removeAttribute('aria-invalid'); }
    });
    return first;
  }

  function showFormError(msg) {
    var box = $('form-error');
    box.textContent = msg;
    show(box, !!msg);
    if (msg) { box.focus(); }
  }

  /* ---------- Confirmation (US-03) ---------- */
  function showConfirmation(data) {
    $('confirm-name').textContent = data.name;
    $('confirm-id').textContent = data.registrationId;
    show($('form-card'), false);
    show($('confirm-card'), true);
    show($('register'), true);
    $('confirm-title').focus();
  }

  function restoreConfirmation() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) { return false; }
      var d = JSON.parse(raw);
      if (d && d.registrationId && d.name) { showConfirmation(d); return true; }
    } catch (e) { /* ignore corrupt storage */ }
    return false;
  }

  function setBusy(on) {
    submitting = on;
    var btn = $('submit-btn');
    btn.disabled = on;
    btn.textContent = on ? 'Submitting…' : 'Submit registration';
    $('reg-form').setAttribute('aria-busy', on ? 'true' : 'false');
  }

  function onSubmit(ev) {
    ev.preventDefault();
    if (submitting) { return; }
    showFormError('');
    var values = {};
    FIELDS.forEach(function (f) { values[f] = $(f).value.trim(); });
    var errors = validate(values);
    var first = setErrors(errors);
    if (first) { first.focus(); return; }

    setBusy(true);
    fetch('/api/registrations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(values)
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (body) {
        return { status: r.status, ok: r.ok, body: body };
      });
    }).then(function (res) {
      if (res.status === 201 && res.body && res.body.registrationId) {
        var conf = { registrationId: res.body.registrationId, name: res.body.name || values.name };
        try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(conf)); } catch (e) { /* storage unavailable */ }
        showConfirmation(conf);
        return;
      }
      var err = res.body && res.body.error;
      if (res.status === 400 && err && err.fields) {
        var f = setErrors(err.fields);
        showFormError(err.message || 'Please correct the highlighted fields.');
        if (f) { f.focus(); }
      } else if (res.status === 409 && err) {
        setErrors({ email: err.message || 'This email is already registered.' });
        showFormError(err.message || 'This email is already registered.');
      } else if (err && err.message) {
        showFormError(err.message);
      } else {
        showFormError('Unexpected response from the server (status ' + res.status + '). Please try again.');
      }
    }).catch(function () {
      showFormError('Could not reach the server. Your registration was not submitted. Please try again.');
    }).then(function () { setBusy(false); });
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    show($('register'), true);
    $('reg-form').addEventListener('submit', onSubmit);
    FIELDS.forEach(function (f) {
      $(f).addEventListener('input', function () {
        $(f + '-err').textContent = '';
        $(f).removeAttribute('aria-invalid');
      });
    });
    restoreConfirmation();
    loadEvent();
  });
})();
