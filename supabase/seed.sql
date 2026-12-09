insert into public.app_links (play_store_url, app_store_url)
values ('https://play.google.com/store', 'https://www.apple.com/app-store/')
on conflict do nothing;

insert into public.contact_info (
  phone_numbers, emails, address_en, address_fr, whatsapp,
  working_hours_en, working_hours_fr, map_embed_url
)
values (
  '[]'::jsonb,
  '["hello@bujago.bi"]'::jsonb,
  'Bujumbura, Burundi',
  'Bujumbura, Burundi',
  '',
  '{"Monday":"8am-6pm","Tuesday":"8am-6pm","Wednesday":"8am-6pm","Thursday":"8am-6pm","Friday":"8am-6pm","Saturday":"8am-6pm"}'::jsonb,
  '{"Lundi":"8h-18h","Mardi":"8h-18h","Mercredi":"8h-18h","Jeudi":"8h-18h","Vendredi":"8h-18h","Samedi":"8h-18h"}'::jsonb,
  ''
)
on conflict do nothing;

insert into public.stats (label_en, label_fr, value, sort_order)
values
  ('Journeys completed', 'Trajets effectués', 0, 1),
  ('Local drivers', 'Chauffeurs locaux', 0, 2),
  ('Burundian cities', 'Villes burundaises', 1, 3)
on conflict do nothing;

insert into public.faq_items (
  question_en, question_fr, answer_en, answer_fr, sort_order, is_published
)
values
  (
    'Is BujaGo one app for riders and drivers?',
    'BujaGo est-elle une seule application pour passagers et chauffeurs ?',
    'Yes. Install BujaGo once, then choose Rider or Driver when you open the app.',
    'Oui. Installez BujaGo, puis choisissez Passager ou Chauffeur à l’ouverture.',
    1,
    true
  ),
  (
    'Can I agree on a fare before travelling?',
    'Puis-je convenir du tarif avant le trajet ?',
    'BujaGo lets riders and drivers review and agree on a fare before confirming a trip.',
    'BujaGo permet aux passagers et aux chauffeurs de consulter et convenir du tarif avant confirmation.',
    2,
    true
  )
on conflict do nothing;

insert into public.site_content (
  section, key, value_en, value_fr, value_en_json, value_fr_json
)
values
  (
    'hero',
    'content',
    null,
    null,
    '{"eyebrow":"Made for the way Burundi moves","headline":"Your city, moving together.","subtitle":"BujaGo connects people and places with a fairer, friendlier way to get around.","downloadLabel":"Get the app","roleNote":"One app for everyone. Choose Rider or Driver after installing."}'::jsonb,
    '{"eyebrow":"Pensé pour les déplacements au Burundi","headline":"Le Burundi avance ensemble.","subtitle":"BujaGo rapproche les personnes et les lieux avec une façon plus juste et plus conviviale de se déplacer.","downloadLabel":"Télécharger l’application","roleNote":"Une seule application pour tous. Choisissez Passager ou Chauffeur après l’installation."}'::jsonb
  ),
  (
    'about',
    'content',
    null,
    null,
    '{"title":"Moving Burundi forward, together","body":"BujaGo is a homegrown ride-hailing service bringing riders and drivers together.","mission":{"title":"Our mission","description":"Make everyday journeys more accessible and create meaningful earning opportunities."},"vision":{"title":"Our vision","description":"A Burundi where getting where you need to go is dependable and within reach."},"stats":[]}'::jsonb,
    '{"title":"Faire avancer le Burundi, ensemble","body":"BujaGo est un service de transport conçu ici, qui rapproche passagers et chauffeurs.","mission":{"title":"Notre mission","description":"Rendre les déplacements du quotidien plus accessibles et créer de vraies opportunités de revenus."},"vision":{"title":"Notre vision","description":"Un Burundi où se déplacer est fiable et à la portée de chacun."},"stats":[]}'::jsonb
  )
on conflict (section, key) do update
set
  value_en = excluded.value_en,
  value_fr = excluded.value_fr,
  value_en_json = excluded.value_en_json,
  value_fr_json = excluded.value_fr_json,
  updated_at = now();

-- After creating the first auth user in the Supabase Auth dashboard:
-- update public.profiles
-- set role = 'super_admin', email = '<first-admin-email>'
-- where email = '<first-admin-email>';
