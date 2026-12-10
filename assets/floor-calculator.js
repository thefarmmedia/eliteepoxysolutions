(function () {
  'use strict';

  const calculator = document.getElementById('floor-calculator');
  const pricing = window.floorPricing;
  if (!calculator || !pricing) return;

  const byId = (id) => calculator.querySelector('#' + id);
  const systemField = byId('floor-system');
  const areaField = byId('square-feet');
  const lengthField = byId('length-ft');
  const widthField = byId('width-ft');
  const conditionField = byId('floor-condition');
  const layoutField = byId('floor-layout');
  const sizePresets = byId('calculator-sizes');
  const presets = [...sizePresets.querySelectorAll('[data-floor-size]')];
  const next = byId('estimate-continue');
  const reset = byId('estimate-reset');
  const sizeError = byId('estimate-size-error');
  const contact = byId('estimate-lead');
  const preview = byId('estimate-preview');
  const reveal = byId('estimate-reveal');
  const form = calculator.querySelector('[data-calculator-lead]');
  const formName = form.getAttribute('name');
  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[data-form-status]');
  const sizeMessage = 'Enter a floor size above zero and no more than ' + pricing.maximumSquareFeet.toLocaleString('en-US') + ' sq ft.';
  const submissionFields = ['planning_range', 'square_feet', 'service', 'concrete_condition', 'project_type', 'project_layout'];
  const initialSystem = new URLSearchParams(window.location.search).get('system');
  const startingSystem = pricing.systems.some(({ id }) => id === initialSystem) ? initialSystem : systemField.value;
  systemField.value = startingSystem;

  function openContact(open) {
    contact.hidden = !open;
    next.setAttribute('aria-expanded', String(open));
    byId(open ? 'project-step' : 'contact-step').removeAttribute('aria-current');
    byId(open ? 'contact-step' : 'project-step').setAttribute('aria-current', 'step');
  }

  function renderEstimate() {
    const system = pricing.systems.find(({ id }) => id === systemField.value);
    const squareFeet = Number(areaField.value);
    const validArea = Number.isFinite(squareFeet) && squareFeet > 0 && squareFeet <= pricing.maximumSquareFeet;
    const projectType = calculator.querySelector('[name="floor-use"]:checked').value;
    const condition = conditionField.selectedOptions[0].text;
    const layout = layoutField.value;
    const areaLabel = squareFeet.toLocaleString('en-US', { maximumFractionDigits: 6 }) + ' sq ft';

    sizePresets.hidden = projectType !== 'Garage';
    for (const preset of presets) preset.setAttribute('aria-pressed', String(preset.dataset.floorSize === areaField.value));
    sizeError.textContent = '';
    areaField.removeAttribute('aria-invalid');
    if (!reveal.hidden) status.textContent = '';
    preview.hidden = false;
    reveal.hidden = true;
    byId('preview-use').textContent = projectType;
    byId('preview-system').textContent = system.label;
    byId('preview-area').textContent = validArea ? areaLabel : 'Add square footage';
    byId('preview-status').textContent = validArea
      ? 'Estimate ready. Submit your contact details to see it.'
      : 'Enter your floor size to prepare an estimate.';

    const estimate = validArea ? pricing.estimate(system, squareFeet) : null;
    form.elements.namedItem('square_feet').value = validArea ? String(squareFeet) : '';
    form.elements.namedItem('planning_range').value = estimate?.range || '';
    form.elements.namedItem('project_size').value = validArea
      ? pricing.describeProject(squareFeet, system, condition, projectType, layout)
      : '';
    form.elements.namedItem('service').value = system.service;
    form.elements.namedItem('concrete_condition').value = condition;
    form.elements.namedItem('project_type').value = projectType;
    form.elements.namedItem('project_layout').value = layout;
    form.elements.namedItem('source').value = formName === 'calculator-home-lead' ? 'Homepage calculator' : 'Pricing calculator';
    if (estimate) {
      byId('estimate-summary').textContent = system.label + ' · ' + areaLabel + ' · ' + estimate.rateRange + ' per sq ft before the project minimum.';
    }
  }

  function validateSize() {
    if (form.elements.namedItem('planning_range').value) return true;
    sizeError.textContent = sizeMessage;
    areaField.setAttribute('aria-invalid', 'true');
    areaField.focus();
    return false;
  }

  function setArea(area) {
    lengthField.value = '';
    widthField.value = '';
    areaField.value = area;
    renderEstimate();
  }

  areaField.addEventListener('input', () => {
    lengthField.value = '';
    widthField.value = '';
    renderEstimate();
  });
  for (const field of [lengthField, widthField]) {
    field.addEventListener('input', () => {
      const length = Number(lengthField.value);
      const width = Number(widthField.value);
      const measured = length * width;
      areaField.value = length > 0 && width > 0 && Number.isFinite(measured) ? String(Number(measured.toPrecision(12))) : '';
      renderEstimate();
    });
  }
  for (const preset of presets) preset.addEventListener('click', () => setArea(preset.dataset.floorSize));
  for (const field of [systemField, conditionField, layoutField, ...calculator.querySelectorAll('[name="floor-use"]')]) {
    field.addEventListener('change', renderEstimate);
  }

  next.addEventListener('click', () => {
    if (!validateSize()) return;
    openContact(true);
    byId('calculator-lead-name').focus();
  });
  reset.addEventListener('click', () => {
    form.reset();
    calculator.querySelector('[name="floor-use"][value="Garage"]').checked = true;
    systemField.value = startingSystem;
    conditionField.selectedIndex = 0;
    layoutField.selectedIndex = 0;
    byId('measure-floor').open = false;
    status.textContent = '';
    openContact(false);
    setArea('');
    areaField.focus();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity() || !validateSize()) return;

    const body = new URLSearchParams(new FormData(form));
    body.set('form-name', formName);
    const buttonText = submit.textContent;
    reset.disabled = submit.disabled = true;
    submit.textContent = 'Sending…';
    status.textContent = '';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      });
      if (!response.ok) throw new Error('Form submission failed');

      status.className = 'lead-success';
      if (submissionFields.every((field) => body.get(field) === form.elements.namedItem(field).value)) {
        status.textContent = 'Thanks. We received your estimate request.';
        byId('estimated-range').textContent = body.get('planning_range');
        preview.hidden = true;
        reveal.hidden = false;
        reveal.focus();
      } else {
        status.textContent = 'We received your request. Submit your updated project details to see the new estimate.';
      }
    } catch {
      status.className = 'lead-error';
      status.textContent = 'Your request could not be sent. Try again or call (804) 878-7723.';
    } finally {
      reset.disabled = submit.disabled = false;
      submit.textContent = buttonText;
    }
  });

  renderEstimate();
})();
