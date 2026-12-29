-- RenewalRadar's current vendors table is a shared workspace: every signed-in
-- user can read and manage every row. Do not use this policy for customer data
-- that needs per-user or per-tenant isolation without adding an ownership model.

begin;

alter table public.vendors enable row level security;

grant usage on schema public to authenticated;
revoke all privileges on table public.vendors from anon, PUBLIC;
grant select, insert, update, delete on table public.vendors to authenticated;

drop policy if exists vendors_authenticated_select on public.vendors;
drop policy if exists vendors_authenticated_insert on public.vendors;
drop policy if exists vendors_authenticated_update on public.vendors;
drop policy if exists vendors_authenticated_delete on public.vendors;

create policy vendors_authenticated_select
  on public.vendors
  for select
  to authenticated
  using (auth.uid() is not null);

create policy vendors_authenticated_insert
  on public.vendors
  for insert
  to authenticated
  with check (auth.uid() is not null);

create policy vendors_authenticated_update
  on public.vendors
  for update
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

create policy vendors_authenticated_delete
  on public.vendors
  for delete
  to authenticated
  using (auth.uid() is not null);

commit;
