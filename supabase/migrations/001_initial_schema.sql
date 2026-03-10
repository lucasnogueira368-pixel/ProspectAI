-- ProspectAI Initial Schema
-- Run this in your Supabase SQL Editor

-- Searches table: stores each search query
create table if not exists searches (
  id uuid primary key default gen_random_uuid(),
  icp text not null,
  service text not null,
  state text not null,
  city text default '',
  created_at timestamptz default now()
);

-- Leads table: stores leads found per search
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  search_id uuid references searches(id) on delete cascade,
  external_id text,
  name text not null,
  address text default '',
  city text default '',
  state text default '',
  rating numeric default 0,
  user_rating_count integer default 0,
  primary_type text default '',
  national_phone_number text,
  website_uri text,
  google_maps_uri text,
  digital_pain_score integer default 0,
  ai_summary text default '',
  created_at timestamptz default now()
);

-- Reports table: caches generated AI reports per lead
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads(id) on delete cascade,
  service text not null,
  report_markdown text not null,
  created_at timestamptz default now()
);

-- Indexes for common lookups
create index if not exists idx_leads_search_id on leads(search_id);
create index if not exists idx_reports_lead_id on reports(lead_id);
create index if not exists idx_leads_name on leads(name);

-- API usage tracking
create table if not exists api_usage (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null,
  ip_address text,
  tokens_estimate integer default 0,
  created_at timestamptz default now()
);

create index if not exists idx_api_usage_created on api_usage(created_at);
