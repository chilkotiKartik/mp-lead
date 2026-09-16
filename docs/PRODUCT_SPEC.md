# MP LEAD — Product Spec (Fellow + Admin Dashboards)

Requirement: every module below is **full stack** (database, auth/permissions, UI, working actions) and detailed.

## Roles & permissions
| Role | Access |
|---|---|
| Super Admin | Everything |
| Fellowship Admin | Fellows, batches, assignments, attendance |
| PR Admin | News, media, social content, gallery |
| Mentor | Assigned fellows and their projects |
| Reviewer | Applications and project submissions |
| Fellow | Own dashboard and permitted resources only |

## Fellow Dashboard
Nav: Dashboard → My Profile → My Fellowship → Tasks → Projects → Attendance → Events → Mentorship → Resources → Announcements → Feedback → Certificate & LOR → Fellow Directory

1. **My Profile** — name, photo, batch, state, education, skills, bio, CV/resume, portfolio/LinkedIn, contact details
2. **Dashboard** — fellowship progress, attendance, pending tasks, upcoming sessions, project status, announcements
3. **Fellowship Journey** — orientation, training modules, workshops, field visits, assignments, mentorship, final project, graduation
4. **Tasks & Assignments** — assigned tasks, deadlines, instructions, upload submission, submission status, admin/mentor feedback
5. **Projects** — my project, objectives, research, field work, documents, progress updates, final report, presentation
6. **Research & Resources** — library: policy documents, research papers, government reports, parliamentary resources, reading material, templates
7. **Events & Calendar** — workshops, Parliament visits, field visits, meetings, mentorship sessions, deadlines
8. **Attendance** — session attendance, field attendance, overall %, history
9. **Mentorship** — assigned mentor, mentor profile, schedule interaction, submit questions, feedback
10. **Announcements** — official notices, updates, deadlines, events, communications
11. **Certificate & LOR** — certificate status + download, LOR status + download when issued
12. **Feedback** — session, mentor, fellowship, end-of-fellowship
13. **Fellow Community** — directory, batch members, state-wise fellows, networking/contact

## Admin Dashboard
Nav: Dashboard → Applications → Fellows → Batches → Curriculum → Attendance → Tasks → Projects → Mentors → Events → Content → Media & PR → Certificates & LOR → Alumni → Communications → Reports → Users & Permissions → Settings

1. **Command Centre** — totals: fellows, active fellows, applications, selected, attendance, pending assignments, projects, upcoming events, certificates/LORs, alerts
2. **Application Management** — inbox; filter by state/education/experience; shortlist/reject/hold; screening, interview scheduling, interview scores, selection status, final selected list
3. **Fellow Management** — add, edit profile, assign batch/mentor/project, view documents, track progress, change status, fellowship history
4. **Batch Management** — Batch 01/02/03…; per batch: fellows, calendar, curriculum, projects, attendance, mentors, events, certificates, reports
5. **Attendance Management** — mark attendance; fellow-wise, session-wise, field-visit; percentages; absence records; reports
6. **Task & Assignment Management** — create; assign to fellow or batch; deadline; attachments; review submissions; feedback; approve/reject
7. **Project Management (major)** — Fellow → Project → Mentor → Progress → Deliverables → Outcome; approve topics, assign, milestones, review research, upload docs, comments, approve final, publish selected projects to website
8. **Curriculum & Learning** — modules, workshops, reading material, videos, assignments, quizzes, expert sessions
9. **Events & Calendar** — workshops, Parliament visits, field visits, guest lectures, mentor meetings, fellowship events; date/time, venue, speaker, participants, registration, attendance
10. **Mentor Management** — add mentors, profiles, assign fellows, schedule sessions, track interactions, mentor feedback
11. **CMS** — homepage, about, fellowship info, fellows, projects, impact, alumni, events, news, media, gallery, FAQs, contact info (no developer needed for updates)
12. **Media & PR** — news (create/edit/publish/schedule); press releases (upload/publish/archive); gallery (photos/videos/events); media coverage (newspaper/TV/digital); social posts, campaign assets, announcements
13. **Certificate & LOR Management** — generate certificates/LORs, verify eligibility, approve, digital signature (if applicable), issue, issuance records; **public verification page** (Certificate ID / Fellow ID → verify)
14. **Alumni Management** — fellow → alumni; profiles, career updates, achievements, alumni events, alumni projects, networking
15. **Communication Centre** — email, website announcements, notices, event reminders, assignment reminders, individual and batch-wide messages
16. **Reports & Analytics** — downloadable: applications, selection, fellows, attendance, assignments, projects, events, mentorship, certificates, alumni, state-wise representation; Impact Report (e.g. fellows, states, projects, field engagements, research outputs)
17. **Users & Permissions** — role-based access per table above
