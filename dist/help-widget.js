(() => {
  'use strict';
  const content = window.DREAM_CLEAN_HELP;
  const panel = document.querySelector('#help-panel');
  const launcher = document.querySelector('#help-launcher');
  if (!content || !panel || !launcher) return;

  const log = document.querySelector('#help-log');
  const body = document.querySelector('#help-body');
  const controls = document.querySelector('#help-controls');
  const progress = document.querySelector('#help-progress');
  const enquiryForm = document.querySelector('#enquiry-form');
  const title = document.querySelector('#help-title');
  const closeButton = document.querySelector('#help-close');
  const draft = { service: '', postcode: '', frequency: '', message: '' };
  let started = false;
  let lastTransfer = '';

  title.textContent = content.title;
  document.querySelector('#help-phone').href = `tel:${content.telephone}`;
  document.querySelector('#help-phone').textContent = `Call ${content.phone}`;

  function textElement(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function message(text, sender = 'guide') {
    const node = textElement('p', text, `help-message help-message--${sender}`);
    log.append(node);
  }

  function resetView(label = '') {
    log.replaceChildren();
    controls.replaceChildren();
    progress.textContent = label;
    body.scrollTop = 0;
  }

  function button(label, action, primary = false) {
    const node = textElement('button', label, primary ? 'help-choice help-choice--primary' : 'help-choice');
    node.type = 'button';
    node.addEventListener('click', action);
    controls.append(node);
    return node;
  }

  function focusFirstControl() {
    const first = controls.querySelector('button, input, textarea, a');
    if (first) first.focus({ preventScroll: true });
  }

  function home(focus = true) {
    resetView('PREPARED ANSWERS');
    message(content.welcome);
    content.questions.forEach((question) => {
      button(question.label, () => answer(question));
    });
    if (focus) focusFirstControl();
  }

  function answer(question) {
    resetView('QUICK ANSWERS');
    message(question.label, 'visitor');
    message(question.answer);
    if (question.id === 'contact') {
      const call = textElement('a', `Call ${content.phone}`, 'help-choice');
      call.href = `tel:${content.telephone}`;
      controls.append(call);
      const email = textElement('a', 'Email the team', 'help-choice');
      email.href = `mailto:${content.email}`;
      controls.append(email);
    }
    button('Start a cleaning enquiry', () => step(0), true);
    button('Back to questions', () => home());
    focusFirstControl();
  }

  function navigation(backStep) {
    const row = document.createElement('div');
    row.className = 'help-nav';
    row.append(button('Back', () => step(backStep)), button('Back to questions', () => home()));
    controls.append(row);
  }

  function fieldStep({ index, prompt, label, key, multiline, placeholder, maxLength }) {
    resetView(`YOUR ENQUIRY · STEP ${index + 1} OF 4`);
    message(prompt);
    const form = document.createElement('form');
    form.className = 'help-step-form';
    const fieldLabel = textElement('label', label);
    const input = document.createElement(multiline ? 'textarea' : 'input');
    input.id = `help-${key}`;
    input.name = key;
    input.value = draft[key];
    input.placeholder = placeholder;
    input.maxLength = maxLength;
    if (multiline) input.rows = 3;
    else {
      input.type = 'text';
      input.autocomplete = 'postal-code';
      input.setAttribute('autocapitalize', 'characters');
    }
    input.addEventListener('input', () => { draft[key] = input.value.trim(); });
    fieldLabel.append(input);
    form.append(fieldLabel);
    const next = textElement('button', multiline ? 'Review my enquiry' : 'Continue', 'help-choice help-choice--primary');
    next.type = 'submit';
    form.append(next);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      draft[key] = input.value.trim();
      step(index + 1);
    });
    controls.append(form);
    button('Skip for now', () => { draft[key] = ''; step(index + 1); });
    navigation(index - 1);
    input.focus({ preventScroll: true });
  }

  function step(index) {
    if (index === 0) {
      resetView('YOUR ENQUIRY · STEP 1 OF 4');
      message('What type of premises needs cleaning?');
      content.premises.forEach((premises) => {
        const option = button(premises.label, () => { draft.service = premises.value; step(1); });
        if (draft.service === premises.value) option.setAttribute('aria-pressed', 'true');
      });
      button('Back to questions', () => home());
      focusFirstControl();
    } else if (index === 1) {
      fieldStep({ index, prompt: 'What is the site’s postcode? You can leave this until later.', label: 'Site postcode (optional)', key: 'postcode', placeholder: 'e.g. S1 2AB', maxLength: 16 });
    } else if (index === 2) {
      resetView('YOUR ENQUIRY · STEP 3 OF 4');
      message('Are you looking for regular cleaning or a one-off visit? The team will confirm the options with you.');
      content.frequencies.forEach((frequency) => {
        const option = button(frequency, () => { draft.frequency = frequency; step(3); });
        if (draft.frequency === frequency) option.setAttribute('aria-pressed', 'true');
      });
      navigation(1);
      focusFirstControl();
    } else if (index === 3) {
      fieldStep({ index, prompt: 'Any areas, preferred timings or other details to mention?', label: 'Cleaning requirements (optional)', key: 'message', multiline: true, placeholder: 'Areas to clean, preferred days or times…', maxLength: 1200 });
    } else if (index === 4) review();
  }

  function review() {
    resetView('REVIEW YOUR ENQUIRY');
    message('Here’s what you’ve chosen. Add these details to the enquiry form, then enter your name and email. Nothing is sent automatically.');
    const summary = document.createElement('dl');
    summary.className = 'help-review';
    const fields = [
      ['Premises', draft.service],
      ['Postcode', draft.postcode || 'To discuss'],
      ['Frequency', draft.frequency || 'To discuss'],
      ['Requirements', draft.message || 'To discuss']
    ];
    fields.forEach(([label, value]) => {
      summary.append(textElement('dt', label), textElement('dd', value));
    });
    log.append(summary);
    button('Use these details in the form', transfer, true);
    button('Edit my answers', () => step(0));
    button('Back to questions', () => home());
    focusFirstControl();
  }

  function close(restoreFocus = true) {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-label', 'Open quick help');
    if (restoreFocus) launcher.focus({ preventScroll: true });
  }

  function transfer() {
    const fields = enquiryForm.elements;
    const signature = JSON.stringify(draft);
    fields.service.value = draft.service;
    if (draft.postcode) fields.postcode.value = draft.postcode;
    if (draft.frequency) fields.frequency.value = draft.frequency;
    if (signature !== lastTransfer) {
      const note = draft.message || `I’d like to discuss cleaning for these premises: ${draft.service}.`;
      fields.message.value = fields.message.value.trim()
        ? `${fields.message.value.trim()}\n\n${note}`.slice(0, fields.message.maxLength)
        : note;
      lastTransfer = signature;
    }
    close(false);
    document.querySelector('#form-status').textContent = 'Your cleaning details have been added. Review the form, add your name and email, then prepare your enquiry email. Nothing has been sent.';
    enquiryForm.scrollIntoView({ behavior: 'auto', block: 'start' });
    fields.name.focus({ preventScroll: true });
  }

  launcher.addEventListener('click', () => {
    if (!panel.hidden) { close(); return; }
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    launcher.setAttribute('aria-label', 'Close quick help');
    if (!started) { home(false); started = true; }
    title.focus({ preventScroll: true });
  });
  closeButton.addEventListener('click', () => close());
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      close();
    }
  });
  launcher.hidden = false;
})();
