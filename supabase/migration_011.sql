-- Migration 011: split Languages out of Skills; Skills become free-entry tags.
--
-- Before: profiles.skills held checkbox *labels* in whatever UI language the
-- LALider had selected when ticking them ("English" / "Ingles" / ..., unaccented here),
-- plus a separate free-text profiles.skills_other.
-- After:
--   profiles.languages - language codes 'pt' / 'en' / 'es', plus any free-text
--                        languages entered under "Other".
--   profiles.skills    - free-entry skill tags (the former non-language
--                        checkbox labels are kept with their full text, and
--                        skills_other is split on commas/semicolons).
--
-- Lossless and idempotent:
--   * The original skills array is copied to profiles.skills_legacy. A row is
--     migrated only while skills_legacy is null, so re-running never touches a
--     row twice (and never overwrites edits made after the first run).
--   * profiles.skills_other is NOT modified or dropped. The app no longer reads
--     or writes it; drop it in a later migration once this has been verified.

alter table public.profiles add column if not exists languages text[];
alter table public.profiles add column if not exists skills_legacy text[];

with lang_map(label, code) as (
  values
    -- Accented labels are written as Unicode escapes so the file is pure ASCII
    -- and survives copy/paste (\00EA = e-circumflex, \00E9 = e-acute, \00F1 = n-tilde).
    ('portuguese', 'pt'), (U&'portugu\00EAs', 'pt'), (U&'portugu\00E9s', 'pt'),
    ('english',    'en'), (U&'ingl\00EAs',    'en'), (U&'ingl\00E9s',    'en'),
    ('spanish',    'es'), ('espanhol',  'es'), (U&'espa\00F1ol',   'es')
),
todo as (
  select id, coalesce(skills, '{}') as old_skills, skills_other
  from public.profiles
  where skills_legacy is null
    and (cardinality(skills) > 0 or nullif(trim(skills_other), '') is not null)
),
items as (
  select t.id, trim(x.item) as item, x.ord
  from todo t
  cross join lateral unnest(
    t.old_skills || regexp_split_to_array(coalesce(t.skills_other, ''), '[,;]')
  ) with ordinality as x(item, ord)
  where trim(x.item) <> ''
),
langs as (
  select i.id, array_agg(distinct m.code) as codes
  from items i
  join lang_map m on lower(i.item) = m.label
  group by i.id
),
tags as (
  select id, array_agg(item order by ord) as tags
  from (
    select distinct on (i.id, lower(i.item)) i.id, i.item, i.ord
    from items i
    left join lang_map m on lower(i.item) = m.label
    where m.code is null
    order by i.id, lower(i.item), i.ord
  ) d
  group by id
)
update public.profiles p
set
  skills_legacy = t.old_skills,
  languages = (
    select array_agg(c order by coalesce(array_position(array['pt', 'en', 'es'], c), 99), c)
    from (select distinct unnest(coalesce(p.languages, '{}') || coalesce(l.codes, '{}')) as c) u
  ),
  skills = g.tags
from todo t
left join langs l on l.id = t.id
left join tags g on g.id = t.id
where p.id = t.id;
