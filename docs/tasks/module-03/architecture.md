# Module 03 — Demand Management and Staffing Tracking

**Status:** Demand entry, archive, position outcomes, requested skills, PMO worker suggestions, HR notes, and internal candidate timelines implemented locally (2026-12-02). External candidates, reports, and allocation handoff remain for later steps.

This design uses the [open questions and Nenad's meeting notes](../../../MODULE_03_OPEN_QUESTIONS.md). The older [Module 02 staffing epic](../module-02/epic-05-staffing.md) is reference material; its automatic allocation and numerical match-score assumptions are superseded by the meeting decisions.

## Purpose and boundaries

Module 03 replaces the PMO staffing spreadsheet. PMO records a demand received from PM/Delivery, tracks each requested position, and follows internal and external candidates through CV submission, feedback, interview, offer, acceptance, and start. Managers can see open demand and people in process by organization area.

Module 03 owns demand, positions, candidate submissions, and their history. It references existing Module 01 skills and Module 02 projects, clients, employees, organization, and availability without copying their master records. **A demand can exist without a project.** Filling a position never creates a Module 02 allocation automatically. A later action can open a prefilled allocation form for separate confirmation.

## Proposed domain model

| Object | Responsibility | Key data |
| --- | --- | --- |
| `Demand` | One incoming staffing request and its source/context | Request date, requesting PM/contact, source, project, client, organization area, notes, created/updated audit fields |
| `DemandPosition` | One requested person/seat, so a five-person demand has five positions | Free-text role name, planned start/end, requested allocation %, optional requested seniority (Beginner, Intermediate, Advanced, Expert, Master), separate notes, outcome, cancellation reason |
| `PositionSkill` | A skill requested for a particular position | Reference to an active Module 01 skill; no automatic score |
| `PositionSuggestion` | An employee selected by PMO for an open position | Worker, PMO actor, reason, proposed/shortlisted/declined/withdrawn status, review note and actor |
| `SuggestionHrReview` | An HR assessment attached to one selected employee | Suggestion reference, free-text note or recommendation, HR author, timestamp; append-only |
| `CandidateSubmission` | Future external candidate considered for a position | External identity/reference, position, current stage, exception note when relevant |
| `CandidateEvent` | Dated steps and feedback for an internal `PositionSuggestion` | Event type, date, notes, actor; covers CV sent, feedback, interview, offer, acceptance, start, and final PM outcome |

`CandidateEvent` is implemented for internal employees; `PositionSuggestion` is the position-specific candidate record, so a second internal candidate object is unnecessary. External candidate personal data, retention, and visibility need their own decision before persistence. A demand may include positions with different roles, skills, and dates. The demand's requested headcount is the number of positions, avoiding two independent counts that can drift apart.

## Position lifecycle

Create a demand with at least one position. Each position begins `OPEN` and can be marked `FILLED` or `CANCELLED` by PMO/Admin. A demand remains `OPEN` while any position is open; it becomes `COMPLETED` when all positions are filled or cancelled. The list and detail views show filled and cancelled counts separately. PMO/Admin can reopen a terminal position, returning its parent demand to `OPEN`.

**Implemented interim rule:** Every outcome change is an explicit PMO/Admin action with a dated, attributed history event and demand audit entry. Cancellation and reopening require a reason; direct `FILLED` ↔ `CANCELLED` changes require reopening first. Terminal positions are read-only until reopened. Marking `FILLED` never creates a Module 02 allocation. Whether a candidate's acceptance or actual start should define when PMO marks a position filled remains a business decision for candidate tracking. Partial fulfillment and multiple part-time workers per position also remain open.

**Demand archive rule (implemented):** PMO/Admin may archive a demand. The API records who archived it and when, logs the action, and leaves the demand and every position in the database. Archived demands leave the default active list but remain available through the Archived list and by ID for HR/HR BP read access. Archived records are read-only until PMO/Admin restores them. The UI reuses the shared `ConfirmDialog` for archive confirmation and `ToastProvider` for feedback. No endpoint physically deletes a demand.

## Demand to project handoff

When an internal employee has been selected for a position, show PMO a **Create allocation** action on that position/candidate row and in its detail view. The action opens the existing Module 02 allocation form with the employee, requested role, percentage, and dates prefilled. If the demand already has a project, preselect it; otherwise PMO selects or creates the project before saving. PMO reviews the final dates and percentage, then explicitly confirms. The Module 02 allocation service remains responsible for its capacity and conflict checks. Record the resulting allocation reference on the position/candidate so the handoff is visible and cannot accidentally be repeated. An external candidate first needs an employee/onboarding record before this action is available.

This handoff is a proposed interaction. The confirmed business rule is that allocation is separate and never automatic. A selected candidate may be tracked before a project exists, so the position outcome and allocation state must be shown separately.

## First implementation slice

1. **Done:** Add a Module 03 backend package following Module 02's controller, service, repository, entity, DTO, security, audit, and Liquibase conventions. Persist demands and positions in one transaction. Validate dates, required context, and at least one position. Expose list, detail, create, and edit endpoints for demands and positions.
2. **Done:** Build a demand list and detail/create/edit flow. A reusable `DemandCard` represents one demand and a reusable `PositionCard` represents one position; list components render these objects through `map`. Page components handle routing and data loading.
3. **Done for this slice:** Reuse `WorkforcePageHeader`, `StatusChip`, `DateField`, and the app's `ToastProvider` for successful create/save actions. `DateField` now accepts an optional maximum date, allowing future staffing dates without changing its original default. Use `DataTable` and `ConfirmDialog` when later tabular reporting or confirmations call for them. Follow the root [component reuse rule](../../../AGENTS.md).
4. **Done for this slice:** Use Axios/TanStack Query for server state and cache invalidation. New query functions pass the abort signal to Axios; no RxJS Observables or unmanaged subscriptions were added.

This slice is reviewable at `http://localhost:5173/workforce/demands`. PMO can create a demand with multiple positions, edit the demand and each open position, mark positions filled/cancelled, reopen them, view outcome history, and see the derived demand status. The local database has a clearly labelled **Module 03 demo client** and a two-position demand (`bbf4c216-e456-4c27-b121-f08e7cde68e4`) for review. Candidate tracking and reports remain later required slices.

## Worker suggestion slice (implemented)

PMO/Admin select **Show employee suggestions** on an open position in the demand detail. They search active employees across the workforce, view factual role-term and validated requested-skill matches, and see available allocation percentage at the planned start date (today when no start is set). The list orders employees by those facts but does not claim an agreed match score or eligibility threshold. PMO can select several employees for one position and add them with a shared note in one transaction; the API prevents duplicate active suggestions per employee and position. Line managers do not submit suggestions.

**Skill coverage display:** For a position with requested skills, each employee shows `validated requested skills / all requested skills` and the rounded percentage. Exact Module 01 skill IDs count; role/profile words do not. Active self-assessed skills (`DRAFT`, `SUBMITTED`, `NEEDS_CLARIFICATION`) are shown separately and do not increase validated coverage. Rejected and archived skill records are excluded. Requested skills with neither kind of current evidence are listed by name. With no requested skills, show "No requested skills specified" rather than 100%. Candidates sort by validated match count, whether point-in-time availability meets requested allocation, role/profile term count, then name and ID for stable ordering. Equal skill coverage remains an explicit tie; there is no automatic candidate recommendation or hard 70–80% threshold. [Sample skill data](sample-skill-coverage-data.sql) now gives the Java position Java, Spring Boot, and PostgreSQL, and the Frontend position TypeScript, Angular, and React. Existing employees show 33%, 67%, and 100% coverage; Emma and Alexander tie at 67% for Java but cover different skills.

PMO/Admin see suggestions on the demand detail page and can shortlist or decline proposed suggestions. A decline requires a reason. Shortlisting is a review state only: it does not fill a position, accept a candidate, or create an allocation. Suggestions remain visible after archiving for tracking. The UI reuses the existing status chip and toast, renders one `SuggestionCard` per suggestion, and uses TanStack Query abort signals for reads.

The **HR** role sees selected employees on the demand detail and can add a separate, attributed note or recommendation for each active suggestion on an open position. Several HR notes may be added over time; they are retained for tracking. PMO/Admin can read all HR notes beside the corresponding employee and make their separate shortlist or decline decision. HR cannot change PMO decisions, and PMO cannot write HR notes. Archived and terminal records remain readable; adding HR notes requires an active suggestion and open position. This HR assessment does not replace the requesting PM's final candidate choice.

**Internal candidate timeline (implemented):** PMO/Admin may append dated profile-sent, PM feedback, interview, offer, and start events to a selected worker. The requesting PM's accepted or rejected result is recorded by PMO as a final event and as the current decision on that worker-position suggestion, with note, recorder, and time. Rejection does not erase the suggestion or its earlier events, and the same employee can have a different outcome for another position. A second final decision is blocked. HR can read the timeline and add separate HR reviews before the final decision. Recording PM acceptance does not fill the position or create a Module 02 allocation. The demo demand has an Alexander Ross rejection for Java Developer and an Ava Mitchell acceptance for Frontend Developer for review. Full-period availability and the exact event that should trigger a filled position remain open rules.

## Access proposal

PMO and Admin create/edit demands and positions, suggest employees, and record internal candidate steps and the requesting PM's final decision. HR sees demands, selected employees, and candidate timelines and can append HR review notes. HR BP sees demands; later tracking permissions remain to be decided. The requesting PM makes the final candidate choice, which PMO currently records in the app. Backend authorization enforces these rights.

## Decisions needed before candidate tracking and access expansion

1. **Position completion meaning:** Does a position become filled when the candidate accepts, when their start is confirmed, or only after another PMO confirmation? Can two part-time people jointly fill one position? The current manual PMO action avoids an automatic trigger until these rules are settled.
2. **In-app initiator and roles:** Is PMO the only in-app demand creator, with PM/Delivery requests entered on their behalf? Which existing account roles correspond to PMO, HR BP, and management? Proposed first-slice default: PMO/Admin create; other groups read according to their confirmed role mapping.

Record answers and status in [Module 03 open questions](../../../MODULE_03_OPEN_QUESTIONS.md) before implementing the affected workflow. Availability period, formal workforce range-code matching, candidate workflow permissions, exports, and external-candidate handling remain open for later slices.
