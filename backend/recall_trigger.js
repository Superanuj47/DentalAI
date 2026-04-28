require('dotenv').config();
const cron = require('node-cron');
const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

// Supabase Init
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Vapi Outbound Config
const VAPI_URL = 'https://api.vapi.ai/call/phone';
const VAPI_HEADERS = { 'Authorization': `Bearer ${process.env.VAPI_API_KEY}` };

/**
 * Recall Logic: Every morning at 10:00 AM IST
 * Cron format: '0 10 * * *' (Minute Hour DayOfMonth Month DayOfWeek)
 */
cron.schedule('0 10 * * *', async () => {
  console.log('--- Running Health Checkup Recalls (10 AM IST) ---');

  // 1. Identify patients due for checkups (Mock query: 6 months ago)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const { data: patients, error } = await supabase
    .from('appointments')
    .select('patient_name, phone')
    .lte('last_visit', sixMonthsAgo.toISOString())
    .eq('recall_status', 'pending');

  if (error) {
    console.error('Supabase fetch failed:', error);
    return;
  }

  // 2. Trigger Outbound Vapi Call
  for (const patient of patients) {
    try {
      await triggerVapiRecallCall(patient);
      console.log(`Triggered recall for ${patient.patient_name}`);
    } catch (err) {
      console.error(`Recall failed for ${patient.patient_name}`, err.message);
    }
  }
}, {
  scheduled: true,
  timezone: "Asia/Kolkata"
});

/**
 * Triggers an outbound call via Vapi
 */
async function triggerVapiRecallCall(patient) {
  const payload = {
    phoneNumberId: 'your_vapi_phone_id', // Add this to .env
    customer: {
      number: patient.phone,
      name: patient.patient_name
    },
    assistantId: 'your_sarah_recall_assistant_id' // Pre-configured Recall persona
  };

  await axios.post(VAPI_URL, payload, { headers: VAPI_HEADERS });
}

console.log('Recall Cron Job initialized for 10:00 AM IST.');
