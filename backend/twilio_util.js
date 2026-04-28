require('dotenv').config();
const twilio = require('twilio');

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

/**
 * Sends a multilingual SMS confirmation to the patient
 * @param {string} to - Patient's phone number (+91...)
 * @param {string} body - The message content
 */
async function sendClinicSMS(to, body) {
  if (!process.env.TWILIO_ACCOUNT_SID || process.env.TWILIO_ACCOUNT_SID === 'your_twilio_sid') {
    console.log(`[Twilio Mock] To: ${to}, Message: ${body}`);
    return { status: 'mocked' };
  }

  try {
    const message = await client.messages.create({
      body: body,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });
    return message;
  } catch (error) {
    console.error('Twilio SMS Failed:', error.message);
    throw error;
  }
}

/**
 * Template Helper for Multilingual SMS
 */
function getSmsBody(name, dateStr, language = 'English') {
  const templates = {
    'English': `Hi ${name}, your dental appointment is confirmed for ${dateStr}. See you soon!`,
    'Hindi': `Namaste ${name}, aapka dental appointment ${dateStr} ke liye confirm ho gaya hai. Milte hain!`,
    'Marathi': `Namaste ${name}, tumchi dental appointment ${dateStr} sathi confirm jhali aahe. Bhetu ya!`,
    'Gujarati': `Namste ${name}, tamari dental appointment ${dateStr} mate confirm thai gai che. Malo!`,
  };

  return templates[language] || templates['English'];
}

module.exports = { sendClinicSMS, getSmsBody };
