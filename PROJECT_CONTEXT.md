# Project Context — Eng Skill Matrix

Last checked: 2026-12-02 (Europe/Berlin). This is a snapshot of the repository and the local Podman session, not a release or production readiness assessment.

## What the project does

Eng Skill Matrix is an internal workforce application with **two implemented modules in the same backend, frontend, and database**:

1. **Module 01 — Skill Matrix:** employee records, skill catalog and categories, employee skills, manager validation, certifications, import/export, dashboard, and audit history.
2. **Module 02 — Workforce Management and Resource Allocation:** clients and projects, employee allocations, bench and availability views, engagement skills, governance workflows, notifications, workforce import, and an employee's own assignment history.

The business problem behind Module 02 is that project assignments and availability were tracked in disconnected Excel files. The intended shared view lets PMO, line managers, HR, and HR business partners see who is assigned, who is available, and what changed over time. See [the Module 02 overview](docs/tasks/module-02/README.md) and [the reference specification](optimal-spec.md).

The Module 02 plan explicitly defers **staffing requests and candidate matching** and **leave requests and capacity forecasting** to later work. The reference specification describes a broader vision; the [Module 02 task folder](docs/tasks/module-02/README.md) records the MVP decisions. Module 02 is present in working code: frontend pages and navigation, backend controllers and services, database migrations, and end-to-end tests. The root [README](README.md) also identifies both implemented modules.

## Repository map

| Path | Purpose |
| --- | --- |
| `backend/` | Java 21 / Spring Boot 3.3.5 API, JPA services/repositories, security, tests, and Liquibase migrations. |
| `frontend/` | React 18 / TypeScript / Vite app with Material UI, React Router, Axios, Zustand, and React Query. |
| `e2e/` | Playwright browser tests for Module 01 regression and Module 02 epics. |
| `podman/` | Compose definition and local deployment instructions. |
| `docs/architecture/` | Architecture and role/access documentation. |
| `docs/tasks/module-02/` | Module 02 epics, data model, API scope, acceptance criteria, and demo script. |
| `docs/spec/slices/` | Module 01 feature specifications. |
| `docs/api/openapi.yaml` | API contract. |
| `scripts/` | Development and automation helpers; some assume Docker or a Unix shell. |

The API uses the server context path `/wms/skillmatrix`, with application endpoints under `/api`. The backend follows controller → service → repository/JPA layers; Liquibase manages the PostgreSQL schema. Authentication uses JWT, and the frontend holds the token in memory. See [architecture overview](docs/architecture/overview.md), [backend configuration](backend/src/main/resources/application.yml), and [frontend routes](frontend/src/router/AppRouter.tsx).

## Implemented user-facing areas visible in the source

- Module 01 routes include login, dashboard, employees and employee detail, My Skills, My Team, skill catalog/categories, validation requests, certifications, import, and audit log.
- Module 02 routes include workforce dashboard, projects and project detail, bench, availability, workforce import, governance workflows, and My Assignments.
- Module 02 backend code includes controllers and services for clients, projects, organizational structure, allocations, bench, availability, engagement skills, notifications, workflows, workforce import, and a Workday CSV sync adapter.
- Six roles appear in the Module 02 design: `ADMIN`, `PMO`, `LINE_MANAGER`, `HR_BUSINESS_PARTNER`, `HR`, and `EMPLOYEE`. Frontend routes are role guarded, but the backend must enforce each operation's access rules; known skill permission gaps are recorded below.

Key Module 02 rules in the documentation: an employee can have several simultaneous project allocations; availability is calculated from allocation percentages and capacity; bench means no active assignment; assignment changes have history/audit records; over-allocation needs an authorized override with a comment. See [Module 02 data model](docs/tasks/module-02/m2-data-model.md), [API scope](docs/tasks/module-02/m2-api-scope.md), and [Epic 09 acceptance criteria](docs/tasks/module-02/epic-09-deploy.md).

## Skill and role CRUD review

Reviewed on 2026-12-02 against [the RBAC matrix](docs/architecture/rbac-matrix.md), the [skill catalog spec](docs/spec/slices/03-skill-catalog.md), and the current controllers, services, and frontend routes. These are code-review findings, not fixes or a complete runtime test.

| Area | Present | Missing or inconsistent |
| --- | --- | --- |
| Global skill catalog | List, get by ID, create, update, and soft-delete/deactivate. Writes are admin-only in `SkillService`. | No reactivation operation or status field in `SkillRequestDto`. |
| Skill categories | List, create, update, and deactivate. Writes are admin-only in `SkillCategoryService`. | No get-by-ID endpoint; the list returns only active categories, and there is no reactivation operation. |
| Own employee skills (`/api/me/skills`) | List, add, update, and delete; update/delete check ownership and editable status. | `MeController` permits any authenticated role to write, including HR, although the RBAC matrix describes HR skill access as read-only. |
| Another employee's skills | List, add, update, and delete endpoints exist. | `EmployeeSkillService` checks direct-report scope for a line manager's **read**, but not create/update/delete. HR is allowed to write despite the RBAC matrix's read-only rule. The non-self update/delete methods do not check the skill's validation status, so they can target submitted or validated records. |
| Role management | Six roles are defined in the `UserRole` enum and used by access checks. | There is no role-management CRUD API; roles are fixed in code. Whether such an API is needed is a future product decision. |

Additional skill lifecycle issues found in code:

- `EmployeeSkillService` writes a history row when an employee skill is added, then its delete methods call repository delete on the same employee-skill record. `employee_skill_history.employee_skill_id` has a restrictive foreign key to that record. Deleting a record with history is therefore likely to fail at database flush; the delete paths need an explicit history-preserving design and a runtime test.
- `SkillService.deactivate` checks use in `employee_skill` only. Module 02 also references catalog skills from `engagement_skill`, so deactivation logic does not account for that relationship.
- `SkillService` accepts any existing category ID on create/update, including an inactive category. `EmployeeSkillService` accepts any existing skill ID when adding a profile skill, including an inactive or deprecated skill.
- The backend allows all authenticated roles to read the skill catalog, but the frontend's `/skills` route and navigation are admin-only. The employee detail page shows a skill profile but has no create/update/delete controls for the non-self employee-skill endpoints. The My Skills page shows edit/delete only for `DRAFT`, while its backend permits `NEEDS_CLARIFICATION` too.

Relevant implementation: [skill catalog service](backend/src/main/java/it/eng/wsm/skillmatrix/service/SkillService.java), [category service](backend/src/main/java/it/eng/wsm/skillmatrix/service/SkillCategoryService.java), [employee-skill service](backend/src/main/java/it/eng/wsm/skillmatrix/service/EmployeeSkillService.java), [self-service controller](backend/src/main/java/it/eng/wsm/skillmatrix/controller/MeController.java), [employee-skill controller](backend/src/main/java/it/eng/wsm/skillmatrix/controller/EmployeeSkillController.java), and [frontend routes](frontend/src/router/AppRouter.tsx).

## Local running instance on this machine

On 2026-12-02 the following Podman containers were running:

| Container | Host port | Notes |
| --- | --- | --- |
| `skill-matrix-db` | `5433` → PostgreSQL `5432` | Healthy; data is in named volume `skill-matrix-db-data`. |
| `skill-matrix-backend` | `8081` → app `8080` | Spring Boot API and Swagger. |
| `skill-matrix-frontend` | `5173` → Nginx `80` | Production frontend build configured to call API on host port `8081`. |
| `kb` | `8080` | Separate knowledge-base container; it already occupied host port `8080` and was left running. The user starts it using a desktop `start-kb.bat`. |

The Skill Matrix containers share Podman network `skill-matrix-net`. Local URLs:

- App: <http://localhost:5173>
- API base: <http://localhost:8081/wms/skillmatrix>
- Swagger UI: <http://localhost:8081/wms/skillmatrix/swagger-ui.html>

The local Podman version is **4.3.1** and does not provide `podman compose`; `podman/.env` was absent. For this session, the three services were built and started with direct `podman build` / `podman run` commands, using the existing Containerfiles and a temporary copy with fully qualified Docker Hub image names. The backend received a newly generated JWT signing secret at container creation; the secret is not recorded in this file. The running backend uses database `skillmatrix`, database user `skillmatrix`, and the repository's local demo database password. Optional SMTP and Azure OpenAI integrations were not configured; Workday sync defaults to disabled.

The repository's [Podman README](podman/README.md) and [compose file](podman/podman-compose.yml) describe the standard deployment on backend host port `8080`. **This machine's running instance uses `8081`** because `kb` occupies `8080`. A future frontend rebuild must keep `VITE_API_BASE_URL=http://localhost:8081/wms/skillmatrix` while that port assignment applies.

To inspect or restart the already created containers from PowerShell:

```powershell
podman ps -a --format '{{.Names}} {{.Status}} {{.Ports}}'
podman start skill-matrix-db
podman start skill-matrix-backend
podman start skill-matrix-frontend
podman logs --tail 100 skill-matrix-backend
```

Start the database before the backend. `podman start` reuses each container's existing settings and images; rebuilding after source changes is a separate step. Do not remove `skill-matrix-db-data` if the local database should be retained.

## Demo login

The [Podman README](podman/README.md) lists these seeded demo accounts. **Every account below uses password `password`. Usernames are case sensitive**: `admin` succeeds, while `ADMIN` returns HTTP 401.

| Username | Role |
| --- | --- |
| `admin` | Administrator |
| `pmo.user` | PMO |
| `manager` | Line Manager |
| `hrbp.user` | HR Business Partner |
| `hr` | HR |
| `employee` | Employee |

These are development/demo credentials, not production accounts. Seed data lives in the [Liquibase changelog](backend/src/main/resources/db/changelog/002-seed-data.sql) and related seed migrations.

## Verification performed in this session

- PostgreSQL reported healthy, and the backend completed all 93 Liquibase changesets on its first startup.
- The frontend URL, Swagger UI, and an API login request each returned HTTP 200.
- Authenticated Module 02 requests for `/api/workforce/summary`, `/api/projects`, and `/api/workforce/bench` each returned HTTP 200 using the PMO demo account.
- Direct API login checks returned HTTP 200 for all six lowercase demo usernames above with password `password`; `ADMIN` returned HTTP 401.
- Backend and frontend container images built successfully. The frontend build completed TypeScript checking and Vite bundling; backend image packaging completed with Maven's tests skipped by its Containerfile.

This session did **not** run the full backend, frontend, or Playwright test suites. The browser screenshot showed the login page and an "Invalid credentials" message while `ADMIN` was entered in uppercase; the tested lowercase username resolves that specific issue.

## Where to go next

### Module 03 current local slice (2026-12-02)

- [Module 03 architecture and status](docs/tasks/module-03/architecture.md) describes the demand-entry slice and its pending lifecycle decisions. [Open questions](MODULE_03_OPEN_QUESTIONS.md) remain the decision log.
- The running Podman backend (`8081`) and frontend (`5173`) now include demand and position create/list/detail/edit. Open `http://localhost:5173/workforce/demands` after logging in as `admin` or `pmo.user` to review the screen. HR and HR BP can view demands.
- The local database has a clearly labelled **Module 03 demo client** and a two-position demand without a project for visual review. Existing backend/frontend containers were preserved as stopped `*-m2-backup` containers for rollback.
- Module 03 Liquibase changesets `018` through `022` are applied locally. Demand and position CRUD, soft archive/restore, explicit position outcomes and history, and active Module 01 requested skills are implemented. PMO/Admin search active employees from each open position, select one or several workers, and add suggestions with a shared reason in one transaction; they can then shortlist or decline each suggestion. Line managers do not submit suggestions. Matching is factual (role terms, validated requested skills, availability at planned start or today), with no agreed score. The demo demand has PMO proposals for James Harrison, Emma Johnson, and Emily Turner on Frontend Developer; Emma and Emily were added together through the batch flow. The earlier Emma Johnson manager-created Java Developer suggestion remains as tracking history. Candidate CV/interview/offer tracking, reports, and allocation handoff remain open. Frontend and backend production builds passed on 2026-12-02. A duplicate-containing batch returned 409 without saving its other employee.
- Module 03 changeset `023` adds append-only HR reviews per worker suggestion. The **HR** role can read selected employees on a demand and add an attributed note to each active suggestion; PMO/Admin see those notes beside each employee and keep their separate shortlist/decline action. The demo James Harrison proposal has a labelled HR review (`76044336-ce37-48b7-aa43-e2d4e95d5838`). HR cannot make PMO decisions, and PMO cannot author HR notes. The requesting PM's final candidate choice and later CV/interview/offer stages remain future work.
- PMO candidate search now displays validated requested-skill coverage (count and percentage), self-assessed requested skills separately, and requested skills without current evidence. Availability versus requested allocation and role/profile terms remain separate facts; equal coverage can tie. [Sample skill inserts](docs/tasks/module-03/sample-skill-coverage-data.sql) added TypeScript and Angular to the active catalog and 16 employee-skill records. The Java Developer position requests Java, Spring Boot, and PostgreSQL; Noah is 3/3, Emma and Alexander tie at 2/3 with different skills, and Olivia is 1/3. The Frontend Developer position requests TypeScript, Angular, and React; Emily is 3/3, James is 2/3 plus self-assessed Angular, and Ava is 1/3. No candidate fit threshold or score weighting has been approved.
- Module 03 changeset `024` adds append-only candidate events and a separate final requesting-PM decision on each internal `PositionSuggestion`. PMO/Admin record CV/profile sent, feedback, interview, offer, planned/confirmed start, and PM accepted/rejected events; HR reads the timeline. The result, reason, recorder, and time stay with the specific worker-position record. The demo demand has Alexander Ross rejected for Java Developer (`46aa3fb5-c261-46de-b9fa-ce7b32771809`) after three events, and Ava Mitchell accepted for Frontend Developer (`7ad89952-8026-455d-b7cd-11446ba6fb07`). API checks confirmed a second final decision is blocked (409), HR cannot write PMO events (403), and PM acceptance does not fill the position. External candidates, reports, and allocation handoff remain open.
- User feedback added an optional requested-seniority select (Beginner through Master) above separate position Notes. Migration `019-m3-position-seniority.sql` preserved the previous note values. The local backend and frontend were rebuilt; an API update/read check confirmed both fields persist on the demo demand.
- PMO/Admin can now archive (soft delete) and restore demands. Migration `020-m3-demand-soft-delete.sql` records archive time and actor; positions and audit history stay in place. The Demands page has Active and Archived tabs, and archived details remain readable by HR/HR BP. API checks confirmed PMO archive/restore, active-list filtering, retained positions, archived edit conflict (409), HR read, and HR archive denial (403).
- PMO/Admin can explicitly mark each position filled or cancelled and reopen it; the demand becomes completed only when all positions are terminal. Migration `021-m3-position-status-history.sql` keeps actor, time, previous/new status, and reason. The reusable position card exposes actions and a history dialog. API checks confirmed completion/reopening, retained history, and HR write denial; no allocation is created by these actions.

- [Module 02 demo script](docs/tasks/module-02/demo-script.md) for a guided walkthrough.
- [Epic 09](docs/tasks/module-02/epic-09-deploy.md) for deploy and acceptance criteria; its checkboxes are planning artifacts and should not be treated as current test results.
- [Module 02 API scope](docs/tasks/module-02/m2-api-scope.md), [data model](docs/tasks/module-02/m2-data-model.md), and [architecture overview](docs/architecture/overview.md) for deeper technical detail.
- [Podman setup](podman/README.md) for the standard compose-based setup on a machine that has Compose available.
