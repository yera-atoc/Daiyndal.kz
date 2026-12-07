-- materials қоймасы жабық: файлдар тек /api/files арқылы (сессия тексеріліп, 10 минуттық сілтемемен) ашылады
update storage.buckets set public = false where id = 'materials';
drop policy if exists materials_bucket_read on storage.objects;

-- Supabase Security Advisor түзетулері
alter view public.questions_public set (security_invoker = on);
alter view public.leaderboard set (security_invoker = on);
revoke select on public.questions_public from anon, authenticated;
revoke select on public.leaderboard from anon, authenticated;
alter function public.prune_logs() set search_path = public;
alter function public.materials_sync_url() set search_path = public;
revoke execute on function public.handle_new_user() from anon, authenticated, public;
