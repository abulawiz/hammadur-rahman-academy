begin;

create or replace function public.submit_admission_application(
  p_first_name text,
  p_last_name text,
  p_gender text,
  p_dob date,
  p_class_applied text,
  p_enrollment_type text,
  p_state_of_origin text,
  p_lga text,
  p_parent_name text,
  p_parent_phone text,
  p_parent_email text,
  p_parent_address text,
  p_previous_school text,
  p_last_class_passed text default null,
  p_medical_notes text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ref text;
begin
  if coalesce(length(btrim(p_first_name)), 0) not between 1 and 80
    or coalesce(length(btrim(p_last_name)), 0) not between 1 and 80
    or coalesce(p_gender, '') not in ('Male', 'Female')
    or p_dob is null
    or p_dob > current_date
    or coalesce(length(btrim(p_class_applied)), 0) not between 1 and 120
    or coalesce(length(btrim(p_enrollment_type)), 0) not between 1 and 80
    or coalesce(length(btrim(p_state_of_origin)), 0) not between 1 and 120
    or coalesce(length(btrim(p_lga)), 0) not between 1 and 120
    or coalesce(length(btrim(p_parent_name)), 0) not between 2 and 120
    or coalesce(length(btrim(p_parent_phone)), 0) not between 7 and 30
    or coalesce(length(btrim(p_parent_email)), 0) not between 3 and 254
    or coalesce(p_parent_email, '') !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}$'
    or coalesce(length(btrim(p_parent_address)), 0) not between 5 and 500
    or coalesce(length(btrim(p_previous_school)), 0) not between 1 and 200
    or coalesce(length(btrim(p_last_class_passed)), 0) > 120
    or coalesce(length(btrim(p_medical_notes)), 0) > 1000 then
    raise exception 'Please check the required application details.' using errcode = '22023';
  end if;

  insert into public.admission_applications (
    first_name,
    last_name,
    gender,
    dob,
    class_applied,
    enrollment_type,
    state_of_origin,
    lga,
    parent_name,
    parent_phone,
    parent_email,
    parent_address,
    previous_school,
    last_class_passed,
    medical_notes
  ) values (
    btrim(p_first_name),
    btrim(p_last_name),
    p_gender,
    p_dob,
    btrim(p_class_applied),
    btrim(p_enrollment_type),
    btrim(p_state_of_origin),
    btrim(p_lga),
    btrim(p_parent_name),
    btrim(p_parent_phone),
    lower(btrim(p_parent_email)),
    btrim(p_parent_address),
    btrim(p_previous_school),
    nullif(btrim(p_last_class_passed), ''),
    nullif(btrim(p_medical_notes), '')
  ) returning ref_number into v_ref;

  return v_ref;
end;
$$;

revoke all on function public.create_student_with_pin(text, text, text, text, text, date, text, text, text, text, text, text) from public, anon;
grant execute on function public.create_student_with_pin(text, text, text, text, text, date, text, text, text, text, text, text) to authenticated;

revoke all on function public.rotate_student_pin(bigint, text) from public, anon;
grant execute on function public.rotate_student_pin(bigint, text) to authenticated;

drop policy if exists staff_public_active_read on public.staff;

commit;
