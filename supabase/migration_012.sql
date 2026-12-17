-- Migration 012: drop the columns retired by migration_011.
-- skills_other was merged into profiles.skills and skills_legacy was the
-- pre-011 backup; both were verified before dropping and nothing reads them.

alter table public.profiles drop column if exists skills_other;
alter table public.profiles drop column if exists skills_legacy;
