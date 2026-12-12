-- Gokula Fresh Dairy: sample data (made up). Month used: December 2026.
insert into households (name, litres_per_day) values
  ('Sharma', 1),
  ('Rao', 0.5),
  ('Iyer', 2),
  ('Khan', 1),
  ('Gowda', 1.5),
  ('Thomas', 0.5),
  ('Bhat', 1),
  ('Reddy', 2);

insert into pauses (household_id, start_date, end_date)
select id, date '2026-12-05', date '2026-12-09' from households where name = 'Khan'
union all
select id, date '2026-12-20', date '2026-12-22' from households where name = 'Reddy';
