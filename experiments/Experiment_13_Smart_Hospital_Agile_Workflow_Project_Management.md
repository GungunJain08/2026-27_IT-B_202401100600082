# Experiment 13 Agile Workflow and Project Management

Software Design Principles | IT-B | Academic year 2026-27

Contributor: Rajan Verma | Roll No 202401100600136 | GitHub rajan-2101

Snapshot: 8 December 2026 | Baseline commit c36db1b

## Aim

Demonstrate Agile project management for the Smart Hospital Management System using user stories, a prioritized product backlog, two sprint plans, task allocation and a Scrum Board. The board records verified repository work and planned enhancements.

## 1 Project name

Smart Hospital Management System (SHMS). The current executable scope is the local Node.js login, SQLite database and role dashboard modules. Patient records, diagnostic bookings and medicine reminders remain wider product features and are outside these two sprint plans.

## 2 Team details

Proposed Scrum roles and future task assignments for this practical are shown below. Completed tasks record work performed for this submission; future assignments require team agreement. Existing module authorship remains with its original contributors.

| Team member | Role | Responsibility |
| --- | --- | --- |
| Gungun Jain | Product Owner and tester | Prioritize patient needs; review acceptance criteria and tests. |
| Rajan Verma | Scrum Master and developer | Coordinate sprint planning; review code; maintain the board and documentation. |
| Nidhish Sharma | Developer | Implement validation and session enhancements; support integration. |

### Workflow and completion rules

Move tasks through To Do, In Progress, Testing and Done. Testing applies to executable changes. Documentation moves directly to Done after review. A code task is Done only when its acceptance criteria, relevant tests and regression checks pass; a story is Done only after all its tasks are accepted.

## 3 Product backlog

Points are relative estimates, not hours. High priority items protect access and correctness; medium priority items add session safety and coordination. Existing capabilities are reviewed rather than represented as new development.

| ID | User story | Priority | Points | Sprint |
| --- | --- | --- | --- | --- |
| PB01 | As a patient, I want to log in so that I can access my hospital account. | High | 3 | 1 |
| PB02 | As a hospital user, I want my role dashboard so that I can see relevant modules. | High | 3 | 1 |
| PB03 | As a maintainer, I want automated login tests so that failures are detected early. | High | 5 | 1 |
| PB04 | As a user, I want consistent input validation so that invalid entries are rejected clearly. | High | 3 | 1 |
| PB05 | As a user, I want to log out so that my session cannot be reused. | Medium | 3 | 2 |
| PB06 | As a team member, I want a sprint board so that ownership and progress are visible. | Medium | 3 | 2 |

### Acceptance criteria

| ID | Acceptance criteria | Current evidence |
| --- | --- | --- |
| PB01 | Active seeded users can authenticate; wrong credentials are denied; empty inputs return Invalid Input. | Existing implementation verified. |
| PB02 | Admin, Staff and Patient logins return their own portal and module list. | Existing implementation verified; broader authorization remains outside this demo. |
| PB03 | Existing 13 tests pass; new validation cases are added and pass. | Baseline verified; additional cases pending. |
| PB04 | Agree on trimming rules; implement them consistently and test length limits and non-string inputs. | Pending. |
| PB05 | Introduce an explicit session abstraction; logout invalidates it; protected access after logout fails. | Pending; no session or logout implementation exists yet. |
| PB06 | Two sprints, owners, task states, a Word board and review totals agree. | Board prepared; team review pending. |

## 4 Sprint planning

Each sprint is planned for one week. Dates and capacity will be agreed by the team. These are planning windows, not claims that two weeks have elapsed. The board is a preparation checkpoint across both plans; early documentation work does not mean Sprint 2 has finished.

| Sprint | Duration | Sprint goal | Selected items | Points |
| --- | --- | --- | --- | --- |
| 1 | 1 week | Verify login and dashboards; improve validation and tests. | PB01, PB02, PB03, PB04 | 14 |
| 2 | 1 week | Deliver session logout and sprint documentation. | PB05, PB06 | 6 |

Dependency: T04 implements PB04 in Sprint 1 and must finish before T07. T05 extends the baseline test story. Sprint 2 session work depends on the existing login flow. Story points are counted once in their selected sprint.

## 5 Sprint backlog

| Task | Sprint | Story | Task description | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| T01 | 1 | PB01 | Review authentication and SQLite lookup | Rajan | Done |
| T02 | 1 | PB03 | Run the existing 13 automated tests | Rajan | Done |
| T03 | 1 | PB02 | Review role dashboard routing | Rajan | Done |
| T04 | 1 | PB04 | Agree validation rules and implement fix | Nidhish | To Do |
| T05 | 1 | PB03 | Add boundary and non-string test cases | Gungun | To Do |
| T06 | 2 | PB05 | Implement session creation and logout | Nidhish | To Do |
| T07 | 2 | PB04, PB05 | Run regression after T04 and T06 | Gungun | To Do |
| T08 | 2 | PB06 | Prepare backlog and two sprint plans | Rajan | Done |
| T09 | 2 | PB06 | Create Word Scrum Board and evidence | Rajan | Done |
| T10 | 2 | PB06 | Review board and acceptance evidence | Gungun | To Do |

Rajan = Rajan Verma; Gungun = Gungun Jain; Nidhish = Nidhish Sharma. Pending task owners are proposed. Sprint commitments should be adjusted after the team confirms capacity.

## 6 Scrum Board

MS Word board | SHMS | Checkpoint on 8 December 2026

| To Do | In Progress | Testing | Done |
| --- | --- | --- | --- |
| T04 &#124; Sprint 1<br>Agree validation rules and implement fix<br>Owner: Nidhish | No active tasks | No active tasks | T01 &#124; Sprint 1<br>Review authentication and SQLite lookup<br>Owner: Rajan |
| T05 &#124; Sprint 1<br>Add boundary and non-string test cases<br>Owner: Gungun |  |  | T02 &#124; Sprint 1<br>Run the existing 13 automated tests<br>Owner: Rajan |
| T06 &#124; Sprint 2<br>Implement session creation and logout<br>Owner: Nidhish |  |  | T03 &#124; Sprint 1<br>Review role dashboard routing<br>Owner: Rajan |
| T07 &#124; Sprint 2<br>Run regression after T04 and T06<br>Owner: Gungun |  |  | T08 &#124; Sprint 2<br>Prepare backlog and two sprint plans<br>Owner: Rajan |
| T10 &#124; Sprint 2<br>Review board and acceptance evidence<br>Owner: Gungun |  |  | T09 &#124; Sprint 2<br>Create Word Scrum Board and evidence<br>Owner: Rajan |

All 10 task IDs appear once. Empty In Progress and Testing columns reflect this checkpoint. No unfinished implementation is marked Done.

### Status updates demonstrated

| Task | Transition | Evidence |
| --- | --- | --- |
| T01, T03 | To Do > In Progress > Done | Code reviewed against src/loginModule.js, src/database.js and src/dashboardModule.js. |
| T02 | To Do > In Progress > Testing > Done | npm test executed: all 13 tests passed. |
| T08, T09 | To Do > In Progress > Done | Backlog, plans and the Word board prepared for this submission. |

These transitions describe preparation work in this submission. Future code tasks should enter Testing before Done; failed checks return them to In Progress. Update the sprint backlog and board together whenever a state changes.

## 7 Sprint review

Checkpoint review rather than an end of sprint review. Task totals cover both sprint plans.

| Parameter | Observation |
| --- | --- |
| Total tasks | 10 |
| Done / In Progress / Testing / To Do | 5 / 0 / 0 / 5 |
| Sprint 1 checkpoint | 3 of 5 tasks done; T04 and T05 pending. |
| Sprint 2 checkpoint | 2 of 5 tasks done; T06, T07 and T10 pending. |
| Automated test baseline | 13 passed, 0 failed, across 3 suites on Node.js v25.8.1. |
| Story points planned | 20 total: 14 in Sprint 1 and 6 in Sprint 2. |
| Velocity | Not measured; neither sprint is declared complete. |

### Challenges and improvements

Username documentation says no whitespace, but validateUsername trims surrounding whitespace. T04 must settle that policy before changing behavior. Session storage and logout are absent, so PB05 requires new implementation. Passing login tests do not establish production readiness or enforce patient record authorization.

Next actions: confirm proposed owners and estimates; finish T04 and T05; implement T06; run T07; obtain team acceptance through T10. Review the board briefly each working day and carry unfinished tasks forward explicitly.

## 8 Screenshots and execution evidence

The repository includes screenshots/05_experiment13_scrum_board.png, a screenshot of the rendered Word board on page 4. It is a Word board demonstration, not a hosted GitHub Projects board. The Markdown companion embeds this screenshot for direct viewing.

Baseline verification: npm test on Node.js v25.8.1 completed with 13 tests passed, 0 failed and 3 suites. Evidence for the existing modules is in src/loginModule.js, src/database.js, src/dashboardModule.js and test/*.test.js. No application code was changed for this practical.

## 9 Result

Agile workflow was demonstrated through six user stories, a prioritized backlog, two one week sprint plans, ten allocated tasks, a Word Scrum Board and recorded status updates. Five preparation tasks are complete and five enhancement or review tasks remain To Do. The software sprints remain open.

### Reference

Practical11,12,13 Manual.pdf, Practical 13, pages 6-9: Agile Workflow and Project Management. Existing repository documentation and source at baseline c36db1b supplied project context.

![Experiment 13 Word Scrum Board](screenshots/05_experiment13_scrum_board.png)

Editable Word deliverable: [Experiment_13_Smart_Hospital_Agile_Workflow_Project_Management.docx](Experiment_13_Smart_Hospital_Agile_Workflow_Project_Management.docx).
