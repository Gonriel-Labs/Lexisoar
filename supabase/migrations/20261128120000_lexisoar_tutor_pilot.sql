create table public.lexisoar_tutor_requests (
 owner uuid not null references auth.users(id) on delete cascade,
 attempt_id uuid not null, tutor_version text not null,
 created_at timestamptz not null default now(),
 status text not null default 'pending' check (status in ('pending','complete','failed')),
 feedback jsonb,
 primary key(owner,attempt_id,tutor_version)
);
create index lexisoar_tutor_requests_time on public.lexisoar_tutor_requests(created_at);
create index lexisoar_tutor_requests_owner_time on public.lexisoar_tutor_requests(owner,created_at);
alter table public.lexisoar_tutor_requests enable row level security;
revoke all on public.lexisoar_tutor_requests from public,anon,authenticated;
grant select,insert,update on public.lexisoar_tutor_requests to service_role;

create function public.reserve_lexisoar_tutor(p_owner uuid,p_attempt uuid,p_version text)
returns text language plpgsql security invoker set search_path='' as $$
declare
 utc_day timestamptz := date_trunc('day',now(),'UTC');
 prior text;
begin
 perform pg_catalog.pg_advisory_xact_lock(68319529);
 select status into prior from public.lexisoar_tutor_requests
 where owner=p_owner and attempt_id=p_attempt and tutor_version=p_version;
 if found then return prior; end if;
 if (select count(*) from public.lexisoar_tutor_requests where created_at>=utc_day)>=60
 or (select count(*) from public.lexisoar_tutor_requests where owner=p_owner and created_at>=utc_day)>=2
 or (select count(*) from public.lexisoar_tutor_requests where created_at>now()-interval '1 minute')>=3
 then return 'limited'; end if;
 insert into public.lexisoar_tutor_requests(owner,attempt_id,tutor_version) values(p_owner,p_attempt,p_version);
 return 'reserved';
end;
$$;
revoke all on function public.reserve_lexisoar_tutor(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.reserve_lexisoar_tutor(uuid,uuid,text) to service_role;
