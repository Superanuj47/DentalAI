# 🦷 AI Dental Clinic Calling System (Sarah)

An ultra-low latency, multilingual AI voice assistant ("Sarah") designed for dental clinics in India. Sarah handles inbound bookings, outbound reminders, and proactive health recalls in **English, Hindi, Marathi, and Gujarati**.

---

## 🌟 Key Features

- **AI Voice Assistant (Vapi)**: 24/7 automated receptionist with < 1s latency.
- **Multilingual Support**: Natural switching between English and Indian regional languages (Hinglish/Marathi/Gujarati).
- **Proactive Recall**: Automated outbound calls to patients due for checkups (Phase 3).
- **Smart Scheduling (Cal.com)**: Direct sync with the dentist's real-time calendar.
- **Premium Dashboard**: A modern, glassmorphism-based React dashboard for real-time monitoring and analytics.
- **Messaging (Twilio)**: Multilingual SMS confirmations sent automatically after booking.

---

## 🛠️ Tech Stack

- **Voice Engine**: [Vapi.ai](https://vapi.ai) (Deepgram Nova-2 + ElevenLabs Multilingual V2)
- **Brain**: Claude 3.5 Sonnet / GPT-4o
- **Backend**: Node.js (Fastify)
- **Frontend**: React (Vite) + Lucide Icons + Framer Motion
- **Database**: Supabase (PostgreSQL)
- **Scheduling**: Cal.com API
- **SMS**: Twilio API

---

## 📁 Repository Structure

```text
├── backend/
│   ├── server.js            # Main Fastify API & Vapi Webhooks
│   ├── assistant_config.json # Vapi Assistant JSON
│   ├── recall_trigger.js    # Cron job for outbound calls (10 AM IST)
│   ├── twilio_util.js       # SMS messaging logic
│   └── .env.example         # Template for keys
├── frontend/
│   ├── src/App.jsx          # React Dashboard UI
│   ├── src/App.css          # Premium Styling
│   └── src/supabase.js      # DB Client
├── schema.sql               # Supabase Database Schema
└── README.md                # This file
```

---

## 🚀 Getting Started

### 1. Database Setup
Run the `schema.sql` in your **Supabase SQL Editor** to initialize the `appointments`, `clinic_settings`, and `ai_logs` tables.

### 2. Backend Config
1. Go to `backend/`
2. Rename `.env.example` to `.env`
3. Fill in your `VAPI_API_KEY`, `CAL_API_KEY`, `SUPABASE_URL`, etc.
4. Run: `npm install && node server.js`

### 3. Vapi Persona
Import `backend/assistant_config.json` into your Vapi dashboard. Set your **Webhook Server URL** to point to `your-backend.com/api/vapi-webhook`.

### 4. Frontend Dashboard
1. Go to `frontend/`
2. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Run: `npm install && npm run dev`

---

## 📞 Regional Configuration (India)

- **Office Hours**: 9:00 AM – 7:00 PM IST.
- **Fallback Support**: If the AI detects an emergency (Root Canal, severe pain), it transfers to the reception at **9324858962**.
- **Voice**: Using ElevenLabs **Sarah** (Multilingual V2) for natural Indian accent and pronunciation.

---

## 📜 Compliance Notice
This project is designed for health clinics. Ensure you sign a **Business Associate Agreement (BAA)** with Vapi, Twilio, and Supabase to maintain HIPAA-level or DPDP Act (India) compliance for patient data.
