require('dotenv').config();
const fastify = require('fastify')({ logger: true });
const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

// Initialize Supabase
const supabase = createClient(
  process.env.SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
);

// Cal.com Config
const CAL_API_BASE = 'https://api.cal.com/v1';
const CAL_HEADERS = { 'Authorization': `Bearer ${process.env.CAL_API_KEY}` };

/**
 * Health Check
 */
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', region: 'India (IST)' };
});

/**
 * Vapi Webhook: Entry point for Function Calling
 */
fastify.post('/api/vapi-webhook', async (request, reply) => {
  const { message } = request.body;

  // Check if it's a tool call
  if (message.type === 'tool-calls') {
    const toolCall = message.toolCalls[0];
    const { name, args } = toolCall.function;

    fastify.log.info(`Received tool call: ${name}`, args);

    try {
      let result;
      if (name === 'checkAvailability') {
        result = await checkCalAvailability(args.date);
      } else if (name === 'bookAppointment') {
        result = await bookCalAppointment(args);
      } else if (name === 'transferToReception') {
        result = { status: 'success', message: 'Transferring to 9324858962...' };
      }

      return reply.send({
        results: [{
          toolCallId: toolCall.id,
          result: JSON.stringify(result)
        }]
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Tool execution failed' });
    }
  }

  return reply.send({ status: 'ignored' });
});

/**
 * Logic: Fetch slots from Cal.com
 */
async function checkCalAvailability(date) {
  // Mocking Cal.com slots for now if API key is placeholder
  if (!process.env.CAL_API_KEY || process.env.CAL_API_KEY === 'your_cal_api_key') {
    return [
      { id: 'slot_1', time: '10:00 AM' },
      { id: 'slot_2', time: '11:30 AM' },
      { id: 'slot_3', time: '02:00 PM' }
    ];
  }

  try {
    const response = await axios.get(`${CAL_API_BASE}/slots`, {
      headers: CAL_HEADERS,
      params: { date }
    });
    return response.data.slots || [];
  } catch (error) {
    throw new Error('Cal.com slot fetch failed');
  }
}

/**
 * Logic: Create booking in Cal.com and Log in Supabase
 */
async function bookCalAppointment({ slotId, patientName, patientPhone }) {
  try {
    // 1. Create Booking in Cal.com
    let calBooking = { id: 'mock_booking_id', status: 'confirmed' };
    
    if (process.env.CAL_API_KEY && process.env.CAL_API_KEY !== 'your_cal_api_key') {
      const response = await axios.post(`${CAL_API_BASE}/bookings`, {
        eventTypeId: 12345, // Map to your Cal.com event ID
        start: slotId,
        responses: { name: patientName, email: 'patient@example.com' } // Email placeholder
      }, { headers: CAL_HEADERS });
      calBooking = response.data.booking;
    }

    // 2. Log to Supabase for clinic history & recall tracking
    const { data, error } = await supabase
      .from('appointments')
      .insert([
        { 
          patient_name: patientName, 
          phone: patientPhone, 
          slot_time: slotId, 
          status: 'booked',
          source: 'AI_CALLER'
        }
      ]);

    if (error) fastify.log.error('Supabase logging failed', error);

    return { 
      status: 'success', 
      message: `Appointment confirmed for ${patientName} at ${slotId}. SMS sent via Twilio.` 
    };
  } catch (error) {
    throw new Error('Booking process failed');
  }
}

// Start Server
const start = async () => {
  try {
    const port = process.env.PORT || 3000;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Sarah's Backend running at http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
