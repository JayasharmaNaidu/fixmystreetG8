insert into body (name, send_method)
select 'Dewan Bandaraya Kuala Lumpur', 'Email'
where not exists (select 1 from body where name = 'Dewan Bandaraya Kuala Lumpur');

insert into body_areas (body_id, area_id)
select id, 161 from body where name = 'Dewan Bandaraya Kuala Lumpur'
on conflict do nothing;

insert into contacts (body_id, category, email, state, editor, whenedited, note)
select b.id, c.category, 'aduan@dbkl.example.com', 'confirmed', 'seed', now(), 'Sample data for the wrapper'
from body b, (values ('Pothole'), ('Street light'), ('Rubbish'), ('Blocked drain'), ('Fallen tree'), ('Road sign'), ('Graffiti'), ('Other')) as c(category)
where b.name = 'Dewan Bandaraya Kuala Lumpur'
on conflict (body_id, category) do nothing;

insert into users (email, email_verified, name, from_body)
select 'pegawai@dbkl.example.com', true, 'Pegawai Aduan DBKL', id from body where name = 'Dewan Bandaraya Kuala Lumpur'
and not exists (select 1 from users where email = 'pegawai@dbkl.example.com');
