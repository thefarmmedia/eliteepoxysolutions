const { relayCalculatorLead } = require('../calculator-lead.js');

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return { statusCode: 405 };
  if (!event.body || event.body.length > 12000) return { statusCode: 400 };

  const form = new URLSearchParams(event.body);
  const formName = form.get('form-name');
  return relayCalculatorLead(formName, form);
};
