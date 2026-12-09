set time zone 'Asia/Kuala_Lumpur';

update problem p set
  state = s.state,
  created = now() - s.age,
  confirmed = now() - s.age + interval '2 minutes',
  whensent = now() - s.age + interval '16 minutes',
  send_method_used = 'Email',
  lastupdate = now() - s.last
from (values
  ('Large pothole near the bus stop', 'in progress', interval '6 days 2 hours', interval '3 days'),
  ('Street light not working for a week', 'confirmed', interval '2 days 5 hours', interval '2 days 5 hours'),
  ('Rubbish piling up behind the shop lots', 'confirmed', interval '1 day 3 hours', interval '1 day 3 hours'),
  ('Blocked drain floods the road when it rains', 'action scheduled', interval '4 days 6 hours', interval '1 day'),
  ('Fallen tree blocking one lane', 'fixed - council', interval '9 days 4 hours', interval '7 days'),
  ('Road sign knocked over', 'confirmed', interval '3 days 1 hour', interval '3 days 1 hour'),
  ('Graffiti on the pedestrian bridge', 'investigating', interval '12 days', interval '10 days'),
  ('Pothole at the traffic light junction', 'fixed - user', interval '20 days', interval '6 days'),
  ('Bins not collected since Monday', 'confirmed', interval '5 hours', interval '5 hours'),
  ('Lamp post flickering at night', 'fixed - council', interval '15 days', interval '11 days'),
  ('Drain cover missing near the school', 'confirmed', interval '8 days', interval '8 days'),
  ('Deep pothole in the car park lane', 'confirmed', interval '2 days', interval '2 days')
) as s(title, state, age, last)
where p.title = s.title and p.state = 'unconfirmed';

update users u set name = p.name from problem p where p.user_id = u.id and u.name is null;

insert into comment (problem_id, user_id, anonymous, name, text, created, confirmed, state, cobrand, lang, mark_fixed, mark_open, problem_state)
select p.id, u.id, false, u.name, c.text, now() - c.age, now() - c.age, 'confirmed', 'baiki', 'en-gb', c.fixed, false, c.pstate
from (values
  ('Large pothole near the bus stop', 'farid@example.com', 'Still there tonight and it is getting bigger after the rain. Please be careful when riding past.', interval '5 days', false, null),
  ('Large pothole near the bus stop', 'pegawai@dbkl.example.com', 'Thank you for your report. The site has been inspected and a contractor will patch the road this week. Warning cones are now in place around the hole.', interval '3 days', false, 'in progress'),
  ('Blocked drain floods the road when it rains', 'pegawai@dbkl.example.com', 'A team will clear the drain on Thursday morning. Please avoid parking along this stretch.', interval '1 day', false, 'action scheduled'),
  ('Fallen tree blocking one lane', 'pegawai@dbkl.example.com', 'The tree has been cut and removed. Both lanes are open again.', interval '7 days', false, 'fixed - council'),
  ('Graffiti on the pedestrian bridge', 'pegawai@dbkl.example.com', 'We have passed this to the cleaning contractor and will update once a date is set.', interval '10 days', false, 'investigating'),
  ('Pothole at the traffic light junction', 'aina@example.com', 'Patched last week and it looks good now. Thank you.', interval '6 days', true, 'fixed - user'),
  ('Lamp post flickering at night', 'pegawai@dbkl.example.com', 'The lamp has been replaced.', interval '11 days', false, 'fixed - council')
) as c(title, email, text, age, fixed, pstate)
join problem p on p.title = c.title
join users u on u.email = c.email
where not exists (select 1 from comment x where x.problem_id = p.id and x.text = c.text);
