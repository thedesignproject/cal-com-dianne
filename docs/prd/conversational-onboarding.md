# PRD: Conversational Onboarding

## Metadata

| Field | Value |
|-------|-------|
| **Author** | Dianne Alter |
| **Status** | Draft |
| **Created** | 2026-02-06 |
| **Last Updated** | 2026-02-06 |
| **Version** | 0.1 |
| **Related Docs** | Meeting transcript: Cal.com Onboarding Feature Discovery (2026-02-03, Marcus Chen + Dianne Alter); Current onboarding analytics (pending from Marcus); Functional prototype (in progress, ETA 2026-02-10) |

---

## 1. Problem Statement

**Who** is affected and **what need** is unmet?

> New Individual Users — particularly founders and ops leaders at 10-200 person companies switching from Calendly or raw Google Calendar links — need to reach a shareable booking page faster because the current 6-step onboarding wizard creates too much friction before they experience Cal.com's value.

**Evidence:**
- 40% of new signups never create an event type (internal analytics, reported by Marcus Chen, Head of Product). This is the single largest drop-off point in the entire user lifecycle.
- The biggest drop-off occurs specifically between connecting their calendar and creating their first event type. Users who get past calendar OAuth often stall when faced with the remaining configuration steps (availability, event type setup, booking page customization, notifications, team invites).
- The current onboarding flow auto-creates 3 default event types silently at the very end of the wizard (`apps/web/modules/onboarding/hooks/useSubmitPersonalOnboarding.ts` creates "15min", "30min", and "secret" event types via `DEFAULT_EVENT_TYPES`). Users never interact with these during setup, so they don't feel ownership or understand what was created for them. They land on a dashboard with unfamiliar event types they didn't configure.
- The highest-value cohort — founders and ops leaders at companies with 10-200 employees — already knows what scheduling tools do. They're switching from Calendly or Google Calendar links. They don't need Cal.com to explain what a booking page is. They need to see one working, with their name on it, as fast as possible.
- Marcus: "They get it. They just don't want to spend 15 minutes configuring stuff before they can see it work."
- Competitive context: Calendly's onboarding gets users to a shareable link in ~3 steps. Cal.com's current flow requires plan selection → settings (name, bio, username, avatar) → calendar connection → auto-generated event types → dashboard with welcome modal. That's a lot before the user sees value.

**Key Insight:**
The activation moment is not "completing onboarding" — it's **creating a first event type and getting a booking**. The current flow optimizes for setup completeness (profile photo, bio, timezone, calendar, availability) rather than activation speed. By the time users reach the dashboard with auto-generated event types they didn't choose, the momentum from signup is gone. The 6-step wizard treats onboarding as a configuration task. It should be an activation experience. A conversational flow that guides users to intentionally create and share their first event type — in under 5 minutes — closes the gap between "I signed up" and "I have a booking page people can use."

---

## 2. Goals

| # | Goal | Metric | Target |
|---|------|--------|--------|
| G1 | Increase first-session event type creation rate | % of new signups who intentionally create (not auto-generated) an event type in their first session | 75% within 90 days of launch (baseline: ~60% counting auto-generated; true intentional creation is likely much lower) |
| G2 | Reduce time from signup to shareable booking page | Median time from account creation to first booking link copied or shared | <5 minutes (baseline: [TODO — Marcus to provide current median from analytics, estimated 12-15 minutes]) |
| G3 | Increase first-week booking rate | % of new users who receive at least 1 booking within 7 days of signup | 30% within 90 days of launch (baseline: [TODO — Marcus to share current analytics]) |
| G4 | Reduce onboarding abandonment rate | % of users who start onboarding but never complete it | <15% within 90 days of launch (baseline: [TODO — estimated ~25-30% based on the 40% who never create an event type]) |

---

## 3. Non-Goals

- **Not building:** A general-purpose chatbot or AI assistant. This is a scripted, branching conversational flow with predefined steps, options, and inputs. No LLM, no natural language processing, no unpredictable responses. This distinction matters for implementation scope, testability, and brand control.
- **Not building:** A profile setup flow. The current wizard collects name, bio, username, and avatar during onboarding via `PersonalSettingsView` (`apps/web/modules/onboarding/personal/settings/personal-settings-view.tsx`). The conversational flow defers profile completeness in favor of activation speed. Name is collected (needed for event type naming), but bio, avatar, and other profile fields are prompted post-activation via the existing dashboard.
- **Not solving for:** Team or organization onboarding in V1. The existing team onboarding flow (`apps/web/modules/onboarding/teams/`) and organization onboarding flow (`apps/web/modules/onboarding/organization/`) remain completely untouched. Team invite is offered only as a post-activation step after the user has experienced the value themselves.
- **Not changing:** The existing onboarding flow for team/org paths. The personal onboarding path is the only one being replaced. Users who select "Team" or "Organization" on the plan selection screen (`apps/web/modules/onboarding/getting-started/onboarding-view.tsx`) continue through the current wizard.
- **Not changing:** The Event Type data model, booking flow, or booking page rendering. We're creating standard event types through a new UX, not introducing new entity types or booking mechanics.
- **Not changing:** The calendar OAuth integration. The existing `useAppInstallation` hook (`apps/web/modules/onboarding/personal/_components/useAppInstallation.ts`) and OAuth redirect flow are reused as-is.
- **Deferred to future:** Smart availability suggestions based on calendar analysis. Marcus mentioned the idea of saying "Looks like you're usually free Tuesday and Thursday afternoons — want to start with that?" This requires a calendar data processing pipeline that doesn't exist today. We'll revisit after V1 proves the conversational pattern works.
- **Deferred to future:** Mobile-optimized OAuth flow improvements. The Google OAuth redirect on mobile is a known issue for Cal.com (Marcus flagged this). It's being tracked separately by engineering and is not gated by this feature.
- **Deferred to future:** Multi-event-type creation in the conversational flow. V1 guides the user to create exactly 1 event type. A "Want to create another?" prompt after the first one is a natural V2 addition.

---

## 4. Target Users

### Primary Persona
- **Who:** Individual User — founder or ops leader at a company with 10-200 employees
- **Context:** First-time Cal.com signup. They're switching from Calendly (most common) or raw Google Calendar links. They already understand what scheduling tools do — they know what a booking page is, what event types are, and why they want one. They're evaluating Cal.com and will form their opinion in the first 5 minutes.
- **Motivation:** Get a working booking page live as fast as possible. They want to send a scheduling link to someone today, not next week after they've "finished setting up."
- **Current workaround:** Completes the existing wizard (settings → calendar), lands on dashboard with 3 auto-generated event types they didn't configure ("15min", "30min", "secret" — created by `useSubmitPersonalOnboarding`), then either spends additional time customizing them, shares one of the generic links without understanding what they're sharing, or abandons Cal.com entirely.
- **Jobs to be done:** "I just want to send someone a link where they can book time with me. Right now. Not after I've configured 6 different things."

### Secondary Persona
- **Who:** Individual User — freelancer, consultant, or coach signing up for the first time
- **How they're impacted:** Benefits from the same streamlined flow. May be less familiar with scheduling tool configuration but the conversational format naturally accommodates this — each question is simple, one at a time, with smart defaults.
- **Context:** Often signing up because a client or colleague recommended Cal.com. May be on mobile. Wants a professional-looking booking page but doesn't want to spend time on design or configuration.

### Anti-Persona
- **Who is this NOT for:**
  - **Power users** who already know exactly how they want to configure Cal.com and want to set up multiple event types, custom availability schedules, workflows, and integrations from day one. These users get a "Skip to dashboard" escape hatch that's visible throughout the conversational flow.
  - **Team admins** creating accounts for their team. Their onboarding path (team details → branding → member invites at `apps/web/modules/onboarding/teams/`) is completely separate and unchanged.
  - **Organization admins** setting up multi-team environments. Their onboarding path (`apps/web/modules/onboarding/organization/`) is also separate and unchanged.

---

## 5. User Stories & Key Flows

### Story 1: Happy Path — First Event Type via Conversational Flow
**As a** new Individual User, **I want to** create my first event type through a guided conversation, **so that** I have a shareable booking page within minutes of signing up.

**Flow:**
1. User completes signup (email/password or social auth) and is identified as a personal/individual user
2. User lands on the calendar connection screen — clean, focused, single purpose:
   - Headline: "Connect your calendar to get started"
   - Primary CTA: "Connect Google Calendar" (or other detected calendar provider)
   - Secondary options for other calendar providers (Outlook, Apple, etc.)
   - "Skip for now" link below
3. User clicks "Connect Google Calendar" → standard OAuth flow (existing `useAppInstallation` hook)
4. After OAuth redirect completes, user enters the chat-style conversational interface
5. Chat greeting appears with a brief typing animation:
   - "Hey [First Name]! Let's get your first event set up. It'll take about 2 minutes."
6. Chat asks the first question with quick-select buttons:
   - "What kind of meeting do you need?"
   - Options: "Quick 15-min call" | "30-min meeting" | "60-min consultation" | "Something else" (opens custom input)
7. User taps a quick-select option (e.g., "Quick 15-min call")
8. Chat responds and asks the next question:
   - "Nice! What should we call it? How about..."
   - Pre-filled suggestion based on their name and selection: "Quick Chat with [First Name]"
   - User can edit the name inline or confirm
9. User confirms or edits the event type name
10. Chat shows a brief summary card:
    - Event name, duration, default availability (e.g., "Mon-Fri, 9am-5pm in [detected timezone]")
    - "Look good?" with "Create it" and "Edit details" buttons
    - "Edit details" expands optional fields: description, location preference (Cal Video, Google Meet, Zoom, phone), custom availability
11. User taps "Create it" (or edits details first, then confirms)
12. Brief creation animation (1-2 seconds), then the booking page preview slides in:
    - Live, interactive preview of their actual booking page
    - Shows their name, event type, available time slots
    - "This is your booking page. Anyone with this link can book time with you."
13. Chat prompts sharing:
    - "Want to share this with someone right now?"
    - Copy link button (copies full booking URL to clipboard with success feedback)
    - "Send via email" button (opens email compose with pre-filled subject and body)
    - "I'll do this later" to skip
14. User copies/shares the link or skips
15. Final chat message:
    - "You're all set! Here's your dashboard where you can manage everything."
    - "Go to dashboard" button
16. User clicks through to the full event types dashboard with their newly created event type visible at the top
17. `completedOnboarding` is set to `true`, `onboardingVariant` is set to `CONVERSATIONAL`

### Story 2: Skip to Dashboard (Power User)
**As a** power user who knows what they want, **I want to** skip the conversational flow and go straight to the dashboard, **so that** I can configure everything manually without being guided.

**Flow:**
1. "Skip to dashboard" link is visible at the top-right of the conversational interface throughout the entire flow
2. User clicks "Skip to dashboard" at any point during the chat flow
3. Confirmation prompt: "Skip the guided setup? We'll create some default event types for you." with "Skip" and "Go back" options
4. On confirmation, default event types are auto-created using existing behavior from `useSubmitPersonalOnboarding` (15min, 30min, secret)
5. User lands on the event types dashboard with the existing welcome modal (`WelcomeToCalcomModal` from `apps/web/modules/shell/components/WelcomeToCalcomModal.tsx`)
6. `completedOnboarding` is set to `true`, `onboardingVariant` is set to `CLASSIC`
7. Any partial state from the chat flow is discarded (not saved as draft)

### Story 3: Calendar Connection Skipped
**As a** new user who doesn't want to connect their calendar right now, **when** I skip calendar connection, **I expect** the chat flow to still work with sensible defaults.

**Flow:**
1. User clicks "Skip for now" on the calendar connection screen
2. A brief note appears: "No worries — you can connect it anytime from Settings."
3. Chat flow proceeds identically to Story 1, but:
   - Availability defaults to Mon-Fri, 9am-5pm in the user's detected timezone (based on browser locale)
   - No calendar-based busy time blocking until calendar is connected
4. At the end of the flow (after booking page preview), an additional gentle nudge:
   - "Pro tip: Connect your calendar to avoid double-bookings." with a "Connect now" link
5. If user clicks "Connect now," they go through calendar OAuth, then return to their dashboard (not back into the chat flow)
6. Event type is created with the default availability schedule, which the user can modify later from the dashboard

### Story 4: Mobile User
**As a** new user signing up on my phone, **I want to** complete the same conversational onboarding, **so that** I have a booking page regardless of what device I'm on.

**Flow:**
1. Same flow as Story 1 but optimized for mobile viewport
2. Chat interface uses full-width layout — natural fit for mobile messaging patterns
3. Quick-select buttons are full-width tap targets (min 44px height for accessibility)
4. Calendar OAuth may redirect to native Google/Outlook app for authentication (known mobile OAuth UX issue — existing behavior, not new)
5. Booking page preview is responsive — shows a mobile-optimized view
6. Copy link button uses the native share sheet on mobile (via Web Share API) instead of clipboard-only
7. All animations are reduced-motion-aware (respects `prefers-reduced-motion` media query)

### Story 5: User Goes Back / Edits During Flow
**As a** new user in the conversational flow, **when** I realize I want to change a previous answer, **I expect** to be able to go back and edit it.

**Flow:**
1. Previous chat messages remain visible as the conversation progresses (scroll up to see history)
2. User taps on a previous answer they want to change (e.g., the event type name)
3. The conversation "rewinds" to that step — subsequent messages fade out or collapse
4. User provides a new answer
5. The flow continues from that point with the updated information
6. The summary card (step 10 in Story 1) always shows the current state of all selections before final creation

### Story 6: Error During Event Type Creation
**As a** new user, **when** event type creation fails, **I expect** a clear error message and the ability to retry.

**Flow:**
1. User taps "Create it" on the summary card
2. Creation fails (network timeout, server error, or validation error like duplicate slug)
3. Chat shows an error message styled as a system message:
   - Network error: "Hmm, something went wrong. Let's try that again." with a "Retry" button
   - Duplicate slug: "That name is already taken. Let's pick a different one." with the name field re-opened for editing
   - Generic server error: "Something unexpected happened. Try again, or skip to dashboard and we'll sort it out." with "Retry" and "Skip to dashboard" buttons
4. User retries or skips
5. All previous state is preserved — user doesn't have to re-enter anything

### Flows NOT Covered
- Team onboarding flow — unchanged in V1, uses existing multi-step wizard at `apps/web/modules/onboarding/teams/`
- Organization onboarding flow — unchanged in V1, uses existing multi-step wizard at `apps/web/modules/onboarding/organization/`
- Re-onboarding or "redo onboarding" for existing users — not in scope. Existing users with `completedOnboarding: true` are never shown the conversational flow
- Smart availability suggestions derived from calendar event analysis — deferred to V2
- Multi-event-type creation within the conversational flow — V1 creates exactly 1 event type
- Onboarding for users who were invited to a team/org — these users have a separate invite-accept flow that bypasses personal onboarding

---

## 6. Solution Overview

**Approach:** Replace the current personal onboarding path (plan selection → settings → calendar → auto-create event types → dashboard) with a two-phase activation flow: (1) calendar connection (single screen, single action), then (2) a chat-style conversational interface that guides intentional event type creation and ends with a live booking page preview and share prompt. The existing multi-step wizard is replaced only for the personal path; team and organization onboarding flows are completely untouched. The change is behind a feature flag for A/B testing and safe rollout.

**Key Design Decisions:**

1. **Chat-style UI, not actual chat.** This is a scripted branching flow rendered as a conversation — not an AI chatbot, not an LLM integration. Each step has predefined options, inputs, and transitions. The "conversation" is a UX metaphor, not a technology choice. This matters because: (a) the flow is fully predictable and testable, (b) brand voice is controlled through authored copy, not generated text, (c) implementation complexity is frontend-only — no AI infrastructure needed.

2. **Calendar first, chat second.** Calendar OAuth happens on a dedicated screen before the chat flow begins. This is deliberate: it's the highest-friction step (OAuth redirect, permissions prompt), so get it out of the way upfront when motivation is highest. Once calendar is connected, we have the user's availability data for smart defaults in the chat flow.

3. **One intentional event type, not three auto-generated ones.** The current flow silently creates 3 event types ("15min", "30min", "secret") at the end of the wizard via `useSubmitPersonalOnboarding`. The new flow guides the user to intentionally create 1 event type they chose, named, and configured. The hypothesis is that one event type the user owns beats three they didn't choose.

4. **Booking page preview as the climax, not the dashboard.** The current flow ends on the event types dashboard with a `WelcomeToCalcomModal`. The new flow ends on a live preview of the user's actual booking page — their name, their event type, real available time slots. This is the "magic moment": the user sees their scheduling page working. The share prompt immediately follows, creating the activation loop.

5. **Escape hatch always visible.** A "Skip to dashboard" link is persistent throughout the conversational flow. Clicking it falls back to the existing behavior: auto-create 3 default event types, redirect to dashboard with welcome modal, set `onboardingVariant` to `CLASSIC`. This ensures power users are never trapped, and gives us clean A/B data.

6. **Cal.com brand voice in every message.** Marcus emphasized wanting the experience to feel "distinctly Cal.com — efficient but warm, not Calendly corporate." Each message is a translation key in `common.json`, so copy can be iterated independently of code. The tone should be: conversational, slightly playful, confident, concise.

7. **Minimal profile collection during onboarding.** The current wizard collects name, bio, username, avatar, and timezone in `PersonalSettingsView`. The conversational flow collects only what's needed for event type creation: name (for the event type title suggestion) and timezone (auto-detected from browser). Bio, avatar, and username customization are deferred to the dashboard.

8. **State machine for flow management.** The chat flow is implemented as a finite state machine (not ad-hoc conditional rendering). Each step is a state with defined transitions, inputs, and outputs. State is managed in the existing Zustand onboarding store (`apps/web/modules/onboarding/store/onboarding-store.ts`) with IndexedDB persistence (`onboarding-storage.ts`), so the flow survives page refreshes.

**Wireframes/Mockups:** Functional prototype in progress (Dianne, ETA 2026-02-10). Will be a clickable prototype, not static screens.

---

## 7. Technical Scope (Cal.com-Specific)

### Affected Architecture Layers

| Layer | Changes | Details |
|-------|---------|---------|
| **Prisma Schema** | Minor additions — no new models | Add `OnboardingVariant` enum (`CLASSIC`, `CONVERSATIONAL`) and optional `onboardingVariant` field on `User` model (currently at line 404 in `packages/prisma/schema.prisma`, adjacent to `completedOnboarding`). Nullable — existing users retain `null`. No backfill needed. |
| **Repository** | No new repositories | Reuses existing user profile repositories for profile updates and existing event type repositories for event type creation. No new DTOs needed — the conversational flow creates standard event types with the same shape as the current auto-created ones. |
| **Service** | No new services | Event type creation uses the existing `eventTypesHeavy.create` mutation (same code path as current auto-creation in `useSubmitPersonalOnboarding`). Profile updates use existing `viewer.me.updateProfile`. The only new logic is the atomic "create event type + complete onboarding" operation, which lives in the new tRPC procedure. |
| **tRPC Router** | One new procedure in a new onboarding router | `viewer.onboarding.submitConversational` — accepts the chat flow outputs (event type name, duration, slug, location preference) and in a single transaction: (a) creates the event type via existing creation logic, (b) sets `completedOnboarding: true`, (c) sets `onboardingVariant: CONVERSATIONAL`. Located alongside existing viewer routers at `packages/trpc/server/routers/viewer/`. |
| **Web Module** | New directory: `apps/web/modules/onboarding/personal/conversational/` | Contains: `ConversationalOnboardingView.tsx` (main view), `ChatInterface.tsx` (chat UI container), `ChatMessage.tsx` (message bubble component), `QuickSelectButtons.tsx` (tap-to-select options), `ChatTextInput.tsx` (inline text input), `BookingPagePreview.tsx` (live preview), `SharePrompt.tsx` (copy link and email share), `useConversationalFlow.ts` (state machine hook), `conversational-flow-machine.ts` (pure state machine definition), `TypingIndicator.tsx` (animated dots). Modifies: the personal onboarding entry point to check feature flag and route to conversational vs. classic flow. |
| **API v2** | No changes | Onboarding is a web-only flow. No API v2 endpoints needed. |
| **App Store** | No changes | Calendar OAuth integration already exists via `useAppInstallation` hook in `apps/web/modules/onboarding/personal/_components/useAppInstallation.ts`. Reused as-is. |

### Database Changes
- [ ] New Prisma model(s): None
- [ ] New fields on existing models: `User.onboardingVariant` — optional field, type `OnboardingVariant?` (enum)
- [ ] New enum values: `enum OnboardingVariant { CLASSIC CONVERSATIONAL }`
- [ ] Migration strategy: Forward-only. Add nullable enum field to User table. No backfill needed — existing users retain `null`, which is semantically "onboarded before this feature existed." New users get `CLASSIC` or `CONVERSATIONAL` based on which flow they complete.

### API Surface
- [ ] New tRPC procedures:
  - `viewer.onboarding.submitConversational` — Input: `{ eventType: { title: string, slug: string, length: number, locations: LocationInput[], description?: string }, timezone: string }`. Output: `{ eventTypeId: number, bookingUrl: string }`. Creates event type, marks onboarding complete, returns the booking URL for the preview/share step.
- [ ] Modified tRPC procedures: None. Existing `eventTypesHeavy.create` (in `packages/trpc/server/routers/viewer/eventTypes/_router.ts`) and `viewer.me.updateProfile` (in `packages/trpc/server/routers/viewer/me/updateProfile.handler.ts`) are called internally from the new procedure, not modified.
- [ ] API v2 changes: None
- [ ] Webhook events: None — onboarding completion doesn't fire webhooks today and we're not adding that

### Feature Flag Strategy
- Flag name: `conversational-onboarding`
- Default: `off`
- Implementation: Check flag in the personal onboarding entry point. If on, render `ConversationalOnboardingView`. If off, render existing flow (plan selection → settings → calendar).
- Rollout plan:
  1. `off` for everyone (development phase)
  2. `on` for internal Cal.com accounts only (dogfooding, 1-2 weeks)
  3. `on` for 10% of new signups (A/B test, 2 weeks)
  4. `on` for 50% of new signups (validate at scale, 2 weeks)
  5. `on` for 100% (GA — when conversational activation rate exceeds classic by >10 percentage points with statistical significance)
- A/B test details: New signups are randomly assigned to conversational or classic cohort. Assignment is sticky (stored on user record via `onboardingVariant`). Compare: first-session event type creation rate, time to booking page, first-week booking rate, skip-to-dashboard rate.

### Integration Impact
- [ ] Calendar sync affected: No — reuses existing OAuth flow from `useAppInstallation`. The calendar connection screen in the conversational flow is a new UI but calls the same underlying integration logic.
- [ ] Video conferencing affected: No — event types created through the conversational flow can have Cal Video, Google Meet, Zoom, etc. as locations, using the same location input schema as existing event type creation.
- [ ] Payment integrations affected: No — payment configuration is not part of the conversational flow.
- [ ] Webhook payload changes: No

### i18n
- [ ] New translation keys needed: Approximately 25-35 new keys covering:
  - Chat greeting and closing messages
  - Each question prompt (meeting type, name, duration, availability confirmation)
  - Quick-select button labels ("Quick 15-min call", "30-min meeting", etc.)
  - Pre-filled suggestions ("Quick Chat with {name}")
  - Summary card labels and confirmation buttons
  - Booking page preview copy ("This is your booking page...")
  - Share prompt copy ("Want to share this with someone?")
  - Skip link text and confirmation dialog
  - Error messages (network, validation, generic)
  - Calendar skip nudge
  - Typing indicator aria-label
- [ ] All UI strings in `common.json`: Confirmed — all chat copy will be translation keys in `apps/web/public/static/locales/en/common.json`, never hardcoded strings.

### Self-Hosted Considerations
- [ ] Works without cloud-only services: Yes. The conversational flow is entirely client-side React components making standard tRPC calls. No cloud-only dependencies. Feature flag can be managed via environment variable or database config for self-hosted deployments.
- [ ] Environment variables needed: None required. Feature flag can optionally be controlled via an env var (`CONVERSATIONAL_ONBOARDING_ENABLED=true/false`) for self-hosted admins who want to opt in/out.
- [ ] Migration impact for self-hosted users: Minimal. Standard Prisma migration adds a nullable enum field to the User table. No data migration, no backfill, no downtime required. Self-hosted admins running `yarn prisma migrate` will pick it up automatically.

---

## 8. Hypotheses & Assumptions

| # | Hypothesis | Validation Method | Status |
|---|-----------|-------------------|--------|
| H1 | We believe a conversational onboarding flow will increase intentional event type creation because it makes setup feel lightweight and guided rather than overwhelming, and puts event type creation at the center of the experience instead of treating it as one of many configuration steps | We'll know we're right if first-session intentional event type creation rate increases from estimated ~40% to >75% within 90 days of GA | Unvalidated |
| H2 | We believe showing the live booking page at the end of onboarding (instead of the dashboard) will increase link sharing because users will feel immediate ownership of their scheduling page and be prompted to take action on it | We'll know we're right if >20% of users who complete the conversational flow copy or share their booking link within the first session (baseline: [TODO — likely <5% currently]) | Unvalidated |
| H3 | We believe founders/ops leaders (our highest-value cohort) will prefer the conversational flow over the wizard because they already understand scheduling tools and want speed to value, not education or comprehensive setup | We'll know we're right if the conversational flow completion rate for users with company email domains is >85% (vs. skip-to-dashboard rate <15%) | Unvalidated |
| H4 | We believe creating 1 intentional event type is more valuable for activation than auto-creating 3 default event types, because ownership and understanding of what was created matters more than quantity | We'll know we're right if the first-week booking rate for conversational users (1 intentional event type) exceeds that of classic users (3 auto-generated event types) | Unvalidated |
| H5 | We believe the chat UI metaphor will feel natural and not gimmicky because users are already habituated to messaging interfaces and the flow is short enough (5-6 interactions) to not overstay its welcome | We'll know we're right if <10% of users who start the conversational flow use the "Skip to dashboard" escape hatch, and qualitative feedback from dogfooding doesn't flag the chat format as confusing or patronizing | Unvalidated |

**Key assumptions that could invalidate this plan:**

- **Users actually want guidance, not just speed.** If the target cohort really just wants fewer steps (not a different paradigm), the chat format may add friction rather than reduce it. They might prefer a single "Create event type" form with smart defaults over a multi-step conversation. **Mitigation:** A/B test the conversational flow against the existing wizard. If the skip-to-dashboard rate is high (>25%), consider a streamlined 2-step wizard variant as well.

- **One event type is enough for activation.** If users need multiple event types to feel the product is useful, guiding them to create just one may leave them feeling the product is incomplete. **Mitigation:** After first event type creation, offer an optional "Want to create another?" prompt before showing the booking page. Track how many users take this option.

- **The booking page preview drives sharing.** If users see their booking page but don't share it (because they don't have anyone to share it with right now, or because they want to customize it first), the activation loop doesn't close. **Mitigation:** Track preview-to-share conversion rate. If it's low, consider adding a "Send yourself a test booking" option as an alternative activation path.

- **Calendar connection rate won't drop.** By moving calendar connection to a standalone screen before the chat (rather than embedded in a multi-step wizard), we might see lower calendar connection rates if the isolated screen feels like too big of an ask. **Mitigation:** Monitor calendar connection rate as a guardrail metric. The "Skip for now" option and gentle post-flow nudge should mitigate this.

---

## 9. Success Metrics

### Primary KPI
- **Metric:** First-session intentional event type creation rate — % of new signups who explicitly create an event type (not auto-generated) during their first session
- **Baseline:** [TODO — Marcus to provide. Estimated ~40% — the 60% "completion" rate includes auto-generated event types; true intentional creation where the user configures the event type is likely much lower]
- **Target:** 75%
- **Timeline:** 90 days after GA rollout to 100% of new signups

### Secondary KPIs
- **Metric:** First-session booking link share/copy rate — % of users who complete onboarding and copy or share their booking link within the first session
- **Baseline:** [TODO — not currently tracked. Marcus to confirm if this is a new metric]
- **Target:** 20% of users who complete onboarding
- **Timeline:** 90 days after GA rollout

- **Metric:** Median time from signup to shareable booking page
- **Baseline:** [TODO — Marcus to provide, estimated 12-15 minutes for users who complete the full setup]
- **Target:** <5 minutes
- **Timeline:** Measured from launch

- **Metric:** First-week booking rate — % of new users who receive at least 1 booking within 7 days of signup
- **Baseline:** [TODO — Marcus to share current analytics]
- **Target:** 30%
- **Timeline:** 90 days after GA rollout

### Guardrail Metrics (must not regress)
- **Overall onboarding completion rate** (conversational completions + skip-to-dashboard, combined): must stay above 80%
- **Calendar connection rate during onboarding:** must stay above current baseline ([TODO — Marcus to provide])
- **Time to first booking** (for users who do receive bookings): must not increase
- **Event type creation errors:** must stay below 1%

### Release Criteria
- [ ] Zero P0 bugs in staging for 48 hours
- [ ] Chat flow completion rate >80% in internal dogfooding (2-week period, minimum n=50 internal users)
- [ ] Median time from signup to booking page <5 minutes in dogfooding measurements
- [ ] Mobile flow completion rate within 10% of desktop completion rate
- [ ] All chat copy reviewed and approved by brand/content team
- [ ] Feature flag can cleanly toggle between conversational and classic flows with no state leakage
- [ ] Accessibility audit passes: keyboard navigation through all chat steps, screen reader compatibility, reduced-motion support
- [ ] No regression in existing team/org onboarding flows (verified via existing E2E tests)

---

## 10. Risk Assessment (SVPG Framework)

| Risk Type | Level | Description | Mitigation |
|-----------|-------|-------------|------------|
| **Value** | Medium | Users may prefer speed (fewer steps in a traditional form) over a different paradigm (chat). The conversational format could feel gimmicky or slower than a simple form for users who already know what they want. Founders and ops leaders are busy — they may not appreciate a "chat" that takes 5 interactions when a 2-field form would do. | A/B test against the existing wizard. Feature flag enables instant rollback. Escape hatch ("Skip to dashboard") visible throughout. Track skip-to-dashboard rate as a signal of format rejection. |
| **Usability** | Low | Chat interfaces are a well-understood pattern. The flow is short (5-6 interactions, under 2 minutes). Target users are tech-savvy. Main usability risk is "edit previous answer" interaction — going back in a chat flow is less intuitive than editing a form field. | Internal dogfooding for 2 weeks with focus on the edit/rewind interaction. User testing with 5-10 external users from target persona. Clear visual affordance for editing previous answers. |
| **Feasibility** | Low | No new backend models, no complex business logic, no AI/ML infrastructure. Reuses existing event type creation (`eventTypesHeavy.create`) and calendar OAuth (`useAppInstallation`). Primarily a frontend change (new React components, state machine, animations). Minor risk around state machine complexity and ensuring the flow survives page refreshes via IndexedDB persistence. | Technical spike on (a) chat UI component with typing animation, (b) state machine with Zustand persistence to validate rewind/edit behavior. Both can be done in 1-2 days. |
| **Viability** | Low | No pricing, legal, or compliance implications. No new third-party dependencies. No changes to data model that affect billing or permissions. Improves a core flow without changing the business model. Open source impact is minimal (additive change behind a feature flag). | None needed. |

---

## 11. Dependencies & Risks

### Cross-Team Dependencies
- [ ] **Marcus Chen (Product)** — Must share current onboarding analytics and drop-off data before launch. Specifically needed: current onboarding completion rate, calendar connection rate, event type creation rate (intentional vs. auto-generated), first-week booking rate. These form the baselines for success metrics. **Timing:** Before dogfooding begins.
- [ ] **Brand/Content team** — Must review and approve all conversational copy (25-35 translation keys) before dogfooding. The chat format's success depends heavily on tone and voice. **Timing:** During i18n PR, before internal rollout.
- [ ] **Engineering (mobile)** — Flag and prioritize the known mobile OAuth redirect issues with Google Calendar. While this is a separate track, it affects mobile completion rates for the conversational flow. **Timing:** Parallel track, not blocking.
- [ ] **Analytics/Data team** — Set up event tracking for conversational flow steps (step reached, time per step, skip rate, share rate, completion rate). Needed for A/B test analysis. **Timing:** Before 10% rollout begins.

### Third-Party Dependencies
- [ ] **Google/Microsoft OAuth** — Existing dependency, no new risk. Calendar OAuth is reused from the current flow.
- [ ] **Web Share API (mobile)** — Used for the native share sheet on mobile. Well-supported on iOS Safari and Chrome for Android. Fallback to clipboard copy if unavailable.

### Open Source Community Impact
- [ ] Breaking change for contributors: No. The conversational onboarding path is additive and behind a feature flag. Existing onboarding code is not deleted — the classic flow remains fully functional.
- [ ] Documentation updates needed: Yes, but only after GA. Update onboarding docs to describe both flows and the feature flag.

### Self-Hosted Deployment
- [ ] Downtime required: No. Standard Prisma migration adds a nullable field.
- [ ] Manual migration steps: No. `yarn prisma migrate` handles it automatically.
- [ ] Feature flag for self-hosted: Self-hosted admins can enable/disable via env var or database config.

---

## 12. Implementation Approach

### PR Breakdown Strategy

Each PR is <500 lines and <10 files per Cal.com contribution guidelines:

| # | PR Scope | Estimated Size | Dependencies | Labels |
|---|----------|---------------|--------------|--------|
| 1 | Schema: Add `OnboardingVariant` enum + `User.onboardingVariant` nullable field + Prisma migration | ~60 lines | None | `database` |
| 2 | Feature flag: Add `conversational-onboarding` flag + routing logic in personal onboarding entry point to switch between conversational and classic flows | ~120 lines | None | `backend`, `frontend` |
| 3 | UI: Chat message components — `ChatMessage` (message bubble with system/user variants), `QuickSelectButtons` (tap-to-select options), `ChatTextInput` (inline text input), `TypingIndicator` (animated dots) | ~350 lines | None | `frontend` |
| 4 | UI: Chat flow state machine (`conversational-flow-machine.ts`) + `ConversationalOnboardingView` + `ChatInterface` container + `useConversationalFlow` hook + unit tests for state machine | ~450 lines | PR 3 | `frontend` |
| 5 | tRPC: New `viewer.onboarding` router with `submitConversational` procedure (create event type + complete onboarding atomically) + Zod input/output schemas + integration test | ~200 lines | PR 1 | `api`, `backend` |
| 6 | UI: `BookingPagePreview` component (live preview of user's booking page) + `SharePrompt` component (copy link, email share, Web Share API on mobile) | ~300 lines | None | `frontend` |
| 7 | Integration: Wire `ConversationalOnboardingView` to tRPC procedure, calendar OAuth hook, booking page preview, and share prompt. Connect feature flag routing. Full flow works end-to-end. | ~350 lines | PR 2, 4, 5, 6 | `frontend`, `api` |
| 8 | i18n: All translation keys for chat copy in `common.json` (~25-35 keys). Brand/content team review. | ~150 lines | PR 4 | `frontend` |
| 9 | Testing: E2E tests for conversational onboarding — happy path, skip-to-dashboard, calendar skip, mobile viewport, edit/rewind, error recovery | ~300 lines | PR 7 | `testing` |

**Total estimated size:** ~2,280 lines across 9 PRs. Average PR size: ~253 lines.

### Testing Plan

- **Unit tests (in PR 4):**
  - Chat flow state machine: all state transitions, guards, and edge cases
  - Step progression: correct order of questions, correct pre-fill values
  - Rewind/edit: going back to previous step correctly resets subsequent state
  - Input validation: event type name length, slug format, duration bounds
  - Message component rendering: system vs. user messages, quick-select vs. text input

- **Integration tests (in PR 5):**
  - `submitConversational` procedure: creates event type with correct fields
  - `submitConversational` procedure: sets `completedOnboarding: true` and `onboardingVariant: CONVERSATIONAL`
  - `submitConversational` procedure: returns correct booking URL
  - `submitConversational` procedure: handles duplicate slug error gracefully
  - `submitConversational` procedure: rolls back if event type creation succeeds but onboarding update fails (transaction integrity)
  - `submitConversational` procedure: rejects if user already has `completedOnboarding: true`

- **E2E tests (in PR 9):**
  - Happy path: signup → calendar connect → chat flow → event type created → booking page preview → copy link → dashboard
  - Skip-to-dashboard: start chat flow → click skip → default event types created → dashboard with welcome modal
  - Calendar skip: skip calendar → chat flow proceeds → event type created with default availability → calendar nudge shown
  - Mobile viewport: same happy path at mobile resolution, verify tap targets and responsive layout
  - Edit/rewind: change event type name mid-flow → verify summary card reflects change → creation succeeds with new name
  - Error recovery: simulate creation failure → retry → success
  - Feature flag off: verify classic onboarding flow still works when flag is disabled

### Rollout Plan

1. **Development:** Feature flag `off` for everyone. Build behind flag, merge PRs incrementally.
2. **Internal dogfooding (1-2 weeks):** Flag `on` for all Cal.com employee accounts. Collect qualitative feedback on chat UX, copy tone, mobile experience, and edge cases. Fix issues found. Minimum n=50 internal completions before advancing.
3. **10% A/B test (2 weeks):** Flag `on` for 10% of new signups (random assignment, sticky per user). Compare: first-session event type creation rate, skip-to-dashboard rate, time to booking page, first-week booking rate. Advancement criteria: conversational activation rate > classic activation rate with p<0.05 significance.
4. **50% rollout (2 weeks):** Flag `on` for 50%. Validate results hold at scale. Monitor guardrail metrics (overall completion rate, calendar connection rate). Advancement criteria: guardrail metrics stable, primary KPI still winning.
5. **GA (100%):** Flag `on` for all new signups. Classic flow code remains but is no longer the default. Consider removing classic path after 90 days of stable GA if no self-hosted users need it.

### Rollback Criteria
- Conversational flow overall completion rate (chat completions + skip-to-dashboard) drops below 70%
- First-session event type creation rate in conversational cohort is statistically lower than classic cohort
- Calendar connection rate drops more than 10 percentage points below baseline
- P0 bug discovered in production affecting onboarding flow
- **Rollback procedure:** Set `conversational-onboarding` feature flag to `off`. All new users immediately get the classic flow. No data migration needed — users who completed conversational onboarding keep their event types and `onboardingVariant: CONVERSATIONAL` record. No user-facing impact.

---

## 13. Stakeholder Sign-Off

| Role | Name | Status |
|------|------|--------|
| PM | Marcus Chen | [ ] Approved |
| Eng Lead | [TODO] | [ ] Approved |
| Design Lead | Dianne Alter | [ ] Approved |
| Brand/Content | [TODO] | [ ] Approved (copy review) |

---

## Appendix

### Change Log
| Date | Version | Changes |
|------|---------|---------|
| 2026-02-06 | 0.1 | Initial draft generated from feature discovery meeting transcript (2026-02-03) |

### FAQ

- **Q:** Is this an AI chatbot?
- **A:** No. It's a scripted, branching conversational UI with predefined steps, options, and inputs. No LLM, no natural language processing. Every message the user sees is an authored translation key. This matters for predictability (deterministic and testable), brand control (copy is reviewed and approved), and implementation scope (frontend-only, no AI infrastructure).

- **Q:** What happens to the 3 default event types that are currently auto-created?
- **A:** In the conversational flow, only the 1 event type the user configures is created. The skip-to-dashboard path retains the existing 3 auto-created event types ("15min", "30min", "secret") for backwards compatibility. When the classic flow is eventually retired (post-GA), we'll revisit whether to auto-create additional event types alongside the user's intentional one.

- **Q:** Why not build smart availability suggestions (calendar analysis) in V1?
- **A:** Marcus discussed the idea of suggesting availability based on calendar patterns. This requires analyzing the user's connected calendar events to infer patterns — a data processing pipeline that doesn't exist today. The conversational flow works with standard default availability (Mon-Fri, 9am-5pm) in V1. Calendar-based suggestions are a natural V2 enhancement.

- **Q:** Will existing users see this?
- **A:** No. The conversational flow only appears for new signups who haven't completed onboarding (`completedOnboarding: false`). Existing users with `completedOnboarding: true` are never shown any onboarding flow.

- **Q:** Why a chat UI instead of just a simpler wizard with fewer steps?
- **A:** Two reasons. First, the chat metaphor naturally paces information — one question at a time, with immediate feedback — which reduces cognitive load compared to even a simple form. Second, the chat format gives Cal.com significant room for brand voice and personality, which Marcus explicitly requested ("efficient but warm, not Calendly corporate"). We're A/B testing against the classic flow to validate.

- **Q:** What if users think they're talking to an AI and try to ask questions?
- **A:** The chat UI uses quick-select buttons and structured inputs for all interactions — there's no freeform text input that would suggest conversational AI. The one text input (event type name) is clearly a labeled form field rendered inline in the chat.

- **Q:** How does this affect self-hosted Cal.com deployments?
- **A:** The conversational flow is entirely client-side React components with standard tRPC calls. No cloud-only services, no external API dependencies. Self-hosted admins get the feature automatically via the Prisma migration. They can enable/disable via the feature flag system or an optional env var.

- **Q:** What about users who start the chat flow, close their browser, and come back later?
- **A:** The flow state is persisted in the Zustand onboarding store with IndexedDB storage (`apps/web/modules/onboarding/store/onboarding-storage.ts`). If a user closes their browser mid-flow and returns, they'll pick up where they left off. If they clear their browser data, they'll start from the beginning (but won't need to re-authenticate or re-connect their calendar).

### Research & References
- Meeting transcript: Cal.com Onboarding Feature Discovery (2026-02-03, Marcus Chen + Dianne Alter)
- Internal analytics: 40% of new signups never create an event type (source: Marcus Chen, Head of Product)
- Current onboarding code: `apps/web/modules/onboarding/personal/`
- Current auto-event-type creation: `apps/web/modules/onboarding/hooks/useSubmitPersonalOnboarding.ts`
- Onboarding state management: `apps/web/modules/onboarding/store/onboarding-store.ts`
- Welcome modal: `apps/web/modules/shell/components/WelcomeToCalcomModal.tsx`
- Calendar integration hook: `apps/web/modules/onboarding/personal/_components/useAppInstallation.ts`
- Event type creation router: `packages/trpc/server/routers/viewer/eventTypes/_router.ts`
- User model (completedOnboarding field): `packages/prisma/schema.prisma` line 404
