# AI Learning Platform Redesign

## Background

The current project already contains substantial course content, runnable examples, a static teaching site, and a React course site. Its main weakness is not lack of material, but that the experience still assumes a learner who can already self-navigate AI concepts, API usage, and engineering terminology.

This redesign shifts the project from a "course material collection" into a guided learning platform for beginners while keeping the content aligned with current AI engineering practice and mainstream China-market hiring demand for:

- AI application engineers
- LLM engineers
- LLM algorithm engineers

## Problem Statement

The current experience has four gaps:

1. Learning path is content-first instead of learner-first.
2. Beginners can hit jargon, tooling, and sequencing barriers too early.
3. Interactive guidance is weak, so users must decide what to learn next by themselves.
4. Course modules are not explicitly mapped to job-ready capability coverage.

## Goals

1. Make the React course site the primary learning product.
2. Rebuild the learning path so a beginner can always tell what to learn now, next, and why.
3. Enrich content without turning the platform into a knowledge dump.
4. Keep the curriculum aligned with current AI engineering practice, including RAG, Agent workflows, evaluation, guardrails, and production concerns.
5. Add explicit JD-oriented capability mapping for major AI technical roles.

## Non-Goals

1. Rewriting every single lesson and example in one pass.
2. Building a backend, login system, or cloud persistence in this phase.
3. Turning the platform into a general-purpose LMS.
4. Exhaustively covering every possible AI job posting on the market. Instead, we optimize for broad coverage of mainstream hiring requirements based on recent public job samples and trend signals.

## Product Positioning

This project becomes an "AI learning operating system" for beginners and transitioning developers.

The primary promise is:

"A learner with weak AI foundations can enter from a clear starting point, follow a guided path, build real projects, understand current mainstream AI engineering patterns, and see how each module maps to employable job skills."

## Primary Users

### 1. Beginner / Career Switcher

- Limited or no AI background
- May not understand APIs, environment variables, terminals, or JSON
- Needs simple explanations, strong direction, and fast feedback loops

### 2. Developer Transitioning Into AI

- Has frontend, backend, or full-stack experience
- Needs an efficient path from generic development into LLM application engineering
- Cares about RAG, Agent systems, evaluation, integration, and delivery

### 3. Job-Oriented Learner

- Wants to align study with hiring demand
- Needs visible coverage of role expectations and project outputs
- Cares about resume-ready outcomes and interview explanation ability

## Design Principles

1. Beginner first: reduce drop-off before expanding scope.
2. Learn by guided completion: always show the next meaningful action.
3. Explain at three levels: beginner, engineering, interview.
4. Frontload momentum: get users to a runnable win early.
5. Tie every module to job-relevant skills and project outcomes.
6. Keep "frontier" content grounded in practical runnable patterns.
7. Favor clarity and confidence over maximal density.

## Recommended Approach

We will use a dual-axis design:

- Front axis: beginner-friendly guided learning path
- Back axis: role capability matrix derived from recent AI job demand

This is the recommended approach because it balances the user's two strongest requirements:

- The platform must become easy enough for beginners to truly learn from
- The curriculum must still feel current, deep, and market-relevant

## Alternatives Considered

### Option A: Content Encyclopedia

Pros:

- Fast to expand
- Easy to add more frontier topics

Cons:

- Increases beginner overwhelm
- Does not solve pathing or completion problems

### Option B: Pure JD Prep Platform

Pros:

- Strong hiring alignment
- Easy to message as job-ready

Cons:

- Risks becoming dry and too advanced too early
- Weaker learning experience for true beginners

### Option C: Guided Learning + JD Coverage Matrix

Pros:

- Best balance of usability, depth, and market fit
- Supports both learning confidence and job alignment

Cons:

- Largest redesign scope

Recommendation: Option C.

## Information Architecture

The React site becomes the main product surface and is reorganized into six primary areas.

### 1. Start Here

Purpose:

- Help users identify their starting point
- Reduce overwhelm on first entry

Key elements:

- Goal selection
- Experience-level selection
- Recommended first route
- "Today's first task" card

### 2. Learning Paths

Purpose:

- Replace content-dump navigation with sequential guided tracks

Tracks:

- Zero-Basics Prep
- AI App Development
- Engineering and Production
- Job Sprint

### 3. Course Hub

Purpose:

- Preserve the 12-week structure while presenting it through guided milestones

Behavior:

- Learners can still browse by week
- Default experience is path-first, not week-first

### 4. Capability Map

Purpose:

- Show how learning maps to role requirements

Supported roles:

- AI application engineer
- LLM engineer
- LLM algorithm engineer

Each capability card shows:

- What the skill is
- Why it matters
- Which modules teach it
- Which projects prove it

### 5. Demo Lab

Purpose:

- Convert examples into guided hands-on tasks

Each lab includes:

- Goal
- Prerequisites
- Estimated time
- Run steps
- Common errors
- Done criteria
- Stretch challenge

### 6. Project Journey

Purpose:

- Connect learning with portfolio output

Stages:

- Minimal call app
- Prompt tooling mini app
- Structured output helper
- RAG assistant
- Tool-using workflow app
- Agent system
- Evaluation and guardrails package
- Graduation project

## Curriculum Structure

The existing 12-week curriculum remains as the content backbone, but the learner experience is regrouped into layered tracks.

### Layer 0: Zero-Basics Prep

This layer solves the highest beginner failure points:

- What an API is
- What an API key is
- What a terminal does
- What environment variables are
- What JSON means
- What a model call actually sends and receives

This layer is mandatory in the guided experience for users who self-identify as beginners.

### Layer 1: AI Application Basics

Sequence:

- Minimal LLM call
- Prompt basics
- Structured output
- Basic retrieval
- Basic RAG
- Tool calling
- Minimal agent loop

Outcome:

- Users can build small working AI applications early and feel progress

### Layer 2: AI Engineering Practice

Sequence:

- RAG optimization
- Context engineering
- Routing and memory
- Evaluation and regression
- Guardrails and safety
- Cost and reliability thinking
- Platform and gateway concepts

Outcome:

- Users understand not just how to demo AI, but how to make it production-capable

### Layer 3: Job Sprint

Sequence:

- Capability review
- Project packaging
- Resume wording guidance
- Interview explanation mode
- Graduation project

Outcome:

- Users can connect coursework to job applications and interviews

## Content Presentation Model

Every lesson detail page should support three explanation modes:

### Beginner Mode

- Simple language
- Strong analogies
- Minimal jargon
- Clear "why this matters"

### Engineering Mode

- How the concept works in systems
- Typical implementation patterns
- Failure modes and trade-offs

### Interview Mode

- How to describe the concept in hiring conversations
- Common interview questions
- What depth is expected at this stage

This model lets the same lesson serve both a complete beginner and a job-seeking learner without duplicating the whole curriculum.

## Interaction Design

### Guided Entry

On first visit, the user chooses:

- Goal
- Current experience level
- Time budget

The system then recommends:

- Starting layer
- First lesson
- First lab
- First project target

### Daily Momentum

The home screen should prioritize:

- Continue where you left off
- Today's next step
- Current milestone
- Role skills unlocked so far

### Prerequisite Rescue

If a user opens material above their current level, the interface should visibly offer:

- "I don't understand this yet"
- Suggested prerequisite lessons
- Short fallback explanation

### Progress That Feels Meaningful

Progress should not only mark lesson completion. It should also show:

- Labs completed
- Projects unlocked
- Role capabilities covered

### Example-to-Lesson Loop

Examples should be accessible from lessons and lessons should link directly back to the matching example. The user should not need to guess which code sample belongs to which concept.

## JD Coverage Model

The platform does not claim perfect market exhaustiveness. Instead, it uses a practical coverage matrix based on recurring public AI hiring themes.

The capability matrix should cover at least:

- Python foundations for AI work
- LLM API integration
- Prompt design
- Structured outputs
- Retrieval and vector basics
- RAG design and optimization
- Tool calling
- Agent workflows
- Evaluation and regression
- Guardrails and safety
- Deployment and gateway concepts
- Cost, latency, and reliability awareness
- Project delivery and technical explanation

Each lesson, lab, and project should declare:

- Covered roles
- Covered skills
- Related hiring keywords

## Data Model Changes

The current course data is too presentation-light. We need richer metadata per lesson, week, lab, and project.

### Lesson metadata additions

- `level`
- `prerequisites`
- `roleCoverage`
- `skillTags`
- `jdKeywords`
- `completionCriteria`
- `commonPitfalls`
- `beginnerExplanation`
- `engineeringExplanation`
- `interviewExplanation`
- `nextRecommendedLessonId`
- `relatedLabId`

### Week metadata additions

- `pathLayer`
- `entrySuitability`
- `jobValue`
- `milestone`
- `deliverables`

### Lab metadata additions

- `estimatedMinutes`
- `setupRequirements`
- `runSteps`
- `debugChecklist`
- `doneDefinition`
- `stretchGoals`

### Capability map data

- Role names
- Capability groups
- Coverage status
- Related lessons
- Related projects

## Component Architecture

Primary React areas to add or refactor:

- `App` or route shell: orchestrates top-level view state
- `StartHerePanel`: onboarding and goal selection
- `PathDashboard`: learning tracks and current milestone
- `CapabilityMap`: job-role capability coverage
- `LessonPanel`: upgraded to support three explanation modes and prerequisite rescue
- `DemoLabPanel`: upgraded into guided lab task flow
- `ProjectJourneyPanel`: staged portfolio-oriented project path
- shared utility layer for progress, recommendations, and metadata formatting

## Data Flow

### Local State

The current local-storage-first model remains valid in this phase.

Stored state should include:

- selected path
- learner profile
- active lesson
- completed lessons
- completed labs
- unlocked projects
- selected explanation mode

### Recommendation Flow

1. User selects goal and level
2. System derives starting path and recommended first task
3. Completion events update progress state
4. Progress state updates next recommended lesson, lab, and capability unlocks

## Error Handling

The UI should explicitly handle:

- missing handbook content
- missing answer files
- missing lab content
- invalid saved local data
- future curriculum entries without mapped capability data

Fallback behavior should always preserve learner direction. The user should see what to do next, even if one piece of content fails to load.

## Testing Strategy

Testing for this redesign should focus on learning flow integrity as well as component correctness.

### Content and data checks

- Every lesson must have required metadata
- Every lab must map to a lesson or explicit project stage
- Every capability card must resolve to actual lessons or projects

### UI behavior checks

- onboarding profile changes recommended path
- lesson mode switching updates content correctly
- progress completion updates next-step cards
- prerequisite rescue links open the expected lessons

### Resilience checks

- missing markdown content shows safe fallback
- malformed local-storage data does not crash the app
- incomplete role coverage data renders a safe fallback state

## Phase 1 Implementation Scope

Phase 1 should produce a visible, high-value upgrade without requiring a full curriculum rewrite.

### Included in Phase 1

- New home experience centered on guided entry and current next step
- Learning path dashboard
- Expanded course data model
- Upgraded lesson detail interaction
- Initial capability map page
- Demo lab restructuring for guided execution

### Deferred

- Full rewrite of all handbook copy
- Full rewrite of every example
- Advanced analytics
- Account system
- Server-backed persistence

## Success Criteria

The redesign is successful if:

1. A beginner can enter the course and immediately understand where to start.
2. A user always has a visible next action.
3. Lesson pages explain concepts at beginner, engineering, and interview depth.
4. Core AI engineering topics remain current and practical.
5. The platform clearly shows how learning maps to mainstream AI job skills.
6. Existing course material is preserved but reorganized into a stronger learning experience.

## Risks

### Risk: Too much metadata at once

Mitigation:

- Phase the data expansion
- Start with high-value fields first

### Risk: Better structure but still weak content in some lessons

Mitigation:

- Prioritize upgrading the highest-traffic or highest-friction modules first

### Risk: JD alignment becomes stale over time

Mitigation:

- Keep role capability tags editable and decoupled from lesson copy
- Refresh keyword mappings periodically

## Implementation Recommendation

Use `react-course/` as the primary surface for the redesign. Keep the root static site as a lighter supplementary entry or legacy overview, rather than the main guided product.

This preserves existing work while investing in the UI surface most capable of supporting guided learning, richer metadata, and role-based capability mapping.
