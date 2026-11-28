-- Distingue los proyectos desarrollados por Kerveno de los conceptos ilustrativos.
alter table public.portfolio_projects
  drop constraint if exists portfolio_projects_kind_check;

alter table public.portfolio_projects
  add constraint portfolio_projects_kind_check
  check (kind in ('client', 'concept', 'own'));
