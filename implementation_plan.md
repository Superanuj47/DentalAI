# AI Dental Appointment & Recall Calling System

This project aims to build an AI-powered voice assistant ("Sarah") for a dental clinic. The system will handle inbound calls for booking, outbound calls for reminders/recalls, and messaging for clinic notifications.

## Tech Stack Overview

| Component | Recommended Tech | Why? |
| :--- | :--- | :--- |
| **AI Voice Engine** | **Vapi** | Low latency, built-in **multilingual transcriber** (Deepgram Nova 2/3). |
| **Brain (LLM)** | **Claude 3.5 Sonnet** (or Gemini 1.5 Pro) | Excellent reasoning for scheduling and natural multilingual dialogue (English/Hindi/Hinglish). |
| **Backend** | **Node.js (Fastify)** | Non-blocking I/O, perfect for webhooks and Cal.com API bridge. |
| **Database** | **Supabase (PostgreSQL)** | Persistent state for patients and "Recall" logic. |
| **Messaging** | **Twilio** | For +91 SMS reminders and fallback. |
| **Scheduling** | **Cal.com API** | **[CORE]** Handles availability, time zones (IST), and direct calendar sync. |

---

## Roadmap (Refined for India & Multi-language)

### Phase 1: Foundational "Brain" & Persona
1. **Developer Accounts**: Set up Vapi, Supabase, Twilio, and Cal.com.
2. **"Sarah" Persona (India Edition)**:
   - **Tone**: Warm, polite, and helpful (using "Ji" or respectful address if in Hindi).
   - **Languages**: Primary: English & Hindi. Capable of "Hinglish" for natural Indian context.
   - **Transcriber**: Deepgram with `language: "multi"` enabled.
   - **Voice**: ElevenLabs Multilingual V2 (Warm female voice).
3. **Backend Scaffolding**: Fastify server with Supabase integration.

### Phase 2: Booking Logic via Cal.com
1. **Cal.com Integration**: 
   - Connect the dentist's calendar.
   - Map services (e.g., "Regular Checkup", "Root Canal") to Cal.com event types.
2. **Function Calling Architecture**:
   - `checkAvailability(date, category)`: Queries Cal.com API for slots in IST.
   - `bookAppointment(patientInfo, slotId)`: Creates the booking and records it in Supabase for tracking.
3. **Multilingual Confirmation**: Send SMS via Twilio in the language the patient preferred during the call.

### Phase 3: Outbound Recall & IST Cron Jobs
1. **Proactive Recall**: 
   - Cron job runs at 10 AM IST.
   - Identifies Indian patients due for checkups.
   - Triggers Vapi outbound call: *"Namaste [Name], I'm Sarah from [Clinic Name]..."*
2. **Smart Reminders**: 
   - Call 24 hours before the appointment.
   - If confirmed, send a "Confirmed" Slack/SMS alert to the dentist.

### Phase 4: Reliability & Compliance
1. **Data Residency**: Ensure patient data is handled securely (DPDP Act compliance in India).
2. **Human Fallback**: "Transfer" tool to the clinic's reception number if the AI is stuck or for complex medical queries.

---

## Proposed Architecture Diagram (Conceptual)

```mermaid
graph TD
    P[Patient Phone] <--> V[Vapi Voice Engine]
    V <--> B[Fastify Backend]
    B <--> S[(Supabase DB)]
    B <--> C[Cal.com/Calendar]
    B --> T[Twilio SMS/Dentist Alert]
    
    subgraph "Logic Flow"
        V -- "Function Call" --> B
        B -- "Availability" --> C
        B -- "Patient History" --> S
    end
```

## User Review Required

> [!IMPORTANT]
> **Indian Compliance (DPDP Act)**: We must ensure patient data is stored securely and handled according to local data protection laws.
> 
> **Service Selection**: We will proceed with **Cal.com**. I will need your Cal.com API key and Vapi API key once we start implementation.

## Clinic Configuration

- **Languages**: English, Hindi, Marathi, Gujarati (Multilingual support).
- **Office Hours**: 09:00 AM - 07:00 PM IST.
- **Reception Number**: `9324858962` (For human fallback/emergency).

## Verification Plan

### Automated Tests
- Integration tests for `checkAvailability` and `bookAppointment` endpoints using Cal.com sandboxes.
- Multilingual prompt testing: Ensure the AI switches correctly between Hindi/English.

### Manual Verification
- Testing the "Sarah" persona via Vapi dashboard with a +91 number.
- Verifying appointment sync in the Cal.com dashboard.
