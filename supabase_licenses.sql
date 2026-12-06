-- Run this in Supabase SQL Editor (Free Tier, $0)
-- Enforces 1 license key = 1 device (no sharing)

create table if not exists public.licenses (
  id uuid primary key default gen_random_uuid(),
  license_key text unique not null,
  device_id text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  activated_at timestamptz
);

-- Example: generate a new key
-- insert into public.licenses (license_key) values ('HNT-XAU-9921-PRO');

create or replace function public.verify_and_bind_license(
  p_key text,
  p_device_id text
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_row public.licenses%rowtype;
begin
  select * into v_row
  from public.licenses
  where license_key = upper(trim(p_key))
  for update;

  if not found then
    return jsonb_build_object('valid', false, 'message', 'License key not found');
  end if;

  if not v_row.is_active then
    return jsonb_build_object('valid', false, 'message', 'License key is disabled');
  end if;

  -- First activation: lock key to this device forever
  if v_row.device_id is null then
    update public.licenses
    set device_id = p_device_id,
        activated_at = now()
    where id = v_row.id;

    return jsonb_build_object('valid', true, 'message', 'License activated and locked to this device');
  end if;

  -- Returning user on same device
  if v_row.device_id = p_device_id then
    return jsonb_build_object('valid', true, 'message', 'License verified');
  end if;

  -- Different device attempting to share the key
  return jsonb_build_object('valid', false, 'message', 'License already used on another device');
end;
$$;
