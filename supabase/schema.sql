alter table bookings enable row level security;

create policy "Users can view own bookings"
  on bookings for select to authenticated using (user_id = auth.uid());

create policy "Users can insert own bookings"
  on bookings for insert to authenticated with check (user_id = auth.uid());

create policy "Users can update own bookings"
  on bookings for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "Users can delete own bookings"
  on bookings for delete to authenticated using (user_id = auth.uid());