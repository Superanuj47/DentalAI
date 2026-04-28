-- Supabase SQL Schema for AI Dental Clinic System

-- 1. Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  slot_time TIMESTAMP WITH TIME ZONE NOT NULL,
  service_type TEXT, -- (Check-up, Cleaning, Cavity, Root Canal)
  status TEXT DEFAULT 'booked', -- (booked, confirmed, cancelled, completed)
  language_preferred TEXT DEFAULT 'English',
  notes TEXT,
  source TEXT DEFAULT 'AI_CALLER', -- (AI_CALLER, MANUAL, WEBSITE)
  last_visit DATE,
  recall_status TEXT DEFAULT 'pending', -- (pending, called, scheduled)
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Dentist Settings (Clinic metadata)
CREATE TABLE IF NOT EXISTS clinic_settings (
  id INT PRIMARY KEY DEFAULT 1,
  clinic_name TEXT DEFAULT 'Smile Bright Dental Clinic',
  office_hours_start TIME DEFAULT '09:00',
  office_hours_end TIME DEFAULT '19:00',
  reception_number TEXT DEFAULT '9324858962',
  timezone TEXT DEFAULT 'Asia/Kolkata'
);

-- 3. AI Performance Logs (For Dashboard Analytics)
CREATE TABLE IF NOT EXISTS ai_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id TEXT, -- Vapi Call ID
  duration INT, -- in seconds
  sentiment TEXT, -- (Positive, Neutral, Negative)
  outcome TEXT, -- (Booked, Transferred, FAQ Only)
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS (Row Level Security)
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_logs ENABLE ROW LEVEL SECURITY;

-- Note: You should configure policies so only authenticated clinic staff can read/write.
