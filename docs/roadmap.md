# TaskFlow – roadmap

Plan rada po koracima i status svakog koraka. Specifikacija je u `docs/kontekst-projekta.md`, a pravila rada u `CLAUDE.md`.

**Kako se koristi**
- Jedan korak = jedna komponenta (ili jedna mala celina) = jedan commit.
- Kad je korak gotov, u istom commit-u se ovde označi kao urađen (✓) i upiše se commit poruka.
- Podela ekrana na korake je okvirna. Pre početka ekrana može se doraditi.
- Sve što se usput primeti za kasnije ide u odeljak „Za kasnije“ na dnu.

**Legenda:** ✓ urađeno · ▶ sledeće · ☐ planirano

---

## Faza 0 – Postavka ✓

| Korak | Status | Commit |
|---|---|---|
| Specifikacija, dizajn i CLAUDE.md | ✓ | `docs: add project spec and design` |
| Monorepo (npm workspaces), Next.js, Tailwind, shadcn/ui, tema iz dizajna | ✓ | `chore: replace Vite with Next.js` |
| LF kraj redova za sve fajlove | ✓ | `chore: enforce LF line endings with .gitattributes` |
| TanStack Query i Recharts | ✓ | `chore: set up TanStack Query and charts` |
| Pravila rada u CLAUDE.md | ✓ | `docs: add working rules` |
| Prettier (+ sortiranje Tailwind klasa), provera u lint-u, formatiran ceo kod | ✓ | `chore: add prettier and format code` |

---

## Faza 1 – Frontend sa mock podacima ✓

Svi ekrani se prave sa mock podacima kroz `src/services/`. Kad stigne backend, menja se samo servisni sloj.

### 1.1 Layout i Dashboard ✓
Grana `feature/app-layout`, spojena u `main`.

| # | Korak | Status | Commit |
|---|---|---|---|
| 1 | App layout: sidebar, header, mobilni meni | ✓ | `feat: add app layout with sidebar and header` |
| 2 | Dashboard: pozdrav, KPI kartice, grafikoni, nedavne aktivnosti, rokovi | ✓ | `feat: add dashboard with mock data` |

### 1.2 Projects – lista projekata ✓
Grana `feature/projects-list`, spojena u `main` (PR #1) · dizajn `03-projects.png`

| # | Korak | Status | Commit |
|---|---|---|---|
| 1 | Podaci: tip `Project`, mock servis sa 6 projekata, `useProjects` | ✓ | `feat(projects): add project types and mock service` |
| 2 | `PageHeader` i strana `/projects` | ✓ | `feat(projects): add projects page header` |
| 3 | `StatusBadge` (statusi projekta) | ✓ | `feat(shared): add status badge` |
| 4 | `ProjectCard` (+ `AvatarGroup`, shadcn `Progress`) | ✓ | `feat(projects): add project card` |
| 5 | `ProjectsGrid`: mreža 3/2/1 kolone, skeleton, prazno stanje, greška | ✓ | `feat(projects): add projects grid` |
| 6 | `ProjectsToolbar`: pretraga, filter po statusu, sortiranje (stanje u URL-u) | ✓ | `feat(projects): add projects toolbar` |
| 7 | Završetak: pull request i merge u `main` | ✓ | PR #1 |

### 1.3 Detalji projekta ✓
Grana `feature/project-details`, spojena u `main` (PR #2) · dizajn `05-project-detail.png` · ruta `/projects/[projectId]`

| # | Korak | Status | Commit |
|---|---|---|---|
| 1 | Podaci: `getProject(id)`, milestone-ovi, brzi linkovi, tehnologije; `useProject` | ✓ | `feat(projects): add project details data` |
| 2 | Layout projekta: breadcrumb, ikonica, naziv, opis, dugme Edit Project, tabovi | ✓ | `feat(projects): add project layout with tabs` |
| 3 | `ProjectSummaryCard`: progres, članovi, period trajanja | ✓ | `feat(projects): add project summary card` |
| 4 | `ProjectDescriptionCard`: opis i tehnologije kao tagovi | ✓ | `feat(projects): add project description card` |
| 5 | `MilestonesCard`: lista sa statusom i rokom | ✓ | `feat(projects): add milestones card` |
| 6 | `QuickLinksCard`: GitHub, Figma, API dokumentacija, Live Preview | ✓ | `feat(projects): add quick links card` |
| 7 | Povezivanje: klik na `ProjectCard` (stretched link) i „View details“ vode na detalje. Nepostojeći projekat je već rešen u `ProjectShell` („Project not found“) | ✓ | `feat(projects): link project cards to details` |
| 8 | Završetak: pull request i merge u `main` | ✓ | PR #2 |

### 1.4 Kanban tabla ✓
Grana `feature/kanban-board`, spojena u `main` (PR #3) · dizajn `04-kanban.png` · ruta `/projects/[projectId]/board`

| # | Korak | Status | Commit |
|---|---|---|---|
| 1 | Podaci: tip `Task` (labele, izvršilac, rok, prioritet, pozicija), mock po projektu, `useProjectTasks` | ✓ | `feat(tasks): add task types and mock service` |
| 2 | `TaskCard`: naslov, labela, rok (crveno ako kasni), avatar izvršioca, prioritet | ✓ | `feat(tasks): add task card` |
| 3 | `KanbanColumn`: naslov sa brojem zadataka, lista kartica, „+ Add task“ | ✓ | `feat(tasks): add kanban column` |
| 4 | `KanbanBoard`: 4 kolone, horizontalni skrol na mobilnom | ✓ | `feat(tasks): add kanban board layout` |
| 5 | Drag & drop (dnd-kit): između kolona i redosled u koloni, optimistic update preko `useMutation` | ✓ | `feat(tasks): add drag and drop to kanban board` |
| 6 | `BoardToolbar`: pretraga i filteri (član, labela, rok) | ✓ | `feat(tasks): add board toolbar` |
| 7 | `TaskDetailsSheet`: klik na karticu otvara panel sa detaljima i komentarima (samo čitanje) | ✓ | `feat(tasks): add task details sheet` |
| 8 | `AddTaskDialog`: forma (React Hook Form + Zod) | ✓ | `feat(tasks): add task dialog` |
| 9 | Izmena zadatka u panelu: dugme Edit prebacuje panel u formu (zajednički `TaskForm` sa `AddTaskDialog`) | ✓ | `feat(tasks): edit task in details panel` |
| 10 | Dodavanje komentara: forma ispod liste, optimistic update, Ctrl/Cmd+Enter | ✓ | `feat(tasks): add task comments` |
| 11 | Prikazi List i Timeline (opciono), odloženo, posle osnovnih ekrana | ☐ | |
| 12 | Završetak: pull request i merge u `main` | ✓ | PR #3 |

### 1.5 Team Members ✓
Grana `feature/team-members`, spojena u `main` (PR #4) · dizajn `08-team.png` · ruta `/team`

| # | Korak | Status | Commit |
|---|---|---|---|
| 1 | Podaci: zajednički mock korisnici (`services/mock/users.ts`) prošireni na pun tip `User` (e-mail, pozicija, uloga, status, nedeljni kapacitet) i jedan pozvani korisnik; `auth-service` koristi istog korisnika; `getTeamMembers({ q, role })` sa brojem projekata; `useTeamMembers` | ✓ | `feat(team): add team members data` |
| 2 | `RoleBadge` za sistemske uloge (Admin, Project Manager, Team Member) i statusi korisnika u `StatusBadge`; strana `/team` sa zaglavljem | ✓ | `feat(team): add role badge` |
| 3 | `TeamMembersTable`: ime i avatar, e-mail, uloga, pozicija, broj projekata, status, izmena | ✓ | `feat(team): add team members table` |
| 4 | `TeamToolbar`: pretraga, filter po ulozi, dugme Invite Member (stanje u URL-u) | ✓ | `feat(team): add team toolbar` |
| 5 | `InviteMemberDialog`: forma za pozivnicu (React Hook Form + Zod), greška 409 ispod polja Email | ✓ | `feat(team): add invite member mutation`, `feat(team): add invite member dialog` |
| 6 | `EditMemberDialog`: uloga, pozicija i kapacitet, deaktivacija uz potvrdu i ponovno aktiviranje (samo Admin) | ✓ | `feat(team): add update member mutations`, `feat(team): add edit member dialog` |
| 7 | Timovi i vođe timova (`/team/teams`), odloženo, posle osnovnih ekrana | ☐ | |
| 8 | Završetak: pull request i merge u `main` | ✓ | PR #4 |

### 1.6 Resources – upravljanje resursima ✓
Grana `feature/resources`, spojena u `main` (PR #5) · dizajn `06-resources.png` · ruta `/resources` · najvažniji deo aplikacije

| # | Korak | Status | Commit |
|---|---|---|---|
| 1 | Podaci: tip `Allocation` i mock alokacije (svaki član projekta, bar jedan preopterećen i jedan dostupan), obračun zauzetosti po nedeljama u `lib/utilization.ts`; `getResourceOverview({ period })` i `useResourceOverview` | ✓ | `feat(resources): add allocation data and utilization logic`, `fix(resources): calculate allocation by weeks`, `feat(resources): add resource overview service` |
| 2 | Statusi zauzetosti u `StatusBadge`: Available, Active, Overallocated | ✓ | `feat(resources): add utilization status badges` |
| 3 | `StatCard` iz Dashboard-a premestiti u `components/shared`; kartice Total, Utilization, Overallocated, Available | ✓ | `feat(resources): add resource summary cards` |
| 4 | `TeamViewTable`: član, uloga, alokacija (progres bar), broj projekata, status | ✓ | `feat(resources): add team allocation table` |
| 5 | `ProjectViewTable`: projekti i članovi sa procentima; tabovi Team View / Project View (`?view=`) | ✓ | `feat(resources): add project allocation table and view tabs` |
| 6 | `PeriodSelect`: ova nedelja, ovaj mesec, kvartal (u URL-u) | ✓ | `feat(resources): add period select` |
| 7 | Podaci za dodelu: `CreateAllocationInput`, `AllocationCheck`, `checkAllocation` i `createAllocation` u servisu, Zod šema, `useAllocationCheck` i `useCreateAllocation` | ✓ | `feat(resources): add allocation service and overallocation check` |
| 8 | `AllocationDialog`: dodela člana projektu sa procentom i preventivnim upozorenjem kad ukupno prelazi 100% | ✓ | `feat(resources): add allocation dialog with overallocation warning` |
| 9 | Završetak: pull request i merge u `main` | ✓ | PR #5 |

### 1.7 Timesheets ✓
Grane `feature/timesheets` (PR #6) i `feature/timesheets-team-overview`, spojene u `main` · dizajn `07-timesheets.png` · ruta `/timesheets`

| # | Korak | Status | Commit |
|---|---|---|---|
| 1 | Podaci: tipovi `TimeEntry` i `TimesheetWeek`, mock po nedeljama, `getMyTimesheet({ weekStart })`, `useMyTimesheet`, `lib/dates.ts` i `formatDuration` | ✓ | `feat(timesheets): add time entry types and mock service` |
| 2 | Strana `/timesheets` i `WeekPicker`: izbor nedelje (u URL-u) | ✓ | `feat(timesheets): add timesheets page and week picker` |
| 3 | `TimesheetSummary`: kartice Total Hours, Billable, Non-billable, Entries | ✓ | `feat(timesheets): add timesheet summary cards` |
| 4 | Bedž Billable / Non-billable (preko `StatusBadge` tonova) | ✓ | `feat(timesheets): add time entry type badge` |
| 5 | `TimeEntriesTable` (My Entries) sa brisanjem; izmena u koraku 7 | ✓ | `feat(timesheets): add time entries table with delete` |
| 6 | Pravila unosa kao čiste funkcije u `lib/time-entry-rules.ts` (član projekta i projekat nije arhiviran, datum u periodu projekta i ne u budućnosti, zadatak iz projekta, trajanje > 0 u celim minutima, u koracima od 15 minuta, najviše 24 h dnevno, opis obavezan do 200 znakova); `createTimeEntry` i `updateTimeEntry`, hook-ovi i Zod šema | ✓ | `feat(timesheets): add time entry service with validation rules` |
| 7 | `TimeEntryDialog`: dodavanje i izmena unosa, greška servisa u dijalogu | ✓ | `feat(timesheets): add time entry dialog` |
| 8 | Team Overview: rukovodilac projekta (`managerId`, `lib/project-access.ts`), servis `getTeamTimesheet` (sati po danima, planirano iz alokacije), tab Team Overview sa filterom projekta (`?view=team`, `?project=`) | ✓ | `feat(projects): add project manager to projects`, `feat(timesheets): add team timesheet service`, `feat(timesheets): add team overview tab` |
| 9 | Završetak: pull request i merge u `main` | ✓ | PR #6, `feature/timesheets-team-overview` |

### 1.8 Settings ✓
Grana `feature/settings`, spojena u `main` · dizajn `09-settings.png` · ruta `/settings`

| # | Korak | Status | Commit |
|---|---|---|---|
| 1 | Layout podešavanja: rute `/settings/*` sa zajedničkim layout-om, meni sa ikonicama (na mobilnom horizontalna traka), `/settings` → `/settings/profile`, Organization samo za admina | ✓ | `feat(settings): add settings layout and navigation` |
| 2 | Profile: `getProfile` / `updateProfile`, `ProfileForm` (ime, pozicija, bio do 300 znakova), Upload Photo (JPG, PNG, WebP do 2 MB, uklanjanje) | ✓ | `feat(settings): add profile settings` |
| 3 | Account: promena e-mail adrese uz trenutnu lozinku (409 zauzet e-mail, 400 pogrešna lozinka) | ✓ | `feat(settings): add account settings` |
| 4 | Notifications: In-app i Email po događaju, Overallocation alerts samo za admina i PM-a | ✓ | `feat(settings): add notification settings` |
| 5 | Security: promena lozinke, pravila kao čista funkcija u `lib` | ✓ | `feat(settings): add password change` |
| 6 | Appearance (Light; Dark i System „Coming later“) i Integrations (GitHub, Google Calendar „Coming soon“) | ✓ | `feat(settings): add appearance and integrations pages` |
| 7 | Organization (samo admin): pragovi zauzetosti i `allowRegistration`; Resources računa statuse sa tim pragovima | ✓ | `feat(settings): add organization settings` |

### 1.9 Prijava i auth strane ✓
Grana `feature/auth`, spojena u `main` · dizajn `01-login.png` · rute u grupi `(auth)`

| # | Korak | Status | Commit |
|---|---|---|---|
| 1 | `(auth)` layout (panel sa SVG ilustracijom), `LoginForm`, mock lozinke i mock sesija (cookie), `signIn` / `signOut`, demo nalozi | ✓ | `feat(auth): add auth layout, login and mock session` |
| 2 | `proxy.ts` (zaštita ruta, `?next=`), odjava u korisničkom meniju, 401 vodi na prijavu | ✓ | `feat(auth): add route protection and logout` |
| 3 | Registracija (samo kad je `allowRegistration` uključen), `getAuthSettings` | ✓ | `feat(auth): add registration` |
| 4 | Zaboravljena i nova lozinka (jednokratni token 30 min) | ✓ | `feat(auth): add password reset`, `fix(auth): make reset link check return data` |
| 5 | Prihvatanje pozivnice (token 7 dana, demo link) | ✓ | `feat(auth): add invitation acceptance` |
| 6 | Interfejs prema ulozi (Team, Resources) i 403 u servisima | ✓ | `feat(auth): adapt actions to user role` |
| 7 | Završetak sekcije | ✓ | `docs: mark auth section as done` |

### 1.10 Ostali ekrani ✓
Grana `feature/remaining-screens` (od vrha `feature/auth`) · bez dizajna, po vizuelnom jeziku postojećih strana · rute `/tasks`, `/notifications`, `/calendar`, `/reports`

| # | Korak | Status | Commit |
|---|---|---|---|
| D1 | Tasks: `/tasks` (moji zadaci iz svih projekata), `getMyTasks` (GET /tasks/me), filteri u URL-u (pretraga, status, prioritet, projekat, rok), sortiranje po roku, klik vodi na tablu sa otvorenim zadatkom; završeni zadaci podrazumevano skriveni | ✓ | `feat(tasks): add my tasks page`, `fix(tasks): hide done tasks by default in my tasks` |
| D2 | Notifications: tip `Notification`, mock po korisniku, `getNotifications` / `markNotificationRead` / `markAllNotificationsRead`, pravi brojač nepročitanih, `/notifications` (All / Unread, grupe po danu) | ✓ | `feat(notifications): add notification center` |
| D3 | Calendar: `/calendar` (mesec u `?month=`, filter projekta), `getCalendarEvents` (rokovi zadataka i milestone-ova u opsegu uloge), mesečna mreža i lista na mobilnom, shadcn `Popover` | ✓ | `feat(calendar): add deadlines calendar` |
| D4 | Reports: `getReport({ period, projectId })` (računa ASP.NET Core servis), proračuni u `lib/report-metrics.ts`, filteri perioda i projekta, 4 kartice | ✓ | `feat(reports): add report service, filters and summary cards` |
| D5 | Reports: grafikoni (napredak, status, sati po članu, procenjeno / stvarno), tabela zadataka kojima je istekao rok, Export CSV | ✓ | `feat(reports): add report charts, overdue table and CSV export`, `fix(reports): balance chart layout` |
| D6 | `not-found` strana za celu aplikaciju | ✓ | `feat: add not found page` |
| D7 | Dashboard na pravim mock podacima (kartice, rokovi, raspodela, aktivnosti, napredak) u opsegu uloge | ✓ | `feat(dashboard): use live mock data`, `fix(dashboard): compare hours with the same part of last week` |
| D8 | Završetak faze 1 | ✓ | `docs: mark phase 1 as done` |

**Status grane:** faza 1 je završena na grani `feature/remaining-screens` (koja je nastala od vrha `feature/auth`). Grana je spremna za merge u `main`, a merge (sa `feature/auth`) čeka potvrdu.

---

## Faza 2 – Backend (NestJS)
Razbija se na korake kad dođemo do nje.

- ☐ Postavka `apps/api`, PostgreSQL u Docker-u, Prisma šema, migracije i seed
- ☐ Auth: prijava, JWT, refresh token, uloge i guard-ovi, pozivnice
- ☐ Moduli: Projects, Tasks i komentari, članovi i alokacije, Timesheets, Notifications
- ☐ Swagger dokumentacija

## Faza 3 – Servis za resurse i analitiku (ASP.NET Core)
- ☐ Postavka `apps/analytics`
- ☐ Obračun iskorišćenosti i detekcija preopterećenja
- ☐ Analitika: napredak, procenjeni i stvarni sati, statistika zadataka
- ☐ Integracija sa NestJS-om

## Faza 4 – Povezivanje frontenda sa backendom
- ☐ `api-client` i auth tok (prijava, refresh, zaštićene rute preko `proxy.ts`)
- ☐ Zamena mock servisa pravim API-jem, modul po modul

## Faza 5 – Real-time
- ☐ Socket.IO gateway, sobe `user:{id}` i `project:{id}`
- ☐ Događaji za zadatke i komentare, notifikacije i upozorenja o preopterećenju

## Faza 6 – Infrastruktura i završetak
- ☐ Docker Compose za ceo sistem (web, api, analytics, db, redis)
- ☐ Testovi (Jest, Supertest, unit testovi .NET servisa)
- ☐ Seed sa demo podacima, README, priprema za odbranu

---

## Odluke o nedoslednostima u dizajnu

- **Not found (cela aplikacija):** izgled auth strana bez bočnog panela: logo iznad centrirane kartice (`AuthCard`). Dugme bira server po session cookie-ju, kao proxy: „Back to dashboard“ ili „Go to sign in“. Pošto proxy odjavljenog korisnika sa nepostojeće app rute šalje na /login, varijantu „Go to sign in“ odjavljeni vidi samo na nepostojećim putanjama ispod javnih ruta (npr. /reset-password/xyz). Postojeći „Project not found“ ostaje.
- **Dashboard (podaci):** sve se računa iz mock projekata, zadataka, komentara i unosa vremena u opsegu uloge (`getProjectsInScope`); čiste funkcije su u `lib/dashboard-metrics.ts`. Admin i PM vide sve zadatke svojih projekata, a član tima zadatke dodeljene njemu (kao lični pregled u Reports). Kartice: Active Projects = projekti u statusu Planning ili In Progress (isto kao kod zauzetosti), trend je broj takvih napravljenih ovog meseca; Open Tasks = zadaci koji nisu Done, trend je razlika u odnosu na isti dan prošle nedelje (iz `createdAt`/`completedAt`); Team Members = aktivni korisnici (admin) ili članovi projekata u opsegu, bez trenda jer korisnik nema datum pridruživanja; Hours This Week = sati prijavljenog korisnika ove nedelje iz Timesheets (prikazano kao `34h 30m`, kao na Timesheets), trend u procentima prema prošloj nedelji. Trend se ne prikazuje kad nema promene ili nema sa čim da se poredi.
- **Dashboard (Project Progress):** istorija napretka projekata ne postoji u modelu, pa grafikon po mesecima (poslednjih 6) prikazuje broj zadataka završenih u mesecu (zeleno) i broj otvorenih zadataka na kraju meseca, a za tekući mesec danas (plavo). Legenda je „Completed tasks“ / „Open tasks“, sa opisom ispod naslova. Pošto mock zadaci postoje tek od novembra, raniji meseci su prazni.
- **Dashboard (aktivnosti i rokovi):** Recent Activity (5 najnovijih) se sastavlja iz komentara, završenih zadataka i novih projekata na projektima u opsegu (i za člana tima ceo projekat, da vidi rad tima), dok ne postoji ActivityLog. Upcoming Deadlines: 3 najbliža roka (od danas) otvorenih zadataka u opsegu; zadaci kojima je rok istekao su u My Tasks i Reports.
- **Font:** Dizajn koristi Inter; odlučeno je da aplikacija koristi Poppins. Učitane su samo težine koje kod koristi (400, 500, 600, 700), subseti latin i latin-ext. Provereno na 1440px i 390px; usput su ispravljena dva horizontalna prelivanja na mobilnom koja su postojala i sa Inter-om (Overview projekta: `grid-cols-1`; Board: `relative` na skroleru kolona), a demo nalozi na loginu na mobilnom prikazuju ime i email jedno ispod drugog.
- **Projects:** „In Progress“ je na E-commerce kartici zelen, a na ostalima plav. Pravilo je da je In Progress uvek plav (primary).
- **Resources:** Ana sa 100% je označena kao Overallocated. Po specifikaciji, preopterećen je samo onaj ko je iznad 100%, pa mock podaci treba da imaju npr. 120%.
- **Resources:** kartice sa brojevima na dizajnu nemaju ikonice, a vrednost je obojena. Koristi se zajednički `StatCard` kao na Dashboard-u (ikonica u boji tona). Kartica Available je plava (`info`), kao bedž Available, iako je na dizajnu zelena.
- **Team:** kolona Role meša sistemsku ulogu (Admin) i poziciju (Frontend Developer). Sistemska uloga ide kao bedž, a pozicija se prikazuje odvojeno.
- **Detalji projekta i Kanban:** imaju različite tabove. Koristi se jedan zajednički set: Overview, Board, List, Timeline, Team, Files, Settings.
- **Detalji projekta:** kartica sa progresom ima dva reda avatara, a drugi deluje kao duplikat. Prikazuje se samo jedan red članova.
- **Kanban:** na dizajnu je tabla projekta „Website Redesign“, kog nema u listi projekata. Zadaci sa dizajna su u mock-u vezani za E-commerce Platform.
- **Kanban:** dizajn za istu vrstu posla koristi labele „dev“ i „development“. Koristi se samo „development“.
- **Team:** broj projekata na dizajnu (npr. Bogdan 5) ne odgovara mock projektima. Broj se računa iz članstva u projektima (bez arhiviranih), pa se razlikuje od dizajna. Ivan (Project Manager) i pozvani korisnik nisu na dizajnu, a u mock-u jesu.
- **Timesheets:** izabrana je nedelja 16–22. septembar, a tabela ima unose i van nje (21–23. septembar). Prikazuju se samo unosi iz izabrane nedelje.
- **Timesheets:** kartice sa zbirom na dizajnu nemaju ikonice. Kao na Resources, koristi se zajednički `StatCard` sa ikonicom u boji tona: Total plava (`info`), Billable zelena, Non-billable narandžasta (kao bedževi tipa rada), Entries ljubičasta (`highlight`).
- **Timesheets:** dizajn prikazuje samo naziv taba Team Overview, bez sadržaja. Tabela je po uzoru na Team View sa Resources: član, sati po danima (pon–ned), ukupno i planirano. Kartice iznad tabova prate izabrani tab. Član tima vidi samo tab My Entries.
- **Settings:** dizajn ne prikazuje strane osim Profile. Ostale strane prate isti raspored (kartica sa naslovom). Notifications ima tabelu događaja sa prekidačima In-app i Email i čuva se dugmetom „Save Changes“ (kao Profile), a ne posle svakog prekidača. Podrazumevano su uključena oba kanala za sve događaje.
- **Tasks (`/tasks`):** nema dizajna. Raspored kao Team: `PageHeader`, traka sa pretragom i filterima (status, prioritet, projekat, rok; na mobilnom 2 u redu), tabela u kartici sa horizontalnim skrolom na uskom ekranu. Prioritet je zastavica u boji prioriteta (kao na kartici zadatka) uz naziv. Podrazumevano (bez `?status=`) prikazuju se samo otvoreni zadaci (To Do, In Progress, Review); filter statusa nudi „Open tasks“, „All statuses“ (`?status=all`) i pojedinačne statuse. Sortiranje je po roku (najbliži prvo), bez roka na kraju; kad su prikazani i završeni, oni su na kraju liste (i među njima po roku). Završen zadatak nikad nije crven. Kad nema otvorenih zadataka, prazno stanje „You're all caught up“ ima link „Show all statuses“. Klik na red (ili naslov, za tastaturu) vodi na `/projects/[id]/board?task=`. Filter projekta nudi samo projekte na kojima korisnik ima zadatke.
- **Notifications (`/notifications`):** nema dizajna. Uža kolona (`max-w-4xl`), `PageHeader` sa opisom „Updates on your tasks, projects and team.“ i dugmetom „Mark all as read“ (onemogućeno kad nema nepročitanih), line tabovi All / Unread kao na Resources (Unread sa brojem). Grupe Today / Yesterday / Earlier po lokalnom datumu, svaka u kartici. Ikonica po tipu u boji tona: dodela plava, izmena siva, komentar ljubičasta, rok narandžasta, aktivnost na projektu zelena, preopterećenje crvena. Nepročitana ima blago plavu pozadinu, tačku i jači tekst. Klik označava notifikaciju kao pročitanu i odmah vodi na njen link.
- **Notifications (mock):** OVERALLOCATION ima samo Bogdan: Ana (120%) je na E-commerce i CRM, koje vodi Bogdan, a na Ivanovim projektima niko nije preopterećen, pa Ivan to upozorenje nema. Ostali korisnici (npr. Marko) nemaju notifikacije i vide prazno stanje.
- **Calendar (`/calendar`):** nema dizajna. `PageHeader` „Calendar“ / „Task and milestone deadlines by month.“, ispod traka: strelice za prethodni i sledeći mesec, naziv meseca, „Today“ (onemogućeno u tekućem mesecu) i filter projekta desno. Mreža pon–ned u kartici, kao tabela (siva traka sa danima). Događaj je mala oznaka: zadatak sa tačkom u boji prioriteta, sopstveni zadatak plavo istaknut, zadatak koji kasni crven, završen zadatak precrtan i siv; milestone ljubičast sa zastavicom (`highlight`). U ćeliji su najviše 3 događaja (milestone-ovi prvi, pa zadaci po prioritetu), ostali su u „+N more“ (popover). Prikazuju se samo rokovi iz izabranog meseca; dani susednih meseci su prigušeni i prazni. Na mobilnom (ispod `md`) lista dana sa događajima i nazivom projekta, ili prazno stanje.
- **Opseg podataka (Calendar, Reports, Dashboard):** `getProjectsInScope` u `lib/project-access.ts`: admin svi projekti, PM projekti koje vodi (ne i oni na kojima je samo član), član tima projekti na kojima je član; arhivirani nikad. Član tima vidi sve zadatke svojih projekata, a svoje istaknute.
- **Reports (`/reports`):** nema dizajna. Filteri perioda i projekta su u zaglavlju desno (kao izbor nedelje na Timesheets), ispod je red sa opsegom („Whole organization“, „Projects you manage“ ili „Your personal overview…“) i datumima perioda, pa 4 `StatCard` kartice bez trenda: Total Hours (plava, ispod non-billable sati), Billable Rate (zelena, „—“ kad nema sati; ispod billable sati), Completed Tasks (ljubičasta), Overdue Tasks (crvena).
- **Reports (proračuni):** završeni zadaci su oni čiji je `completedAt` u periodu; zadaci kojima je istekao rok imaju rok u periodu, pre danas, i nisu DONE (za „This month“ to su rokovi od 1. u mesecu do juče). Raspodele po statusu i članu i procena gledaju zadatke „aktivne u periodu“: napravljene do kraja perioda, a nezavršene pre njegovog početka. Napredak projekta je postojeće polje `progress`. Član tima vidi samo svoje zadatke i svoje sate na svojim projektima. Iskorišćenost tima: admin bez filtera svi aktivni korisnici, inače članovi projekata u prikazu (član tima samo sebe), uz `getTotalAllocation` za period i pragove iz podešavanja organizacije.
- **Reports (grafikoni):** 2 kartice u redu od `lg`, ispod jedna kolona; kartice u istom redu su iste visine (sadržaj je vertikalno centriran). Redosled: Project Progress i Tasks by Status, Tasks by Member i Hours by Member, pa Estimated vs Actual i tabela zadataka kojima je istekao rok preko cele širine. Bar grafikoni su horizontalni, da se dugi nazivi projekata i članova čitaju. Napredak plav; sati po članu složeni (billable zelena, non-billable narandžasta, kao bedževi tipa rada); procenjeno ljubičasto (`highlight`), stvarno plavo; donut u bojama statusa zadatka kao na Dashboard-u. Raspodela po članu je posebna kartica „Tasks by Member“ (broj zadataka i traka podeljena po statusima), iste visine kao grafikoni; duža lista se skroluje. Iskorišćenost tima (prosečna alokacija i broj preopterećenih) je opis kartice Hours by Member, jer plan nema posebno mesto za nju.
- **Export CSV:** dugme je u zaglavlju pored filtera i onemogućeno kad nema sati. Fajl `hours-by-member_<od>_<do>[_<projekat>].csv`: kolone Member, Billable hours, Non-billable hours, Total hours (decimalni sati), UTF-8 sa BOM-om da Excel ispravno prikaže imena kao Đorđević.
- **Task.completedAt:** zadatak nije imao datum završetka, a izveštaj broji završene zadatke u periodu. Dodato je polje `completedAt` (postavlja se kad zadatak pređe u DONE, briše kad izađe iz DONE; `getCompletedAt` u `lib/task-move.ts`), sa vrednostima u mock-u.
- **Mock unosi vremena:** Ana je dobila unose za tekuću i prošlu nedelju (E-commerce i CRM), da lični izveštaj i Timesheets za člana tima nisu prazni. Mock unosi idu samo do 3 nedelje unazad, pa je „Last quarter“ prazan.
- **Mock zadaci:** dodati su zadaci na Mobile App, Internal Tools, Marketing Website, CRM System, HR Portal i Legacy Intranet (izvršioci su članovi tih projekata), da Bogdan, Ivan i Ana imaju svoje zadatke (i po jedan koji kasni) za My Tasks, Calendar i Reports.

## Za kasnije

Šta backend (faze 2–5) treba da preuzme od mock servisa i pravila koja mora da proverava.

- Polja projekta `icon` i `color` ne postoje u modelu iz specifikacije. Treba ih dodati u Prisma šemu.
- Polje `createdAt` je dodato projektu zbog sortiranja „Newest“. Treba ga imati i u Prisma šemi.
- Filtriranje i sortiranje projekata trenutno radi mock servis. API treba da podrži iste parametre (`q`, `status`, `sort`), a bez `status` da ne vraća arhivirane projekte.
- `ApiError` (status + poruka) je zajednički oblik greške servisnog sloja. Pravi `api-client` (faza 4) treba svaki neuspešan HTTP odgovor da pretvori u `ApiError` sa statusom odgovora.
- Nepostojeći projekat (`/projects/xyz`) prikazuje „Project not found“, ali HTTP status je 200, jer se projekat učitava u browseru. Pravi 404 status traži učitavanje na serveru (kad stigne API).
- Kad linkovi projekta budu mogli da se unose kroz formu, dozvoliti samo http(s) adrese (validacija i na frontendu i na backendu), da se ne bi mogao ubaciti `javascript:` link.
- Backend mora da proverava da je izvršilac zadatka član projekta.
- Ista pravila validacije iz Zod šeme (title 3–120 znakova, opis do 2000, procena 0.5–200 sati, izvršilac je član projekta, labele…) moraju da postoje i u NestJS DTO-u, jer se frontend validaciji ne može verovati.
- Komentarisanje: mock korisnik je Admin, pa mock servis ne proverava prava. Backend mora da proveri da korisnik sme da komentariše na projektu (Admin svuda, Project Manager na svojim projektima, Team Member samo na projektima na kojima je član) i da sadržaj nije prazan i da ima najviše 1000 znakova.
- Lista članova tima: API treba da podrži iste parametre (`q` po imenu i e-mailu, `role`) i da vrati broj projekata bez arhiviranih. Članovi su zasad u redosledu kreiranja, bez sortiranja.
- Pozivanje člana: mock samo dodaje korisnika sa statusom INVITED. Backend treba da pošalje e-mail sa jednokratnim tokenom (sa rokom važenja) za prihvatanje pozivnice, i da dozvoli pozivanje samo Admin-u. E-mail mora da bude jedinstven (409), bez obzira na velika i mala slova.
- Izmenu članova (uloga, pozicija, kapacitet, deaktivacija) sme samo Admin. Kad stignu prava pristupa, dugme za izmenu u tabeli treba sakriti ostalim ulogama, a backend mora da proverava ulogu i pravila (ne menja se sopstvena uloga i ne deaktivira sopstveni nalog, ostaje bar jedan aktivan Admin, kapacitet 1–60 h).
- Deaktivirani korisnici ne treba da se nude kao izvršioci zadataka (i članovi projekta).
- Obračun zauzetosti na backendu radi ASP.NET Core servis. `lib/utilization.ts` ga samo oponaša (pragovi, nedeljni obračun sa vrhom opterećenja, samo projekti u statusu PLANNING i IN_PROGRESS) i dobar je kandidat za unit testove, i na frontendu i u .NET servisu.
- Dodela člana projektu: backend mora da proveri ista pravila kao mock `createAllocation` (409 ako je član već na projektu; 400 za neaktivnog člana, projekat koji nije PLANNING / IN_PROGRESS, procenat van 1–100, kraj pre početka i period van perioda projekta) i da sme samo Admin ili PM tog projekta. Preopterećenje se ne odbija, samo se upozorava.
- Po specifikaciji je jedna alokacija po članu i projektu (ProjectMember). Ako zatreba više perioda na istom projektu (npr. 50% u oktobru, 30% u novembru), to traži poseban model (npr. `AllocationPeriod`). Project View već uzima vrh nedeljnog zbira, pa bi i tada bio tačan.
- Pragovi statusa zauzetosti dolaze iz podešavanja organizacije (`services/organization-service.ts`, podrazumevano 50% i 100%). API ih čuva u bazi i prosleđuje .NET servisu pri proračunu, sa istim pravilima kao `lib/organization-rules.ts`.
- Trajanje unosa vremena se čuva u minutima (ceo broj), pa tako treba i u Prisma šemi (`TimeEntry.minutes`), a ne kao decimalni sati.
- Projekat ima rukovodioca (`managerId`, korisnik sa ulogom ADMIN ili PROJECT_MANAGER). Rukovodilac ne mora da bude član projekta niti da ima alokaciju na njemu (npr. Bogdan vodi E-commerce Platform, a nije na njemu angažovan). Polje treba dodati u Prisma šemu (`Project.managerId`), a API proverava vođenje projekta preko `ProjectAccessGuard`.
- Team Overview (`GET /timesheets/team`): obim su projekti koje korisnik vodi (admin sve), bez arhiviranih. Broje se samo sati na tim projektima, a planirano je nedeljni kapacitet × alokacija na tim projektima u toj nedelji. Redovi su članovi tih projekata; rukovodilac koji nije član nije u tabeli. API treba da proverava ista pravila (403 za člana tima i za projekat koji korisnik ne vodi, 404 za nepoznat projekat).
- Fotografija profila se u mock-u čuva kao data URL na korisniku. Pravi API treba da prima fajl (npr. `POST /settings/profile/photo`), proveri tip i veličinu (JPG, PNG, WebP do 2 MB, ista pravila kao `lib/profile-rules.ts`) i čuva ga u skladištu fajlova, a na korisniku samo URL.
- Mock korisnici su na jednom mestu (`services/mock/user-store.ts`), pa se izmena profila vidi u sidebar-u, header-u i Team tabeli. Članovi projekata (`project.members`) i autori aktivnosti su još kopije imena iz `mockUsers`, pa se tamo i dalje vidi staro ime; API će ih spajati sa tabelom korisnika.
- Mock lozinka prijavljenog korisnika je `taskflow123` (`MOCK_PASSWORD` u `services/auth-service.ts`); posle promene u Security važi nova, dok se stranica ne osveži. Pravi API proverava heš lozinke, a promenu e-mail adrese treba potvrditi linkom na novu adresu.
- Notifikacije (`GET /notifications?filter=all|unread`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `POST /notifications/read-all`): API vraća samo notifikacije prijavljenog korisnika (tuđa daje 404). Podešavanja (Settings → Notifications) zasad ne filtriraju listu: backend treba da pravi i šalje samo notifikacije za uključene kanale (in-app, e-mail). Nazivi se razlikuju: podešavanje `TASK_COMMENT` odgovara tipu `COMMENT_ADDED`, a `DEADLINE_UPCOMING` tipu `DEADLINE_SOON`; za `TASK_UPDATED` i `PROJECT_ACTIVITY` još nema podešavanja. Nove notifikacije u realnom vremenu stižu preko Socket.IO (faza 5); do tada se brojač osvežava posle čitanja i pri učitavanju.
- Podešavanja notifikacija se zasad samo čuvaju. Kad bude postojao modul notifikacija (NestJS + Socket.IO), treba ih poštovati pri slanju (in-app i e-mail), a nedeljni pregled traži zakazani posao.
- Registracija radi samo kad je `allowRegistration` uključen (podrazumevano isključen); `/register` inače prikazuje poruku, „Sign up“ se ne vidi, a servis vraća 403. Novi korisnik je aktivan Team Member bez pozicije. API treba da proveri ista pravila, a po potrebi i potvrdu e-mail adrese.
- Mock sesija je običan cookie `taskflow_session` sa id-em korisnika (postavlja ga browser, nije httpOnly). Pravi tok iz specifikacije: kratkotrajan access token (JWT) i refresh token u httpOnly kolačiću koji postavlja API; frontend ga ne čita.
- Mock lozinke su u memoriji (`services/mock/passwords.ts`), svi počinju sa `taskflow123`. Mock podaci (korisnici, lozinke, tokeni) žive u memoriji taba, pa se posle osvežavanja stranice vraćaju na početne; cookie ostaje, pa korisnik koji više ne postoji dobija 401 i ide na prijavu.
- Prijava: nepoznat e-mail i pogrešna lozinka daju istu poruku (401). Pozvani korisnik (INVITED) još nema lozinku, pa odmah dobija 403 „Accept your invitation first.“; to otkriva da je e-mail pozvan, što je prihvaćeno radi jasne poruke. Deaktiviran nalog dobija 403 tek posle tačne lozinke. API treba da uvede i rate limiting na prijavi (spec).
- Blok „Demo accounts“ na prijavi postoji samo dok aplikacija radi na mock podacima; uklanja se u fazi 4 (pravi API), zajedno sa `getDemoAccounts`.
- `proxy.ts` proverava samo da sesija postoji (optimistička provera, kako preporučuje Next.js). Pravi tok je kratkotrajan access token i refresh token u httpOnly kolačiću (spec); prava provera prijave i prava pristupa je uvek na backendu. Bez sesije sve strane aplikacije vode na `/login?next=`, a 401 iz bilo kog zahteva briše sesiju i keš i vodi na prijavu.
- Reset lozinke: odgovor je uvek isti, bez obzira na to da li nalog postoji, a jednokratni token (30 minuta) pravi se samo za postojeći aktivan nalog. Pošto e-mail još ne postoji, mock vraća token (`demoToken`) i strana prikazuje jasno označen demo link; u fazi 2 API šalje link e-mailom i nikad ne vraća token. API čuva samo heš tokena. Demo link radi samo u istom tabu (mock podaci su u memoriji).
- Pozivnica: `inviteMember` pravi jednokratni token (7 dana). Dok e-mail ne postoji (faza 2), dijalog posle slanja prikazuje demo blok sa „Copy invite link“ i „Open invite link“. Pošto su mock podaci u memoriji taba, nalepljen link (novo učitavanje stranice) ne zna za upravo poslatu pozivnicu, pa „Open invite link“ otvara link unutar aplikacije. Za demo postoji fiksna pozivnica za Milana: `/invite?token=demo-invite-milan` (radi i posle osvežavanja). API čuva samo heš tokena i nikad ga ne vraća.
- Interfejs prema ulozi je zasad urađen za Team (pozivanje, izmena i deaktivacija samo za admina), Resources (Allocate Member za admina i PM-a, PM samo na projektima koje vodi; član tima vidi samo svoju zauzetost, bez Project View) i ranije Timesheets (Team Overview) i Settings (Organization); servisi vraćaju 403 kao API. Iz matrice prava još nije pokriveno:
  - kreiranje projekata (admin i PM) i izmena, arhiviranje i brisanje projekta (PM samo za projekte koje vodi);
  - lista projekata i detalji projekta za člana tima: samo projekti na kojima je član;
  - kreiranje zadataka (PM na svojim projektima, član tima na projektima na kojima je član), dodela zadataka (admin i PM) i pomeranje na Kanban tabli i komentari (član samo na svojim projektima);
  - provera članstva i vođenja projekta i za WebSocket konekcije (faza 5).
- My Tasks (`GET /tasks/me`): API treba da podrži iste parametre (`q` po naslovu, `status` = jedan status ili `all`, `priority`, `projectId`, `due` = overdue | week | none), da vraća samo zadatke prijavljenog korisnika na projektima koji nisu arhivirani, bez `status` podrazumevano bez DONE zadataka, i da sortira završene na kraj, a unutar grupa po roku (bez roka na kraju), kao `filterMyTasks` i `compareMyTasks` u `lib/task-filters.ts`.
- Calendar (`GET /calendar?month=YYYY-MM&projectId=`): API vraća rokove zadataka i milestone-ova u mesecu u opsegu uloge (`getProjectsInScope`), sa 400 za neispravan mesec, 403 za projekat van opsega i 404 za nepoznat projekat. Kalendar, My Tasks, Reports i Dashboard keširaju podatke 60 s; posle izmene zadatka na tabli osvežava se samo My Tasks, a ostali pri sledećem učitavanju. Kad stigne Socket.IO (faza 5), događaji o zadacima treba da poništavaju i te ključeve.
- Dashboard (`GET /dashboard/stats`, `/dashboard/project-progress`, `/dashboard/task-distribution`, `/dashboard/activity`, `/dashboard/deadlines`): API računa iste vrednosti u opsegu uloge kao `services/dashboard-service.ts` i `lib/dashboard-metrics.ts`. Hours This Week poredi tekuću nedelju do danas sa istim danima prošle nedelje (`getWeekToDateRanges`), a dok korisnik ove nedelje nema sati, trend se ne vraća (`getWeekToDateTrend`). Recent Activity treba da dolazi iz `ActivityLog` (spec), koji backend upisuje za svaku akciju; mock ga sastavlja iz komentara, završenih zadataka i projekata.
- Reports (`GET /reports?period=&projectId=`): proračun radi ASP.NET Core servis (`lib/report-metrics.ts` ga oponaša i kandidat je za unit testove na obe strane), a NestJS proverava opseg uloge (organizacija / svoji projekti / lični pregled) i vraća 400 za nepoznat period, 403 za projekat van opsega i 404 za nepoznat. Periodi su kalendarski meseci i kvartali (`lib/report-period.ts`).
- `Task.completedAt` treba dodati u Prisma šemu: API ga postavlja pri prelasku u DONE (pomeranje na tabli ili izmena) i briše pri izlasku iz DONE, kao `getCompletedAt`.

## Dorade frontenda (nisu blokirajuće)

Sitnice na frontendu primećene u fazi 1; rade se po potrebi, nezavisno od backenda.

- `DashboardGreeting` ponavlja HTML naslova; može da koristi `PageHeader`.
- `NewProjectButton` još nema akciju. Treba ga povezati kad bude postojalo kreiranje projekta (dijalog ili strana).
- Sadržaj taba projekta se prikazuje tek kad se učita projekat (zaglavlje). Ako tab bude imao svoje podatke (npr. zadaci za Board), oni počinju da se učitavaju posle projekta; po potrebi ih učitavati paralelno.
- Lucide nema brand ikonice, pa GitHub i Figma linkovi imaju neutralne ikonice (kod i dizajn). Ako zatrebaju prave, može se dodati mali SVG ili biblioteka (uz dogovor).
- Zatvaranje panela zadatka (ili prelazak na drugi zadatak) dok je forma za izmenu otvorena odbacuje nesačuvane izmene bez upozorenja. Po potrebi dodati potvrdu.
- U formi zadatka labele se biraju samo od onih koje već postoje na tabli; nove labele zasad ne mogu da se dodaju.
- Kartica Utilization Rate za sada prikazuje prosečnu planiranu alokaciju. Kad stignu Timesheets, treba da prikazuje stvarnu iskorišćenost (evidentirani sati ÷ kapacitet).
- Appearance: izbor teme se ne čuva, jer v1 ima samo svetlu temu. Kad dođe tamna tema, izbor treba čuvati po korisniku (npr. u podešavanjima profila) i primeniti ga pre prvog prikaza stranice.
- U dev režimu Next.js na stranama `/projects/[projectId]` (i `/board`) u konzoli javlja „Could not validate that a segment in your UI has instant navigation“ (`partialPrefetching`). Postojalo je i pre sekcije 1.10; treba proveriti šta tačno blokira instant navigaciju na tim segmentima.
