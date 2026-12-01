create table public.lexisoar_signup_settings (
 singleton boolean primary key default true check (singleton),
 open_signup boolean not null default false
);
insert into public.lexisoar_signup_settings default values;
alter table public.lexisoar_signup_settings enable row level security;
revoke all on public.lexisoar_signup_settings from public, anon, authenticated, service_role;
grant select on public.lexisoar_signup_settings to service_role, supabase_auth_admin;
create policy auth_hook_read_signup_settings on public.lexisoar_signup_settings
 for select to supabase_auth_admin using (singleton);

create or replace function public.lexisoar_before_user_created(event jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 if (event->'user'->'app_metadata'->>'provider') is distinct from 'google' then
  return jsonb_build_object('error',jsonb_build_object('http_code',403,'message','Sign in with Google to continue.'));
 end if;
 if not exists (select 1 from public.lexisoar_signup_settings where singleton and open_signup)
 and not exists (select 1 from public.lexisoar_invites where email=lower(event->'user'->>'email') and enabled) then
  return jsonb_build_object('error',jsonb_build_object('http_code',403,'message','This Google account is not invited to the LexiSoar beta.'));
 end if;
 return '{}'::jsonb;
end;
$$;
revoke all on function public.lexisoar_before_user_created(jsonb) from public, anon, authenticated;
grant execute on function public.lexisoar_before_user_created(jsonb) to supabase_auth_admin;
