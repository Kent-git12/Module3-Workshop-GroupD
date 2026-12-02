# Module 03 — Open Questions

Module 03 is **Demand Management and Staffing Tracking**. This file tracks business decisions as implementation proceeds one slice at a time. The first demand and position entry slice has started; unresolved rules remain open for later slices.

**Meeting reviewed:** 2026-12-02, with Nenad answering the business questions. The [automatic timestamped transcript](MODULE_03_MEETING_2026-12-02_AUTO_TRANSCRIPT.srt) may contain recognition errors; the notes below paraphrase the clear points and retain uncertainties.

**Status key:** `OPEN` = not answered · `PARTIAL` = answered in part, with a follow-up needed · `DECIDED` = usable business rule agreed · `IMPLEMENTED` = reflected in the module.

| # | Question | Status | Decision |
| --- | --- | --- | --- |
| 1 | Who can initiate staffing demand? | **PARTIAL** | PMO maintains demand; source is PM/Delivery. In-app submission rights still need detail. |
| 2 | Which job roles are valid? | **DECIDED** | Free text, per the existing note; incoming requests are not consistently structured. |
| 3 | How should skill matching work? | **PARTIAL** | Named key skills matter; practical target is about 70–80% of main skills, with complementary candidates possible. Formula remains open. |
| 4 | What availability is required? | **OPEN** | — |
| 5 | How should seniority and range codes be judged? | **PARTIAL** | Demand positions now have an optional Beginner-to-Master select and separate notes, per user feedback. Above-range candidates can be proposed with an explanation; formal workforce codes and comparison rules remain open. |
| 6 | What does “accept candidate” do? | **DECIDED** | Allocation is a separate, confirmed step; offer a button to begin it, with no automatic allocation. |
| 7 | How are multi-person requests filled? | **PARTIAL** | Track each position separately; finish the demand when positions are filled or canceled. Partial allocations still need a rule. |
| 8 | Who records the final candidate decision? | **PARTIAL** | The requesting PM makes the decision; who records it and the exact HR BP/PMO workflow still need detail. |
| 9 | Which functions are mandatory, and which can be postponed? | **PARTIAL** | Nenad identified the operational minimum; he did not explicitly approve a postponed list. |

## 1. Who can initiate staffing demand? — **PARTIAL**

Is every staffing request entered by PMO, or can a line manager submit one through the existing governance workflow? Does a project manager need access?

**From Nenad (00:01:25–00:01:54; 00:07:07–00:08:11; 00:11:16–00:11:40):** Demand originates with PM/Delivery. It may arrive as an informal email/conversation or a structured notification from an existing Italian application. PMO needs to enter and edit the demand in the nearshore application. HR BPs need to update candidate/CV tracking; higher management should have read access.

**Still open:** Can a line manager submit a demand directly in this app, or only through PMO? Does the requesting PM have an account here, or is their request and decision entered by PMO? Should the Italian application's notification be integrated or entered manually?

## 2. Which job roles are valid? — **DECIDED**

Should roles such as Developer and Tech Lead come from a managed list, or remain free text? The reference specification leaves canonical job titles unresolved.

**Decision:** Use free text for requested role names. This was already noted in this file before the transcript review. Nenad described variable, sometimes unstructured requests with a free-text notes field (00:00:56–00:01:54). No canonical role list was provided.

## 3. How should skill matching work? — **PARTIAL**

Are mandatory skills hard requirements or heavily weighted preferences? Should self-assessed skills count when no validated level exists? How should the 80% recommended-fit score be calculated?

**From Nenad (00:02:10–00:03:06):** A specifically requested core skill such as Java matters, but PMO may cover a broad request with complementary people (for example, one with Java and one with Angular). In practice the team tries to cover roughly 70–80% of the main skills; this is a working target, not an exact scoring algorithm.

**Implemented interim workflow (2026-12-02):** PMO can select active Module 01 skills on each position, search active employees across the workforce using factual requested-skill and role-term matches, and add one or several worker suggestions with a shared reason. PMO can shortlist or decline each suggestion. Line managers do not submit suggestions. No agreed match score or automatic recommendation is claimed.

**Still open:** Exact score/weight formula; whether every mandatory skill must be present on each candidate; whether self-assessed but unvalidated skills may count; how complementary groups are scored. The deferred epic's 80% “Recommended” badge is not yet a confirmed formula.

## 4. What availability is required? — **OPEN**

Must a candidate have the requested allocation percentage available throughout the full request period, or only at the planned start date?

**Decision:** Pending. The recording did not resolve start-date versus whole-period availability.

**Current display rule (2026-12-02):** PMO's employee search shows available percentage at the planned start date, or today if no date is set. This is a point-in-time aid, not a full-period eligibility decision.

## 5. How should seniority and range codes be judged? — **PARTIAL**

What are the official seniority and workforce range codes? Can an above-range candidate be proposed with an exception note?

**From Nenad (00:05:17–00:06:47):** PMO can propose a more senior or more expensive candidate and explain the trade-off in a short note. Incoming PM requests do not consistently express seniority on a numeric 1–5 scale, so that scale should not be assumed for demand entry.

**User feedback (2026-12-02):** Add a position-level select with Beginner, Intermediate, Advanced, Expert, and Master, with a separate free-text Notes field below it. This is an optional requested seniority label, not a numeric skill assessment or formal workforce range code. Implemented in the demand form and API; the migration preserves text previously entered in the old notes field.

**Still open:** Official code list, any hard budget or grade limits, and how a candidate's code compares with a request.

## 6. What does “accept candidate” do? — **DECIDED**

Should accepting a candidate open a prefilled allocation form for PMO review, or save the allocation immediately? The deferred staffing epic describes both outcomes.

**Decision (00:09:24–00:10:18):** Do not automatically create a Module 02 allocation when a demand is filled or a candidate is accepted. A separate onboarding/allocation confirmation is required because the person may join a new project, expand an existing one, or replace someone. Provide an optional action that opens the allocation flow with relevant details for review.

## 7. How are multi-person requests filled? — **PARTIAL**

For a request for several people, does each confirmed allocation count as one filled position? Can partial allocations or complementary candidate groups fill a position?

**From Nenad (00:03:33–00:04:49):** It depends on what was requested. If three people at 100% are requested, three positions must be tracked and filled. Track each position separately: for example, three may be filled immediately while two remain open for hiring, or the remaining two may later be canceled. Complete the demand when all positions are filled or canceled.

**Implemented interim workflow (2026-12-02):** PMO/Admin explicitly mark each position filled or cancelled, can reopen it with a reason, and can read status history. A demand is completed when all its positions are terminal; filled and cancelled counts remain separate. No allocation is created by these status changes.

**Still open:** Whether two part-time people can fill one position; how complementary skill groups map to positions; what business event should prompt PMO to mark a position filled.

## 8. Who records the final candidate decision? — **PARTIAL**

The reference workflow has PMO proposing candidates and HR Business Partner coordinating interviews. Should the application track interview steps and feedback, or only the final candidate outcome recorded by PMO?

**From Nenad (00:04:51–00:05:09; 00:07:19–00:07:50; 00:11:16–00:11:40):** The requesting PM makes the final candidate decision. The application must track internal and external candidates, CV sent dates, feedback, interviews, offers, acceptance, and start dates. HR BPs may update CV/candidate tracking; PMO may update both demand and tracking. Higher management views the information without editing it.

**Still open:** Who enters the PM's final decision in the app, whether the PM has direct access, and the exact HR BP versus PMO edit permissions for each tracking stage.

**Role decision (2026-12-02):** The user chose the **HR** role, rather than HR Business Partner, to add a separate note or suggestion to each selected employee. PMO sees those notes and makes its own per-position shortlist/decline decision. The HR note is attributed and retained; it does not mark the position filled or replace the requesting PM's final choice. PMO currently records internal candidate timeline events; broader HR/HR BP permissions remain open.

**Implemented internal tracking (2026-12-02):** PMO/Admin record dated CV/profile, feedback, interview, offer, and start events on each `PositionSuggestion`. PMO records the requesting PM's accepted or rejected result as a final, attributed event and current worker-position outcome. A rejected worker and the reason remain in history. HR reads the timeline and keeps its separate review notes. No outcome automatically fills a position or creates an allocation. External candidate handling and whether the requesting PM will have a direct app account remain open.

## 9. Which functions are mandatory, and which can be postponed? — **PARTIAL**

Which functions must be present to replace the current Excel process, and which can wait without stopping the staffing team from operating?

**Mandatory according to Nenad (00:06:55–00:08:45):**

- Enter and maintain each demand with all available information: project, client, organization area, people needed, request initiation date, planned start and end dates, skills, and notes. The initiation date matters because it shows how much lead time PMO received.
- Track both internal employees and external market candidates against a demand.
- Track the candidate process: when a CV/profile was sent, client or PM feedback, interview timing and feedback, offer, offer acceptance, and actual or planned start date.
- Track each requested position and its outcome, including positions filled or canceled, as described at 00:03:59–00:04:49.
- Provide a shareable list/report of candidates in process and open demands, with visibility by organizational area.

**Explicit workflow boundary (00:09:35–00:10:18):** Filling a demand must not automatically create a Module 02 allocation. Onboarding and allocation require a separate confirmation step; a link or button into that flow would be useful.

**Still open:** Nenad did not name features that may be postponed. Advanced match scoring, automatic import from the Italian demand system, and longer-range forecasting are *possible* later-phase candidates inferred from the meeting and existing specs; none should be marked deferred without stakeholder confirmation. Confirm whether the first release needs a CSV/Excel export for the shareable report, and which candidate timeline fields are required on day one.

## Additional requirements and follow-ups from the meeting

| Topic | Status | Meeting evidence / next decision |
| --- | --- | --- |
| Internal and external candidates | **PARTIAL** | Both must be tracked (00:07:19–00:07:28). Decide the external-candidate data model, privacy rules, and whether recruiting-system integration is needed. |
| Candidate process timeline | **PARTIAL** | Internal candidate events and PM outcome are implemented; external candidates, any stricter stage transitions, and later HR/HR BP update rights still need decisions. |
| Demand fields | **PARTIAL** | Capture project when known, client, organization area, people needed, request initiation date, target start and end dates, and available notes (00:07:50–00:08:20). User decision: a demand may exist before a project; the project link is optional. Other field details remain open. |
| Reporting | **PARTIAL** | Nenad wants shareable lists/reports showing people in process, open demands, and demand by organization area (00:08:20–00:08:45). Define exports, filters, and report ownership. |
| Audience and access | **PARTIAL** | The app is for nearshore users, not the Italian demand creators (00:10:34–00:10:48). HR BPs need visibility across demands to cover for colleagues; PMO edits demands and tracking; higher management reads all (00:10:48–00:11:47). Map the named people to existing or new roles and confirm field-level permissions. |

## References

- [Module 02 deferred staffing epic](docs/tasks/module-02/epic-05-staffing.md)
- [Module 02 decisions and assumptions](docs/tasks/module-02/m2-open-questions.md)
- [Reference business specification](optimal-spec.md)
- [Automatic meeting transcript](MODULE_03_MEETING_2026-12-02_AUTO_TRANSCRIPT.srt)

When a question is fully answered, update its status in both the table and heading and record the agreed rule. Keep unresolved parts under **Still open** until they are decided.
