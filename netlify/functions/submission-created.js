const { relayCalculatorLead } = require('../calculator-lead.js');

exports.handler = async function (event) {
  if (!process.env.CALCULATOR_LEAD_WEBHOOK_URL) return { statusCode: 204 };

  let submission;
  try {
    submission = JSON.parse(event.body).payload;
  } catch {
    return { statusCode: 400 };
  }
  if (!submission?.data || typeof submission.data !== 'object') return { statusCode: 400 };

  const formName = submission.form_name;
  if (formName !== 'calculator-home-lead' && formName !== 'calculator-lead') return { statusCode: 204 };

  return relayCalculatorLead(formName, new URLSearchParams(submission.data));
};
