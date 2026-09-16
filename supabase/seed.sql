-- MP LEAD starter data.
-- Programme structure and public content come from the existing site copy.
-- People (fellows, mentors, applicants) are SAMPLE records so every dashboard
-- has something to show; delete them from the admin once real data exists.
-- Replace the __PW_*__ placeholders with real passwords before running.

create or replace function pg_temp.mk_user(p_email text, p_name text, p_role public.app_role, p_pw text, p_state text default null)
returns uuid language plpgsql as $$
declare v_id uuid := gen_random_uuid();
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change)
  values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt(p_pw, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', p_name),
    now(), now(), '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id, v_id::text,
    jsonb_build_object('sub', v_id::text, 'email', p_email, 'email_verified', true), 'email', now(), now(), now());
  update public.profiles set role = p_role, full_name = p_name, state = p_state where id = v_id;
  return v_id;
end $$;

-- ------------------------------------------------------------- journey
insert into public.journey_stages (stage_no, key, title, week_label, description) values
 (1,'orientation','Orientation','Week 1','Fellows arrive, meet their batch, and are introduced to the fellowship''s structure, expectations and the institutions they''ll engage with.'),
 (2,'training','Training','Weeks 2–3','Structured sessions on public policy fundamentals, governance frameworks, and research methods for field engagement.'),
 (3,'workshops','Workshops','Weeks 3–4','Hands-on workshops with practitioners across policy, communication and administration sharpen the fellows'' working skillset.'),
 (4,'institutions','Institutional Exposure','Weeks 4–5','Direct exposure to constitutional offices and ministries — observing protocol, process and the machinery of the state.'),
 (5,'field','Field Engagement','Weeks 5–6','Fellows travel to their project districts for ground-level fieldwork — interviews, site visits and data collection.'),
 (6,'mentorship','Mentorship','Ongoing','Each fellow is paired with a mentor for regular guidance on their research question, fieldwork and final project direction.'),
 (7,'research','Research','Weeks 6–7','Fieldwork is synthesised into structured findings, insights and draft policy recommendations under mentor review.'),
 (8,'project','Final Project','Week 8','Fellows deliver a final report and presentation — a concrete, actionable contribution to their focus area.'),
 (9,'graduation','Graduation','Week 8','Fellows graduate into the MP LEAD alumni network — carrying the fellowship''s perspective into their careers.');

-- ------------------------------------------------------------- batches
insert into public.batches (code, name, status, applications_open, starts_on, ends_on, description) values
 ('B03','Batch 03','completed',false,'2026-01-12','2026-03-08','Third cohort of the fellowship.'),
 ('B04','Batch 04','active',false,'2026-08-17','2026-10-11','Current cohort, in field engagement.'),
 ('B05','Batch 05','planned',true,'2027-01-11','2027-03-07','Applications open.');

do $$
declare
  b3 uuid := (select id from public.batches where code='B03');
  b4 uuid := (select id from public.batches where code='B04');
  b5 uuid := (select id from public.batches where code='B05');
  u_super uuid; u_fadmin uuid; u_pr uuid; u_mentor uuid; u_rev uuid; u_fellow uuid;
  m1 uuid; m2 uuid; m3 uuid;
  f uuid; fids uuid[] := '{}';
  names text[] := array['Ananya Rao','Kabir Menon','Ishita Verma','Rohan Deshmukh','Meera Nair','Arjun Singh',
                        'Priya Kulkarni','Farhan Qureshi','Sneha Das','Vikram Choudhary','Lavanya Iyer','Tenzin Norbu'];
  states text[] := array['Maharashtra','Kerala','Uttar Pradesh','Maharashtra','Kerala','Punjab',
                         'Karnataka','Jammu and Kashmir','West Bengal','Rajasthan','Tamil Nadu','Sikkim'];
  edu text[] := array['M.A. Public Policy','B.Tech, Civil Engineering','LL.B.','M.A. Economics','MSW','B.A. Political Science',
                      'M.Sc. Development Studies','MBA','M.A. Sociology','B.Sc. Agriculture','M.A. Public Administration','B.A. Journalism'];
  i int;
  e_orient uuid; e_train uuid; e_ws uuid; e_parl uuid; e_field uuid; e_mentor uuid; e_final uuid; e_grad uuid; e_deadline uuid;
  a1 uuid; a2 uuid; a3 uuid; a4 uuid;
  p uuid;
begin
  u_super  := pg_temp.mk_user('admin@mplead.test','Programme Director','super_admin','__PW_SUPER__','Delhi');
  u_fadmin := pg_temp.mk_user('fellowship@mplead.test','Fellowship Manager','fellowship_admin','__PW_FADMIN__','Delhi');
  u_pr     := pg_temp.mk_user('media@mplead.test','Media & PR Lead','pr_admin','__PW_PR__','Delhi');
  u_mentor := pg_temp.mk_user('mentor@mplead.test','Dr. Radhika Sen','mentor','__PW_MENTOR__','Delhi');
  u_rev    := pg_temp.mk_user('reviewer@mplead.test','Selection Reviewer','reviewer','__PW_REVIEWER__','Delhi');
  update public.profiles set must_change_password = false where id in (u_super,u_fadmin,u_pr,u_mentor,u_rev);

  insert into public.mentors (profile_id, full_name, email, designation, organisation, expertise, bio)
  values (u_mentor,'Dr. Radhika Sen','mentor@mplead.test','Senior Fellow, Public Health Policy','Sample Policy Institute',
          array['Public health','Field research','Programme evaluation'],
          'Sample mentor profile. Works on last-mile health delivery and district-level programme evaluation.')
  returning id into m1;
  insert into public.mentors (full_name, email, designation, organisation, expertise, bio) values
   ('Arvind Mathur','arvind.mathur@mplead.test','Former Municipal Commissioner (sample)','Independent',
    array['Urban governance','Grievance redressal','Municipal finance'],'Sample mentor profile focused on city administration.')
  returning id into m2;
  insert into public.mentors (full_name, email, designation, organisation, expertise, bio) values
   ('Nandini Krishnan','nandini.k@mplead.test','Legislative Research Lead (sample)','Sample Legislative Research Centre',
    array['Legislative process','Parliamentary questions','Policy writing'],'Sample mentor profile focused on legislative research.')
  returning id into m3;

  for i in 1..array_length(names,1) loop
    if i = 1 then
      u_fellow := pg_temp.mk_user('fellow@mplead.test', names[i], 'fellow', '__PW_FELLOW__', states[i]);
      f := u_fellow;
    else
      f := pg_temp.mk_user(lower(replace(names[i],' ','.'))||'@mplead.test', names[i], 'fellow',
                           encode(extensions.gen_random_bytes(18),'base64'), states[i]);
    end if;
    update public.profiles set education = edu[i],
      skills = case (i % 3) when 0 then array['Field interviews','Data analysis','Report writing']
                            when 1 then array['Policy research','Public speaking','Excel']
                            else array['Stakeholder mapping','GIS','Writing'] end,
      bio = 'Sample fellow profile for '||names[i]||'.',
      phone = '+91 98' || lpad((10000000 + i * 7919)::text, 8, '0')
    where id = f;
    insert into public.fellows (profile_id, batch_id, mentor_id, status, current_stage, joined_on, notes)
    values (f, b4, case (i % 3) when 1 then m1 when 2 then m2 else m3 end, 'active', 5, '2026-08-17', 'Sample record')
    returning id into f;
    fids := fids || f;
  end loop;

  -- ---------------------------------------------------------- events for batch 04
  insert into public.events (batch_id, kind, title, description, starts_at, ends_at, venue, speaker, is_public, cover_url) values
   (b4,'orientation','Cohort Orientation','The batch meets for the first time. Fellowship structure, expectations and the institutions ahead are introduced.',
    '2026-08-17 10:00+05:30','2026-08-17 17:00+05:30','New Delhi','Programme Director',true,'/images/mplead-founder-address.jpg') returning id into e_orient;
  insert into public.events (batch_id, kind, title, description, starts_at, ends_at, venue, speaker, is_public, cover_url) values
   (b4,'training','Public Policy Foundations','Structured sessions on policy fundamentals, governance frameworks and research methods before fieldwork begins.',
    '2026-08-24 10:00+05:30','2026-08-24 16:00+05:30','New Delhi','Programme faculty',true,'/images/mplead-auditorium.jpg') returning id into e_train;
  insert into public.events (batch_id, kind, title, description, starts_at, ends_at, venue, speaker, is_public, cover_url) values
   (b4,'workshop','Writing a Policy Brief','A practitioner workshop on turning research into a two-page brief a decision-maker will read.',
    '2026-09-02 11:00+05:30','2026-09-02 15:00+05:30','New Delhi','Nandini Krishnan',false,'/images/mplead-fellows-listening.jpg') returning id into e_ws;
  insert into public.events (batch_id, kind, title, description, starts_at, ends_at, venue, speaker, is_public, cover_url) values
   (b4,'parliament_visit','Institutional Exposure Week','Direct engagement with constitutional offices and ministries — observing protocol, process and the machinery of the state.',
    '2026-09-08 09:30+05:30','2026-09-11 17:00+05:30','New Delhi',null,true,'/images/mplead-officials-panel.jpg') returning id into e_parl;
  insert into public.events (batch_id, kind, title, description, starts_at, ends_at, venue, is_public, cover_url) values
   (b4,'field_visit','District Field Engagement','Fellows travel to their project districts for ground-level fieldwork — interviews, site visits and data collection.',
    '2026-09-14 09:00+05:30','2026-09-25 18:00+05:30','Project districts',true,'/images/mplead-haryana-bhawan.jpg') returning id into e_field;
  insert into public.events (batch_id, kind, title, description, starts_at, ends_at, venue, is_public) values
   (b4,'mentor_meeting','Mid-fellowship mentor check-ins','One-to-one reviews of fieldwork progress with each mentor.',
    '2026-09-28 10:00+05:30','2026-09-28 17:00+05:30','Online',false) returning id into e_mentor;
  insert into public.events (batch_id, kind, title, description, starts_at, venue, is_public) values
   (b4,'deadline','Final report submission','Final project reports are due on the portal.',
    '2026-10-05 23:59+05:30','Fellow portal',false) returning id into e_deadline;
  insert into public.events (batch_id, kind, title, description, starts_at, ends_at, venue, is_public, cover_url) values
   (b4,'fellowship_event','Final Project Presentations','Each fellow presents their final report and recommendations to a review panel.',
    '2026-10-08 10:00+05:30','2026-10-08 18:00+05:30','New Delhi',true,'/images/mplead-fellow-speaking.jpg') returning id into e_final;
  insert into public.events (batch_id, kind, title, description, starts_at, ends_at, venue, is_public, cover_url) values
   (b4,'graduation','Graduation & Alumni Induction','Fellows graduate into the MP LEAD alumni network.',
    '2026-10-11 16:00+05:30','2026-10-11 19:00+05:30','New Delhi',true,'/images/mplead-group-portrait.jpg') returning id into e_grad;

  -- attendance for past sessions (a realistic mix)
  for i in 1..array_length(fids,1) loop
    insert into public.attendance (event_id, fellow_id, status, marked_by) values
      (e_orient, fids[i], 'present', u_fadmin),
      (e_train, fids[i], case when i = 4 then 'late'::public.attendance_status else 'present' end, u_fadmin),
      (e_ws, fids[i], case when i in (4,9) then 'absent'::public.attendance_status when i = 6 then 'excused' else 'present' end, u_fadmin),
      (e_parl, fids[i], case when i = 4 then 'absent'::public.attendance_status else 'present' end, u_fadmin),
      (e_field, fids[i], case when i = 9 then 'late'::public.attendance_status else 'present' end, u_fadmin);
  end loop;

  -- ---------------------------------------------------------- curriculum
  insert into public.modules (batch_id, stage_no, kind, title, description, facilitator, week, sort) values
   (b4,1,'module','How the Indian state is organised','Union, state and local government; the separation of powers; where fellows will be placed.','Programme faculty',1,1),
   (b4,2,'module','Reading a bill and an Act','From draft bill to gazette notification: stages, committees and amendments.','Programme faculty',2,2),
   (b4,2,'reading','Research methods for fieldwork','Sampling, interview protocols, consent and field notes.','Programme faculty',2,3),
   (b4,3,'workshop','Writing a policy brief','Structure, evidence and the one-page summary.','Nandini Krishnan',3,4),
   (b4,3,'video','Asking a Parliamentary Question','Recorded explainer on how questions are drafted, admitted and answered.','Programme faculty',3,5),
   (b4,4,'expert_session','Inside a ministry: files and decisions','A retired civil servant on how a file moves.','Guest speaker',4,6),
   (b4,5,'module','Field ethics and safety','Working with communities, officials and sensitive data.','Programme faculty',5,7),
   (b4,7,'quiz','Research synthesis check','Short quiz on coding interviews and triangulating findings.','Programme faculty',6,8);

  insert into public.module_completions (module_id, fellow_id)
  select m.id, fe from public.modules m cross join unnest(fids) fe where m.batch_id = b4 and m.sort <= 5;

  -- ---------------------------------------------------------- assignments
  insert into public.assignments (batch_id, title, instructions, due_at, max_score, created_by) values
   (b4,'Stakeholder map for your project district','Map every office, elected representative and community group relevant to your research question. Submit as a PDF or a link.','2026-09-04 23:59+05:30',10,u_fadmin) returning id into a1;
  insert into public.assignments (batch_id, title, instructions, due_at, max_score, created_by) values
   (b4,'Institutional exposure reflection','In 600–800 words, describe one decision you watched being made and what surprised you about how it happened.','2026-09-13 23:59+05:30',10,u_fadmin) returning id into a2;
  insert into public.assignments (batch_id, title, instructions, due_at, max_score, created_by) values
   (b4,'Field interview log — week 1','Upload your coded interview log (minimum 10 interviews) using the template in Resources.','2026-09-20 23:59+05:30',10,u_fadmin) returning id into a3;
  insert into public.assignments (batch_id, title, instructions, due_at, max_score, created_by) values
   (b4,'Draft policy recommendations','Share three draft recommendations with the evidence behind each. Your mentor will review them.','2026-09-30 23:59+05:30',20,u_fadmin) returning id into a4;

  for i in 1..array_length(fids,1) loop
    insert into public.submissions (assignment_id, fellow_id, body, status, score, feedback, reviewed_by, reviewed_at, submitted_at)
    values (a1, fids[i], 'Stakeholder map attached.', 'approved', 7 + (i % 4), 'Clear map. Add the district planning office.', u_fadmin, '2026-09-06', '2026-09-04 20:00+05:30');
    if i not in (4, 9) then
      insert into public.submissions (assignment_id, fellow_id, body, status, submitted_at, score, feedback, reviewed_by, reviewed_at)
      values (a2, fids[i], 'Reflection on a committee meeting observed during exposure week.',
              case when i in (2,5) then 'changes_requested'::public.submission_status when i < 7 then 'approved' else 'submitted' end,
              '2026-09-13 18:00+05:30',
              case when i < 7 and i not in (2,5) then 8 end,
              case when i in (2,5) then 'Good start — add what you would change and why.' when i < 7 then 'Thoughtful and specific.' end,
              case when i < 7 then u_fadmin end,
              case when i < 7 then now() - interval '1 day' end);
    end if;
  end loop;

  -- ---------------------------------------------------------- projects
  insert into public.projects (fellow_id, batch_id, mentor_id, title, slug, category, state, district, summary, objectives, methodology, status, progress, cover_url, metrics, is_published, published_at)
  values (null, b3, m1, 'Last-Mile Immunisation in Tribal Blocks', 'last-mile-immunisation-tribal-blocks', 'Public Health', null, null,
    'A district-level study on cold-chain gaps and community trust, producing field-tested recommendations adopted by two block offices.',
    array['Map cold-chain gaps across three districts','Understand drivers of vaccine hesitancy','Recommend fixes block offices can adopt'],
    'Sixty-plus interviews with health workers, families and block officials, plus facility audits.',
    'completed', 100, '/images/mplead-fellows-listening.jpg',
    '[{"value":"3","label":"Districts"},{"value":"60+","label":"Interviews"},{"value":"1","label":"Policy brief"}]', true, '2026-03-20');
  insert into public.projects (fellow_id, batch_id, mentor_id, title, slug, category, summary, objectives, methodology, status, progress, cover_url, metrics, is_published, published_at)
  values (null, b3, m2, 'Municipal Grievance Redressal Redesign', 'municipal-grievance-redressal-redesign', 'Urban Governance',
    'Mapping citizen complaint flows across a mid-sized municipal corporation to cut average resolution time.',
    array['Trace how a complaint moves through the corporation','Find where complaints stall','Design a faster routing model'],
    'Process mapping across eight wards, complaint log analysis and interviews with ward officers.',
    'completed', 100, '/images/mplead-cohort-room.jpg',
    '[{"value":"1","label":"City"},{"value":"8","label":"Wards"},{"value":"40%","label":"Faster target"}]', true, '2026-03-20');

  for i in 1..array_length(fids,1) loop
    insert into public.projects (fellow_id, batch_id, mentor_id, title, slug, category, state, district, summary, objectives, status, progress)
    values (fids[i], b4, case (i % 3) when 1 then m1 when 2 then m2 else m3 end,
      (array['Anganwadi nutrition tracking in Nashik','Coastal fisheries welfare access','Legal aid awareness in rural courts',
             'Drought-relief disbursement delays','Kudumbashree enterprise credit','Stubble burning alternatives uptake',
             'Tank rejuvenation under MGNREGA','Youth skilling in border districts','Flood early-warning last mile',
             'Groundwater data for panchayats','School dropout tracking in Madurai','Homestay tourism livelihoods'])[i],
      'b04-project-' || i,
      (array['Nutrition','Livelihoods','Justice','Disaster Relief','Livelihoods','Environment','Water','Skilling','Disaster Relief','Water','Education','Tourism'])[i],
      states[i], null,
      'Sample project summary. Field research on implementation gaps and practical recommendations for the district administration.',
      array['Identify implementation gaps','Interview beneficiaries and officials','Recommend fixes the district can adopt'],
      case when i in (3, 8) then 'approved'::public.project_status when i = 12 then 'proposed' else 'in_progress' end,
      case when i in (3, 8) then 20 when i = 12 then 5 else 35 + (i * 3) % 30 end)
    returning id into p;
    insert into public.project_milestones (project_id, title, due_on, is_done, sort) values
      (p,'Topic approved','2026-08-28', i <> 12, 1),
      (p,'Stakeholder map','2026-09-04', i <> 12, 2),
      (p,'Field interviews complete','2026-09-25', false, 3),
      (p,'Draft recommendations','2026-09-30', false, 4),
      (p,'Final report','2026-10-05', false, 5),
      (p,'Presentation','2026-10-08', false, 6);
    insert into public.project_updates (project_id, author_id, kind, body, progress, created_at)
    select p, pr.profile_id, 'update', 'Completed the first round of district interviews; scheduling follow-ups with the block office.', 40, now() - interval '2 days'
    from public.fellows pr where pr.id = fids[i] and i <> 12;
  end loop;

  -- ---------------------------------------------------------- mentorship
  insert into public.mentor_sessions (mentor_id, fellow_id, scheduled_at, duration_min, agenda, meeting_link, status) values
   (m1, fids[1], '2026-09-18 16:00+05:30', 45, 'Review interview log and sampling plan', 'https://meet.google.com/', 'confirmed'),
   (m1, fids[1], '2026-09-04 16:00+05:30', 30, 'Refine research question', null, 'completed'),
   (m1, fids[4], '2026-09-19 11:00+05:30', 30, 'Catch up on missed workshop', null, 'requested');
  insert into public.mentor_questions (fellow_id, mentor_id, question, answer, answered_at) values
   (fids[1], m1, 'Should I interview anganwadi workers before or after the CDPO?', 'After — you''ll ask sharper questions once you know how the block office sees the problem.', now() - interval '3 days'),
   (fids[1], m1, 'How many interviews are enough for a block-level finding?', null, null);

  -- ---------------------------------------------------------- announcements & messages
  insert into public.announcements (batch_id, category, title, body, is_pinned, created_by, published_at) values
   (b4,'deadline','Field interview log due 20 September','Upload your coded interview log on the Tasks page before 11:59 pm on 20 September.', true, u_fadmin, now() - interval '1 day'),
   (b4,'update','Field-visit reimbursement forms are open','Submit travel bills for District Field Engagement through the finance desk by 30 September.', false, u_fadmin, now() - interval '2 days'),
   (b4,'event','Mid-fellowship check-ins on 28 September','Each fellow has a 30-minute slot with their mentor. Check the calendar for your time.', false, u_fadmin, now() - interval '4 days'),
   (null,'notice','Batch 05 applications are open','Applications for Batch 05 are open. Share the apply link with peers who should be in the room.', false, u_pr, now() - interval '6 days');
  update public.announcements set show_on_website = true where batch_id is null;

  insert into public.messages (sender_id, recipient_id, audience, subject, body) values
   (u_fadmin, (select profile_id from public.fellows where id = fids[1]), 'individual', 'Your exposure reflection',
    'Great reflection — the panel would like to use an excerpt in the Batch 04 newsletter. Are you comfortable with that?');

  -- ---------------------------------------------------------- resources
  insert into public.resources (title, category, description, author, url, published_on, tags, created_by) values
   ('The Constitution of India','policy','Full text, as amended, published by the Legislative Department.','Legislative Department, Government of India','https://legislative.gov.in/constitution-of-india/',null,array['constitution','core'],u_fadmin),
   ('Lok Sabha Rules of Procedure','parliamentary','Rules of Procedure and Conduct of Business in Lok Sabha.','Lok Sabha Secretariat','https://sansad.in/ls',null,array['parliament','procedure'],u_fadmin),
   ('Rajya Sabha — Questions and Debates','parliamentary','Search questions, answers and debates in the Council of States.','Rajya Sabha Secretariat','https://sansad.in/rs',null,array['parliament','questions'],u_fadmin),
   ('PRS Legislative Research — Bills tracker','research_paper','Independent summaries and analysis of bills before Parliament.','PRS Legislative Research','https://prsindia.org/billtrack',null,array['bills','analysis'],u_fadmin),
   ('Economic Survey','gov_report','Annual review of the Indian economy by the Ministry of Finance.','Ministry of Finance','https://www.indiabudget.gov.in/economicsurvey/',null,array['economy'],u_fadmin),
   ('NITI Aayog reports','gov_report','Policy papers and evaluation reports from NITI Aayog.','NITI Aayog','https://www.niti.gov.in/reports',null,array['policy','evaluation'],u_fadmin),
   ('Open Government Data Platform','research_paper','Datasets published by ministries and departments.','Government of India','https://data.gov.in',null,array['data'],u_fadmin),
   ('Policy brief template','template','Two-page brief structure: problem, evidence, options, recommendation.','MP LEAD',null,null,array['writing'],u_fadmin),
   ('Field interview log template','template','Columns for respondent type, location, consent, codes and quotes.','MP LEAD',null,null,array['fieldwork'],u_fadmin),
   ('Reading list: how the state works','reading','Curated readings for weeks 1–3 of the fellowship.','MP LEAD',null,null,array['reading'],u_fadmin);

  -- ---------------------------------------------------------- feedback
  insert into public.feedback (fellow_id, kind, event_id, rating, comments) values
   (fids[1],'session',e_ws,5,'The brief-writing exercise was the most useful hour so far.'),
   (fids[2],'session',e_ws,4,'Would like more examples from state governments.'),
   (fids[3],'session',e_parl,5,'Seeing question hour live changed how I think about accountability.');
  insert into public.feedback (fellow_id, kind, mentor_id, rating, comments) values
   (fids[1],'mentor',m1,5,'Always pushes me to be specific.');

  -- ---------------------------------------------------------- batch 03 alumni + credentials
  insert into public.alumni (full_name, batch_id, state, current_position, organisation, sector, bio, is_public) values
   ('Aditi Bhatt', b3, 'Gujarat', 'Research Associate (sample)', 'State policy think tank', 'Policy research', 'Sample alumni profile.', true),
   ('Siddharth Rawat', b3, 'Uttarakhand', 'Legislative Assistant (sample)', 'Office of an MP', 'Legislative', 'Sample alumni profile.', true),
   ('Zoya Khan', b3, 'Telangana', 'Programme Officer (sample)', 'District administration project', 'Public administration', 'Sample alumni profile.', true);
  insert into public.alumni_updates (alumni_id, kind, title, body, happened_on)
  select id, 'career', 'Joined '||organisation, 'Sample career update.', '2026-05-01' from public.alumni;

  -- sample fellow's credentials show the pipeline (pending until graduation)
  insert into public.credentials (fellow_id, kind, serial, status, title, eligibility) values
   (fids[1], 'certificate', 'MPL-B04-0001', 'pending', 'Certificate of Completion — MP LEAD Fellowship, Batch 04',
    '{"attendance_min":85,"submissions_required":4,"final_project":true}'),
   (fids[1], 'lor', 'MPL-B04-L0001', 'pending', 'Letter of Recommendation', '{}');

  -- ---------------------------------------------------------- applications for batch 05
  insert into public.applications (batch_id, full_name, email, phone, state, district, education_level, institution, field_of_study,
      experience_level, occupation, focus_area, motivation, status, assigned_reviewer, created_at)
  select b5, n, lower(replace(n,' ','.'))||'@example.com', '+91 90000 0000'||g, s, null, ed, 'Sample University', fos,
      ex, occ, fa,
      'I want to understand how decisions are actually made inside government institutions so that my work on '||lower(fa)||' can move from analysis to implementation. This is a sample application used to populate the admin dashboard.',
      st::public.application_status, case when g % 2 = 0 then u_rev end, now() - (g || ' days')::interval
  from (values
    (1,'Harsh Vardhan','Bihar','Graduate','Economics','0-1 years','Student','Education','submitted'),
    (2,'Pooja Nambiar','Kerala','Postgraduate','Public Policy','1-3 years','Research assistant','Health','screening'),
    (3,'Aman Gupta','Delhi','Graduate','Political Science','0-1 years','Student','Governance','submitted'),
    (4,'Rhea Fernandes','Goa','Postgraduate','Sociology','1-3 years','NGO associate','Gender','shortlisted'),
    (5,'Mohit Yadav','Haryana','Graduate','Engineering','3+ years','Engineer','Urban governance','interview'),
    (6,'Sana Mir','Jammu and Kashmir','Postgraduate','Law','1-3 years','Advocate','Justice','interview'),
    (7,'Karthik Reddy','Andhra Pradesh','Graduate','Agriculture','1-3 years','Agri-entrepreneur','Agriculture','on_hold'),
    (8,'Divya Joshi','Madhya Pradesh','Postgraduate','Development Studies','1-3 years','Fellow, state programme','Livelihoods','selected'),
    (9,'Nikhil Bose','West Bengal','Graduate','Journalism','0-1 years','Reporter','Media','rejected'),
    (10,'Ayesha Siddiqui','Uttar Pradesh','Postgraduate','Public Administration','3+ years','Consultant','Governance','shortlisted'),
    (11,'Gurpreet Kaur','Punjab','Graduate','Environmental Science','0-1 years','Student','Environment','submitted'),
    (12,'Lalremruata','Mizoram','Graduate','History','1-3 years','Teacher','Education','screening')
  ) as t(g,n,s,ed,fos,ex,occ,fa,st);

  insert into public.application_reviews (application_id, reviewer_id, score_motivation, score_experience, score_communication, score_fit, recommendation, notes)
  select id, u_rev, 4, 3, 4, 4, 'yes', 'Clear motivation, relevant field exposure.' from public.applications
  where status in ('shortlisted','interview','selected');
  insert into public.interviews (application_id, scheduled_at, mode, location, panel, status, created_by)
  select id, '2026-09-22 11:00+05:30', 'online', 'Video call', 'Programme Director, Selection Reviewer', 'scheduled', u_fadmin
  from public.applications where status = 'interview';

  -- ---------------------------------------------------------- CMS
  insert into public.site_settings (key, value) values
   ('hero', '{"eyebrow":"Batch 05 — Applications open","title":"Step inside the rooms where India is governed.","subtitle":"A two-month immersion into Parliament, ministries and districts — for India''s most driven young minds.","primary_cta":"Apply for Batch 05","secondary_cta":"Explore the fellowship"}'),
   ('impact', '{"applicants":5000,"fellows":40,"women_percent":62,"states":18,"duration_months":2,"note":"Programme figures published by MP LEAD."}'),
   ('contact', '{"email":"","phone":"","address":"MP LEAD Programme Office, New Delhi","hours":"Mon–Fri, 10:00–18:00 IST"}'),
   ('about', '{"title":"About MP LEAD","body":"MP LEAD — the Legislative Exposure & Administrative Development Fellowship — places a small, deliberately diverse cohort inside the institutions that run the republic, paired with rigorous training, mentorship and a real field project."}'),
   ('social', '{"x":"","linkedin":"","instagram":"","youtube":""}');

  insert into public.faqs (question, answer, category, sort) values
   ('Who can apply?','Indian citizens who are graduates or final-year students, from any discipline, with a serious interest in public policy and governance.','Eligibility',1),
   ('How long is the fellowship?','Two months, in nine stages: orientation, training, workshops, institutional exposure, field engagement, mentorship, research, final project and graduation.','Programme',2),
   ('Is there a fee?','Details for Batch 05 are published with the call for applications. Contact the programme office if anything is unclear.','Programme',3),
   ('How are fellows selected?','Applications are screened, shortlisted candidates are reviewed against a rubric, and finalists are interviewed by a panel.','Selection',4),
   ('How do I check my application status?','Use the Track page with your reference code and the email you applied with.','Selection',5),
   ('Do fellows get a certificate?','Fellows who meet the attendance and submission requirements receive a verifiable certificate; letters of recommendation are issued on merit.','Programme',6);

  insert into public.posts (kind, title, slug, excerpt, body, cover_url, author_name, category, read_minutes, status, publish_at) values
   ('story','What the corridors teach you that the syllabus cannot','what-the-corridors-teach-you',
    'Observing a ministry at work reframes what policy actually is — less a document, more a negotiation between people, files and time.',
    E'Policy looks tidy on paper. A problem, a set of options, a recommendation.\n\nInside a ministry, it looks different. A file moves between desks. Each desk adds a note. Some notes ask questions that have nothing to do with the policy and everything to do with the process — who else needs to see this, which rule applies, what was decided last time.\n\n## What changes\n\nFellows who spend a week watching this stop asking "what is the right policy?" and start asking "what would it take for this to move?". That second question is where implementation lives.\n\n## What stays\n\nThe frameworks from training still matter. They are how you notice what is missing from a file. But the fellowship''s real lesson is that institutions are made of people, and people work to rhythms you can only learn by being in the room.',
    '/images/mplead-officials-panel.jpg','MP LEAD Programme','Reflection',6,'published','2026-04-02'),
   ('story','Sixty interviews, three districts, one question','sixty-interviews-three-districts',
    'Field engagement turns a research question into a set of conversations — and most of what matters is in what people do not say.',
    E'A research question survives about three interviews before it changes.\n\n## Listening for the gap\n\nThe most useful answers in the field often come as silences: the form nobody fills, the meeting that is never held, the scheme everyone has heard of and nobody has used.\n\n## From notes to findings\n\nFellows code every interview against a shared template, then look for patterns across blocks. A finding is only a finding when it appears in more than one place and survives a conversation with the official responsible.',
    '/images/mplead-haryana-bhawan.jpg','MP LEAD Programme','Field Notes',8,'published','2026-04-10'),
   ('story','The distance between a policy brief and a block office','policy-brief-and-block-office',
    'A recommendation only becomes real when it survives contact with the people who have to implement it.',
    E'Every final project ends with recommendations. The good ones are written with the implementer in mind.\n\n## Three tests\n\n1. Can the office named in the recommendation do this with the staff it has?\n2. Is there a budget line, or a way to find one?\n3. Would the official you interviewed recognise the problem as you describe it?\n\nRecommendations that pass all three are the ones block offices adopt.',
    '/images/mplead-fellow-speaking.jpg','MP LEAD Programme','Dispatch',5,'published','2026-04-18'),
   ('story','How the cohort is selected','how-the-cohort-is-selected',
    'From over five thousand applications to a cohort of forty — the screening, shortlisting and interview process explained.',
    E'Selection happens in four stages.\n\n## 1. Screening\nEvery application is read for eligibility and completeness.\n\n## 2. Review\nShortlisted applications are scored by reviewers on motivation, experience, communication and fit with the programme.\n\n## 3. Interview\nFinalists meet a panel for a conversation about their motivation and the problem they want to work on.\n\n## 4. Selection\nThe final cohort is chosen for strength and for diversity of state, discipline and background.',
    '/images/mplead-interview.jpg','MP LEAD Programme','Programme',4,'published','2026-05-01'),
   ('news','Applications open for Batch 05','applications-open-batch-05',
    'MP LEAD is accepting applications for its fifth cohort. The fellowship begins in January 2027.',
    E'Applications for Batch 05 of the MP LEAD Fellowship are now open.\n\nThe two-month fellowship places a small cohort inside constitutional offices, ministries and project districts, with training, mentorship and a final field project.\n\nApply through the website. You will receive a reference code to track your application.',
    '/images/mplead-group-portrait.jpg','MP LEAD Media','Announcement',2,'published','2026-09-10'),
   ('press_release','Batch 04 begins District Field Engagement','batch-04-field-engagement',
    'Fellows of Batch 04 have travelled to their project districts for two weeks of fieldwork.',
    E'Fellows of MP LEAD Batch 04 have begun District Field Engagement, the fifth stage of the fellowship.\n\nOver two weeks, fellows will conduct interviews, site visits and data collection for their final projects, supported by their mentors.',
    '/images/mplead-haryana-bhawan.jpg','MP LEAD Media','Press release',2,'published','2026-09-14');

  insert into public.gallery_items (kind, title, caption, url, album, sort) values
   ('photo','Founder''s address','Induction Programme','/images/mplead-founder-address.jpg','Induction',1),
   ('photo','The cohort in session','Training','/images/mplead-auditorium.jpg','Training',2),
   ('photo','Fellows in discussion','Workshops','/images/mplead-fellows-listening.jpg','Workshops',3),
   ('photo','Institutional session','Institutional exposure','/images/mplead-officials-panel.jpg','Institutions',4),
   ('photo','Haryana Bhawan','Institutional engagement','/images/mplead-haryana-bhawan.jpg','Institutions',5),
   ('photo','One-to-one guidance','Mentorship','/images/mplead-interview.jpg','Mentorship',6),
   ('photo','Presenting findings','Research','/images/mplead-fellow-speaking.jpg','Research',7),
   ('photo','Final presentations','Final project','/images/mplead-fellow-question.jpg','Final project',8),
   ('photo','Induction group portrait','Induction','/images/mplead-group-portrait.jpg','Induction',9),
   ('photo','Induction stage','Induction','/images/mplead-induction-stage.jpg','Induction',10),
   ('photo','Panel session','Workshops','/images/mplead-panel-session.jpg','Workshops',11),
   ('photo','Cohort convening','Training','/images/mplead-cohort-room.jpg','Training',12),
   ('video','Inside Parliament','The new Parliament building: Lok Sabha and Rajya Sabha chambers','/media/parliament-loop.mp4','Institutions',13);

  insert into public.social_posts (platform, content, campaign, scheduled_for, status, created_by) values
   ('linkedin','Applications for MP LEAD Batch 05 are open. Two months inside the institutions that run the republic. Apply now.','Batch 05 launch','2026-09-18 10:00+05:30','scheduled',u_pr),
   ('instagram','Field week. Batch 04 fellows are in their districts this fortnight.','Batch 04 field',null,'draft',u_pr);
end $$;
