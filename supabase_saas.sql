
-- Enable extension
create extension if not exists pgcrypto;

-- Accounts (tenants)
create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  name text,
  owner_email text not null,
  created_at timestamptz default now()
);

-- Users in accounts (simple for now)
create table if not exists account_users (
  account_id uuid references accounts(id) on delete cascade,
  email text not null,
  role text default 'owner',
  created_at timestamptz default now(),
  primary key (account_id, email)
);

-- Per-account settings, including an intake token for posting leads
create table if not exists account_settings (
  account_id uuid primary key references accounts(id) on delete cascade,
  calendly_link text,
  timezone text default 'Australia/Brisbane',
  twilio_from_number text,
  sms_copy text,
  intake_token text unique,
  created_at timestamptz default now()
);

-- Lead tables (create if not exist + add account_id)
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  source text,
  created_at timestamptz default now()
);
alter table leads add column if not exists account_id uuid references accounts(id) on delete cascade;

create table if not exists call_attempts (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads(id) on delete cascade,
  twilio_call_sid text,
  status text,
  duration integer,
  recording_url text,
  transcript text,
  created_at timestamptz default now()
);
alter table call_attempts add column if not exists account_id uuid references accounts(id) on delete cascade;

create table if not exists qualifications (
  lead_id uuid primary key references leads(id) on delete cascade,
  has_land boolean,
  timeline_bucket text,
  budget_bucket text,
  council text,
  notes text,
  created_at timestamptz default now()
);
alter table qualifications add column if not exists account_id uuid references accounts(id) on delete cascade;

create index if not exists leads_account_idx on leads(account_id);
create index if not exists call_attempts_account_idx on call_attempts(account_id);
create index if not exists qualifications_account_idx on qualifications(account_id);
