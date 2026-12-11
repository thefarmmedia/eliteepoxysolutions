(function () {
  'use strict';

  const minimumProjectCharge = 1500;
  const maximumSquareFeet = 1000000;
  const rateAllowance = 1;
  const systems = Object.freeze([
    { id: 'flake', label: 'Full-broadcast flake', service: 'Flake epoxy', rate: 7 },
    { id: 'solid-color', label: 'Solid color epoxy', service: 'Solid color epoxy', rate: 9 },
    { id: 'metallic', label: 'Metallic epoxy', service: 'Metallic epoxy', rate: 12 },
    { id: 'quartz', label: 'Quartz flooring', service: 'Quartz flooring', rate: 8.5 },
    { id: 'grind-seal', label: 'Grind & seal', service: 'Grind / seal', rate: 4.5 },
    { id: 'concrete-grinding', label: 'Concrete grinding', service: 'Concrete grinding / prep', rate: 2.5 }
  ].map(Object.freeze));
  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', trailingZeroDisplay: 'stripIfInteger'
  });

  function estimate(system, squareFeet) {
    const lowRate = system.rate - rateAllowance;
    const highRate = system.rate + rateAllowance;
    const low = Math.max(minimumProjectCharge, squareFeet * lowRate);
    const high = Math.max(minimumProjectCharge, squareFeet * highRate);
    return {
      rateRange: currency.format(lowRate) + '–' + currency.format(highRate),
      range: low === high ? currency.format(low) : currency.format(low) + ' – ' + currency.format(high)
    };
  }

  function describeProject(squareFeet, system, condition, projectType, layout) {
    return [squareFeet + ' square feet, ' + system.service, condition, projectType, layout].filter(Boolean).join('; ');
  }

  const pricing = { systems, estimate, describeProject, maximumSquareFeet, minimumCharge: currency.format(minimumProjectCharge) };
  if (typeof module === 'object' && module.exports) {
    module.exports = pricing;
  } else {
    window.floorPricing = pricing;
  }
})();
