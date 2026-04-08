# Student AI Learning Product Design

## Background

The existing `react-course/` project has already been upgraded from a static course shell into a guided AI learning site. It now includes onboarding, learning paths, role coverage, guided labs, and a documentation-oriented lesson layout.

However, the product is still too close to a course site or online handbook. The next step is to turn it into a formal student-facing product for developers learning AI engineering, not just a better lecture note reader.

## Product Positioning

This product becomes a:

`project-driven AI engineering learning platform for students with Python / Java development experience`

It is not positioned as:

- a language tutorial
- a lightweight lecture note site
- a pure job-prep cram platform

Its promise is:

> A student who already knows software development but lacks AI engineering experience can follow a project-driven path, understand the system design behind modern AI applications, complete detailed learning packs and labs, and turn that learning into portfolio output and job-ready articulation.

## Primary Users

### 1. Student Developer Transitioning Into AI

- Has Python or Java development experience
- Understands programming basics, APIs, and engineering workflows
- Does not yet understand AI engineering architecture deeply
- Needs a structured path into LLM applications, RAG, Agent systems, evaluation, and deployment

### 2. Early-Career Developer Seeking AI Job Alignment

- Wants practical project outcomes and role mapping
- Needs JD-oriented capability coverage and interview-ready explanation support
- Benefits from clear milestones and progression checkpoints

## User Constraints

The product should assume users:

- can read code
- can follow engineering logic
- are not AI experts yet
- need methods, architecture, and system understanding more than programming syntax

This means the product should be:

- language-agnostic in its teaching model
- architecture-first rather than syntax-first
- rich in practical content and detailed explanation
- explicit about how concepts connect to real AI project delivery

## Core Product Decision

The chosen product direction is:

`C as the product backbone, with A and B absorbed into it`

Where:

- **C** = project-driven AI engineering learning platform
- **A** = system-course structure and knowledge architecture
- **B** = sprint-like execution rhythm and action orientation

The result is a three-layer learning structure:

1. **Outer layer: project mainline**
   - Students see what project they are building, which stage they are in, and what today’s task is.

2. **Middle layer: systematic course backbone**
   - Each project stage expands into a structured learning pack with concepts, principles, architecture, cases, and linked knowledge.

3. **Inner layer: sprint execution loop**
   - Each stage contains concrete actions, labs, assignments, acceptance criteria, common blockers, and deliverables.

## Product Goals

1. Make the student experience project-first instead of week-first.
2. Preserve rich and detailed content depth so the product teaches, not just routes.
3. Teach AI engineering methods rather than a single language stack.
4. Keep the curriculum grounded in modern AI engineering practice.
5. Connect stage completion to project output, job capability coverage, and interview articulation.

## Non-Goals

1. Building a teacher/admin platform in this phase.
2. Building authentication, cloud persistence, or a full backend LMS in this phase.
3. Turning the site into a generic documentation encyclopedia.
4. Turning the product into a short-term task-only training camp with shallow content.

## Information Architecture

The student-facing product should be organized around the following primary areas.

### 1. Home

The home page must prioritize immediate action and orientation:

- what to do today
- current flagship project
- current stage
- estimated time
- expected learning outcome
- current progress snapshot
- next recommended action

This should feel like a guided product dashboard, not a content index.

### 2. Project Mainline

This becomes the primary navigation backbone.

Students enter through a flagship project journey split into 6-8 stages, such as:

- minimal model interaction
- prompt tooling
- structured output workflows
- RAG assistant
- tool / agent workflow
- evaluation, deployment, and engineering hardening

Each stage must show:

- objective
- deliverable
- acceptance criteria
- entry into the stage learning pack

### 3. Stage Learning Pack

This is the core page of the whole product.

Each project stage maps to one integrated learning pack that combines:

- required lessons
- optional lessons
- lab entry points
- assignment
- common problems
- acceptance checklist
- stage outcome
- JD coverage
- resume-ready output
- interview articulation

The stage learning pack is where systematic learning and action-oriented execution merge.

### 4. Lesson Detail

Lesson pages remain documentation-like, but they must become deeper than normal online notes.

Every lesson should include:

- why this matters
- plain-language explanation
- system principle
- engineering perspective
- common misconceptions
- real project case
- how this is applied in the current project
- exercise prompt
- completion criteria
- interview framing

The lesson should support readers who want conceptual understanding, system understanding, and job-expression understanding.

### 5. Lab

Labs should become formal guided practice units rather than simple demos.

Each lab should include:

- goal
- prerequisites
- exact steps
- expected output
- common failures
- troubleshooting
- stretch challenge
- completion evidence

### 6. Career Map

The product should explicitly connect progress to employability.

For every major stage, the user should be able to see:

- capability coverage
- JD keywords
- role alignment
- interview expression guidance
- project outcomes that can be written on a resume

### 7. Learning Hub

This is the student’s operational center.

It should manage:

- current progress
- completed stages
- current tasks
- saved knowledge points
- unresolved blockers
- assignment records
- stage outcomes
- next-step recommendations

### 8. Knowledge Graph / Doc Library

This remains important, but it should be a supporting layer, not the primary homepage entry.

It should support:

- concept lookup
- cross-topic revision
- architecture review
- topic-based exploration across RAG, Agent, Eval, Guardrails, deployment, and related topics

## Page Priority Model

The recommended primary top-level navigation is:

- Project Mainline
- Stage Learning Pack
- Lab
- Career Map
- Learning Hub

The Knowledge Graph / Doc Library should remain a secondary entry so students are not overwhelmed at the start.

## Content Depth Model

The product must behave like a real teaching product, not a title-only pathing tool.

### Every Stage Learning Pack Must Include

1. stage goal
2. prerequisites
3. required lessons
4. guided labs
5. stage assignment
6. acceptance criteria
7. stage outcome
8. career connection

### Every Lesson Must Include

1. why learn this
2. plain explanation
3. system principle
4. engineering perspective
5. common misconceptions
6. real case
7. project application
8. exercise or assignment hint
9. completion standard
10. interview explanation

This ensures the learner can:

- understand the concept
- apply it in a project
- express it in an interview or resume context

## Experience Principles

1. **Project first, but not task-only**
   - Students should see goals and momentum first, but detailed teaching content must remain visible and rich.

2. **Teach methods over syntax**
   - The product serves Python / Java developers transitioning into AI, so it should emphasize architecture, system design, and engineering process rather than language specifics.

3. **Keep action visible**
   - The next step should always be obvious.

4. **Keep understanding visible**
   - Students should always be able to answer what they are doing, why they are doing it, and how it fits the larger AI engineering system.

5. **Keep job relevance visible**
   - Capability coverage and output mapping should be present throughout the journey, not only at the very end.

## Core Functional Requirements

The formal product should include, at minimum:

1. daily task system
2. stage progress tracking
3. lesson completion and stage completion tracking
4. lab run history
5. knowledge-point collection / backlog
6. blocker tracking
7. stage review / reflection
8. capability coverage panel
9. assignment records
10. next-step recommendation

## Home Page Layout

The home page should show, above the fold:

- today’s task
- current flagship project
- current stage
- stage progress
- estimated time
- immediate learning gain
- next action

Below that, it should expose:

- project mainline entry
- current stage learning pack
- career coverage / resume outcome
- recent progress and blockers

## Project Mainline Layout

The project page should feel like a progression map.

It should present:

- all project stages
- current stage highlight
- stage deliverables
- acceptance criteria
- link to the stage learning pack

## Stage Learning Pack Layout

The stage learning pack is the most important product page and should surface the following above the fold:

- stage objective
- required lessons
- labs
- acceptance criteria
- stage outcome
- JD coverage

Below the fold, it should contain:

- full lesson reading
- assignment
- interview expression
- common blockers
- extension tasks

## Error Handling and Learning Failure States

The product should account for realistic learner failure cases:

- cannot understand a concept
- cannot complete a lab
- cannot see how a lesson connects to the project
- cannot translate learning into resume/interview language

So each major page should include recovery mechanisms:

- prerequisite rescue links
- common blockers
- “if stuck, review this first”
- acceptance checklist
- “how to explain this” guidance

## Verification and Quality Requirements

Implementation should be validated against:

1. IA and navigation coverage
2. correct visibility of project-first layout
3. detailed content sections rendering correctly
4. stage pack completeness
5. progress update behavior
6. GitHub Pages-safe routing and asset loading
7. responsive usability on desktop and mobile

UI tests should cover at least:

- home page product modules
- project navigation
- stage learning pack rendering
- lesson depth sections
- capability mapping visibility
- lab guidance and acceptance checklist presence

## Recommended Rollout Sequence

### Phase 1

- rebuild home page into formal product landing + learning dashboard
- add project mainline page
- upgrade stage learning pack into the primary teaching surface

### Phase 2

- deepen lesson detail pages
- expand lab system
- strengthen career map and stage outcomes

### Phase 3

- build learning hub
- add saved knowledge points, blocker tracking, and stage reflection
- improve doc library and knowledge graph integration

## Summary

The product should become a formal, student-facing AI engineering learning platform that:

- starts from project momentum
- preserves detailed teaching depth
- teaches architecture and engineering method
- supports step-by-step execution
- maps learning to job capability and communication outcomes

The final product is not a simple handbook and not a simple cram camp.

It is a structured AI learning product for developers moving into AI engineering.
