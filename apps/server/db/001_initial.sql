-- Proposed schema; not connected to the in-memory demo yet.
create table if not exists demo_sessions (id uuid primary key, revision integer not null default 0, state jsonb not null, updated_at timestamptz not null default now());
create table if not exists demo_audit_events (id bigint generated always as identity primary key, session_id uuid not null references demo_sessions(id), revision integer not null, action text not null, created_at timestamptz not null default now(), unique(session_id,revision));
