# Reversión de la migración 0003 (retos de Code)
Hacer copia previa. Solo con aprobación humana. Orden de borrado:
```sql
drop function if exists public.pj_purgar_entregas(integer);
drop view if exists public.pj_center_users;
drop view if exists public.pj_centers;
drop table if exists public.pj_activity_results, public.pj_activity_submissions,
  public.pj_activity_attempts, public.pj_activity_publications,
  public.pj_activity_requirements, public.pj_activities;
```
Las tablas `PJ27_*` no se tocan.
