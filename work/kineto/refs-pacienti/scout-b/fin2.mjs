import fs from "node:fs";
const m = JSON.parse(fs.readFileSync("manifest.json"));
const info = {
"b-01":["Marina Ladzhun","Light Medicate patient list as a 4-column grid of cards with avatar, name, ID, diagnosis, date of birth and last visit; search, sort and filter controls, left sidebar, Patients (260) heading."],
"b-02":["Sans Brothers","Light dental app with a Patient Queue list (avatars, registered dates, All/Oldest/Newest tabs) beside a detail pane with basic info, appointment schedule, treatment history table and documents."],
"b-03":["Anna Helyk","Share Project popup with a QR code, Copy QR-code button, Copy Link and social share icons, over a blurred projects table (light, lavender)."],
"b-04":["unknown","Modal 'Invitation link for patients': clinic selector, QR code with print and download buttons, copyable invitation link, and an email field with Send invitation button."],
"b-05":["Omar Faruk","Add client modal with avatar, first/last name, company, email, phone, country fields plus a Client Settings column (payment reminders), over a dimmed accounting dashboard."],
"b-06":["Golo","Team Settings page with an email invite bar (role selector, Invite button, copy invitation link, upload CSV) above Invited, Guest and Member tables with dates, roles and status."],
"b-07":["Anuwar Hossen","Gym client management table 'Inactive Clients': checkbox, avatar and name, date, groups, goal, trend days, status chip, row actions, filters, Add client button, pagination, left nav."],
"b-08":["Filllo - SaaS Design Agency","Clovo 'Invite a member' page: pending invitations (avatars with delete) above a grid of 18 workspace members with name, email, Owner tag and menu; settings nav at left."],
"b-09":["Bhavesh","Light Wellforma trainer dashboard with Clients nav, KPI cards (total clients, revenue, upcoming sessions), progress line chart, client badge card with View Profile and Chat, recent sessions table."],
"b-10":["Azmir Sheikh","Add Participants modal form (name, date of birth, language, gender, primary diagnosis, coordinator, email, phone, contact method) over a dimmed health dashboard."],
"b-11":["Orbix Studio LLC","Fitness members table (profile, email, plan type, activity level, last check-in, assigned trainer, View Profile button) next to a member profile card and attendance, nutrition and fitness gauges."],
"b-12":["Jordan Hughes","Invite modal: share link field, mobile-app section with phone SMS field and QR code, invite-by-email field with Send invite, and a list of invited members with Pending tags and roles."],
"b-13":["Rakibul Ism","Small 'Recently Registered' card: four rows with avatar, name, relative time (5s, 21h, 2 Week Ago), a menu button, and a View All button."],
"b-14":["Nasim","Light Wellbeing app: Patient Lists (817) search column with avatars on the left, patient overview with vitals cards, functional status bars, to-do list and sleep chart, and a patient info panel on the right."],
"b-15":["unknown","CoachIQ client page: client header (name, Gold member, Active, contact), tabs Balance/Purchases/Usage/Expiring, Add credits button, available credits card with progress bar, active session packs."],
"b-16":["unknown","Dentify Patients page: search and filters, patient directory table (patient, last visit, next visit, status chips) with a selected-patient detail panel (visit history, Book visit button), light mint accent."]};
for (const e of m) { const k = e.file.slice(0, 4); e.designer = info[k][0]; e.what_it_shows = info[k][1]; delete e.ct; delete e.size; }
const fix = { "b-15": "CoachIQ Client Credits, Session Packs & Balance | SaaS Web App (title cut off on card; page not opened)", "b-16": "Simplifying Dental Clinic Operations: Patient Data Management (title cut off on card; page not opened)" };
for (const e of m) if (fix[e.file.slice(0,4)]) { e.title = fix[e.file.slice(0,4)]; }
const d = JSON.parse(fs.readFileSync("search.json"));
for (const e of m) { const id = e.page_url.match(/shots\/(\d+)/)[1]; const c = d.find(c => c.href && c.href.includes(id)); if (fix[e.file.slice(0,4)]) e.title = c.title + " (page not opened: bot check)"; }
fs.writeFileSync("manifest.json", JSON.stringify(m, null, 1));
