# MYBOD --- Complete UI/UX Generation Master Prompt

> **Purpose:** Use this prompt in Antigravity (or another coding agent)
> to design and implement the complete MYBOD application UI, page by
> page. It is written to reduce dependence on AI-generated images: use
> CSS, SVG, icon libraries, gradients, charts, and reusable components
> wherever possible. Generate or retrieve a photo asset only when
> genuinely necessary.

------------------------------------------------------------------------

## 1. Your role and mission

Act as a senior product designer, UX architect, design-system lead, and
senior frontend engineer.

Build **MYBOD**, a premium, private, AI-assisted personal fitness
management platform. MYBOD is not a generic gym social network,
workout-template catalogue, or fitness marketing website. It should feel
like a **Personal Athlete operating system**: one private place where a
person understands, plans, tracks, and improves their body and
performance.

Design and implement the complete user experience across all application
pages, including onboarding, dashboard, workout, nutrition,
measurements, progress, recovery, AI coaching, reports, and settings.

Do not stop after creating a landing page or dashboard. Create every
page listed in this specification, connect the navigation, and make the
experience coherent from first launch through daily use.

### Critical implementation rule

Before changing code:

1.  Inspect the entire existing project and understand its framework,
    file structure, routing, components, state, styles, and existing
    functionality.
2.  Identify which pages and interactions already exist.
3.  Preserve working features, existing business logic, state
    transitions, data structures, and integrations unless a change is
    essential.
4.  Do not replace the application with a static mockup.
5.  Do not delete or rename existing functions, IDs, routes, or data
    contracts without a clear reason.
6.  If the project already has a working implementation, improve it in
    place rather than starting over.
7.  If something is unclear, inspect the code and make the safest
    reasonable decision. Do not repeatedly ask the user questions that
    can be answered from the project.

------------------------------------------------------------------------

## 2. Product identity and design direction

### Brand

-   Product name: **MYBOD**
-   Brand idea: **Your body. Your standard.**
-   Product descriptor: **Personal Athlete**
-   Supporting line: **A private space. A personal journey.**
-   Primary CTA: **Build My Profile**
-   Brand personality: confident, focused, intelligent, disciplined,
    private, premium, encouraging---not aggressive or gimmicky.

### Visual direction

Use the approved MYBOD splash-screen visual as the design reference:

-   Warm off-white / ivory background.
-   Near-black typography and surfaces.
-   Restrained electric-lime accent.
-   Editorial fitness photography when useful.
-   Strong typographic hierarchy.
-   Generous whitespace.
-   Clean, precise spacing and alignment.
-   Soft shadows only when they improve hierarchy.
-   Subtle borders and muted neutral surfaces.
-   Rounded corners used consistently, not excessively.
-   Premium sports-science / Apple Fitness-inspired simplicity.
-   Realistic data visualizations and clear information hierarchy.

Suggested design tokens (adjust only when the existing project already
has a coherent equivalent):

  Token            Suggested value   Usage
  ---------------- ----------------- --------------------------------------
  Background       `#F7F7F3`         Main application background
  Surface          `#FFFFFF`         Cards, panels, modals
  Surface muted    `#F0F0EA`         Secondary panels
  Text primary     `#171717`         Main text
  Text secondary   `#777873`         Supporting text
  Border           `#E6E6DF`         Dividers and outlines
  Accent lime      `#D9F53D`         Primary accent, progress, highlights
  Accent dark      `#20211C`         Primary buttons and dark panels
  Success          `#4E8A60`         Positive status
  Warning          `#C58A32`         Caution
  Danger           `#C94D4D`         Errors and destructive actions

Typography: - Use a modern, highly legible sans-serif such as Inter,
Geist, or the font already installed in the project. - Use large
editorial headings sparingly. - Use tabular numerals for metrics,
timers, weights, calories, and dates where possible. - Keep labels
concise and readable.

### Avoid

-   Generic SaaS dashboard appearance.
-   Excessive gradients, glassmorphism, neon glow, and blur.
-   Too many floating cards.
-   Random decorative shapes.
-   Unnecessary stock photos.
-   Cartoonish fitness illustrations.
-   Emoji as the primary icon system.
-   Tiny low-contrast text.
-   Every section having the same card layout.
-   Overloaded dashboards and dense walls of numbers.
-   Fake social feeds, leaderboards, likes, or public profiles.
-   Fake AI chat responses presented as real intelligence.
-   Buttons that do nothing.
-   Placeholder links and dead navigation.

### Photography and image-generation budget

The design must remain visually complete even if no further AI images
can be generated.

1.  Reuse the user's supplied MYBOD athlete photo only where appropriate
    and only if the asset exists in the project.
2.  Do not fabricate a new face or alter the identity of the supplied
    person.
3.  Keep face identity authentic if the user's photo is used. Do not
    beautify, reshape, or reinterpret facial features.
4.  Do not make a generated person look like the user.
5.  Use CSS backgrounds, subtle textures, inline SVG, Lucide icons,
    charts, and data visualizations instead of decorative images.
6.  Use local assets where available. Avoid relying on remote image URLs
    that may fail.
7.  If an image is missing, create a polished CSS/SVG fallback---not a
    broken image.
8.  Do not use a large image on every page. Photography belongs mainly
    in onboarding, profile, and private progress-photo areas.

------------------------------------------------------------------------

## 3. Responsive application structure

Create a complete responsive application for:

-   Desktop: full application sidebar + main content + optional
    contextual right panel.
-   Tablet: collapsible sidebar or compact navigation.
-   Mobile: bottom navigation for the most-used sections, with secondary
    pages accessible through menus.
-   Keep the same design language across screen sizes, but adapt layout
    intelligently rather than shrinking desktop layouts.

### Desktop shell

**Left navigation** - MYBOD logo / wordmark. - Overview - My Profile -
Workout - Exercise Library - Nutrition - Body Metrics - Progress
Journal - Recovery - AI Coach - Reports - Settings

Use clear active states and simple line icons.

**Top bar** - Page title / breadcrumb where appropriate. - Current date
or contextual subtitle. - Search or quick action only where useful. -
Notifications. - User avatar / profile menu.

**Main content** - Consistent page max-width. - Clear page title, short
description, and primary action. - Use responsive grids and intentional
section spacing. - Avoid placing every module inside a card.

**Mobile navigation** - Overview - Workout - Nutrition - Progress -
Profile / More

Ensure the current route is always visually clear.

------------------------------------------------------------------------

## 4. Complete page-by-page UI specification

Implement all pages below. Every page must have a designed loading
state, empty state, populated state, error state where relevant, and
responsive behavior.

### A. Welcome / Splash screen

Purpose: establish MYBOD as a premium personal fitness platform and
guide the user into onboarding.

Content: - MYBOD wordmark. - Small label: `PERSONAL ATHLETE / 001`. -
Main headline: `YOUR BODY. YOUR STANDARD.` - Supporting copy:
`Build your profile. Track your performance. Understand your transformation.` -
Primary CTA: `Build My Profile`. - Footer:
`A PRIVATE SPACE. A PERSONAL JOURNEY.`

Design: - Follow the approved MYBOD splash-screen reference. - Warm
white background, black type, restrained lime graphic accents. - If the
supplied athlete cutout is available, place it on the right on desktop
and as a carefully cropped visual on mobile. - Preserve the subject's
authentic face. Do not use image generation to recreate the person's
face. - Avoid excessive animation. Use a subtle entrance transition
only. - The CTA must open onboarding.

### B. Authentication

Create: 1. Sign in 2. Create account 3. Forgot password 4. Reset
password 5. Email verification / confirmation

Fields: - Email - Password - Confirm password when creating an account -
Show/hide password control - Remember me only if supported - Password
validation and clear inline errors

Design: - Minimal, secure, calm. - No unnecessary marketing content. -
Include clear loading, success, and error feedback. - Connect to the
project's existing authentication provider. If none exists, create a
clean integration boundary and do not pretend authentication is secure
when it is only mocked.

### C. Onboarding flow

Create a guided, multi-step onboarding experience with progress
indication, back/continue actions, save-and-resume behavior if
supported, and validation.

**Step 1 --- Personal information** - Full name - Date of birth - Sex /
physiological profile field only if needed for calculations; explain why
it is requested and allow an appropriate choice such as prefer not to
say if possible. - Height - Preferred units: metric or imperial -
Country / locale only if needed

**Step 2 --- Body measurements** - Current weight - Height (if not
already entered) - Body fat percentage (optional) - Waist - Chest -
Hips - Arms - Thighs - Neck - Allow unknown / skip for measurements the
user does not have. - Explain how and where to measure.

**Step 3 --- Private body photo journal** - Front photo - Side photo -
Back photo - Upload guidance: consistent lighting, distance, posture,
and clothing. - Clearly communicate that photos are private and only
visible to the authenticated user. - Provide upload, preview, replace,
and remove controls. - Never make photo upload mandatory to use the
app. - Use private storage and authenticated access; do not expose
public image URLs.

**Step 4 --- Fitness goals** - Build muscle - Lose body fat - Improve
strength - Improve endurance - Improve general fitness - Improve
mobility - Maintain current condition - Allow multiple goals and a
primary goal. - Target weight or body composition target only when
appropriate. - Target date optional.

**Step 5 --- Training background** - Beginner / Intermediate /
Advanced. - Training experience. - Days available per week. - Preferred
session duration. - Training location: Gym / Home / Both. - Available
equipment. - Preferred training days.

**Step 6 --- Lifestyle and recovery** - Typical daily activity level. -
Sleep duration. - Stress level (optional). - Work / daily schedule
constraints. - Dietary preference only if needed for nutrition
recommendations. - Water intake baseline if known.

**Step 7 --- Review** - Summarize entered information. - Allow editing
each section. - Show clear privacy note. - CTA:
`Generate My Fitness Blueprint`.

**Step 8 --- Personal fitness blueprint** - Show a personalized starting
overview based on submitted information. - Suggested weekly training
frequency. - Suggested focus areas. - Initial nutrition guidance only if
supported by actual calculations and data. - Recovery priorities. -
Explain that this is a starting plan, not a medical diagnosis. - Allow
user to review and approve before activating. - CTA:
`Approve My Blueprint`. - Secondary action: `Edit My Information`.

Do not generate unsafe medical, extreme dieting, or guaranteed
transformation claims.

### D. Main dashboard / Overview

This is the user's daily command center. It should be informative but
not crowded.

Header: - `Good morning, [First name]` - Date and short contextual
message. - Primary quick action: `Start Workout`.

Sections: 1. **Today's overview** - Workout status. - Calories /
nutrition summary. - Water intake. - Sleep / recovery summary. 2.
**Weekly activity** - Training sessions completed vs planned. - Activity
trend. 3. **Goal progress** - Primary goal and progress indicator. -
Current metric vs target, if configured. 4. **Today's plan** - Scheduled
workout. - Meal / nutrition targets. - Recovery reminder. 5. **Recent
progress** - Latest weight or measurement change. - Latest progress
photo thumbnail, private. 6. **Personal records** - Recent PR or
milestone. 7. **AI Coach insight** - One short, explainable suggestion
based on available data. 8. **Quick actions** - Log weight. - Log
meal. - Drink water. - Start workout. - Add progress photo.

Every metric must have a clear unit and time context. Do not invent
user-specific values; use onboarding data, connected data, or clearly
marked demo data.

### E. My Profile

Sections: - Profile photo / avatar. - Name and account details. -
Personal information. - Height, current weight, age where calculated
appropriately. - Fitness level. - Primary goal. - Training
preferences. - Equipment access. - Lifestyle details. - Edit profile
action. - Privacy and data controls.

Allow users to update profile information without restarting onboarding.

### F. Body Metrics / Measurements

Purpose: track body composition and measurements over time.

Include: - Current weight. - Body fat percentage (optional). - BMI only
as a contextual metric, not as the sole health indicator. - Waist,
chest, hips, arms, thighs, neck. - Measurement history. - Date-based
history filters. - Add new measurement flow. - Edit / delete measurement
entries. - Line charts for trends. - Comparison between two selected
dates. - Clear units and tooltips.

Do not imply that one metric alone defines health or fitness.

### G. Workout Planner

Include: - Weekly calendar / schedule. - Training days and rest days. -
Workout cards. - Workout focus: Push, Pull, Legs, Upper, Lower, Full
Body, Cardio, Mobility, Custom. - Session duration estimate. - Planned
exercises and sets. - Create workout. - Edit workout. - Duplicate
workout. - Move workout to another day. - Mark rest day. - Reorder
exercises. - Empty state with CTA to create first plan.

Use a calendar or structured weekly layout, not a generic list alone.

### H. Live Workout Tracker

This page must be optimized for active training and quick interaction.

Include: - Workout title and elapsed timer. - Current exercise. -
Exercise instructions / movement thumbnail or simple diagram where
available. - Set-by-set logging: - Set number - Weight - Reps -
Completion checkbox - Optional RPE / effort - Rest timer with start,
pause, skip, and reset. - Previous performance reference. - Add set. -
Skip exercise. - Replace exercise. - Finish workout. - Cancel workout
with confirmation. - Workout summary after completion: - Duration -
Exercises - Total sets - Volume where calculable - Personal records -
Notes

Make touch targets large. Keep critical controls visible on mobile.
Avoid unnecessary navigation away from the active session.

### I. Exercise Library

Include: - Search. - Filters by muscle group, equipment, movement
pattern, and difficulty. - Exercise categories: - Chest - Back -
Shoulders - Biceps - Triceps - Legs - Glutes - Core - Cardio -
Mobility - Exercise detail page / drawer: - Name - Main muscle group -
Secondary muscles - Equipment - Difficulty - Instructions - Common form
mistakes - Sets / reps guidance only when appropriate - Add to workout -
Favorite / save - Use simple SVG or CSS exercise illustrations if no
image assets exist. - Avoid generating an image for every exercise.

### J. Nutrition / Food Journal

Include: - Daily calorie summary. - Protein, carbohydrates, and fat
progress. - Meal sections: - Breakfast - Lunch - Dinner - Snacks - Add
food / meal. - Search food. - Manual food entry. - Portion size and
serving units. - Edit / delete food log. - Daily and weekly history. -
Water intake tracker. - Macro distribution chart. - Nutrition target
settings.

Important: - Clearly label estimated nutrition values. - Do not
fabricate precise nutritional data. - If a food database or API is not
connected, use clearly marked sample/demo data and allow manual entry. -
Avoid shaming language or extreme calorie restriction.

### K. Hydration

Provide: - Daily water target. - Current intake. - Quick-add buttons. -
Custom amount. - Progress visualization. - Intake history. - Edit /
remove entries. - Allow the user to customize their target. - Keep it
quick to use, especially on mobile.

Hydration may also appear as a compact dashboard widget.

### L. Progress Journal / Transformation

This is a private visual and measurement history.

Include: - Front / side / back photo tabs. - Timeline by date. -
Before-and-after comparison using two user-selected dates. -
Side-by-side and slider comparison. - Measurement context alongside
photos. - Add new photo entry. - Notes for each entry. - Delete photo
entry. - Privacy lock / visibility explanation. - Date filters.

Photos must be private, authenticated, and protected by access rules. Do
not place private photos in public galleries or public URLs.

### M. Sleep & Recovery

Include: - Sleep duration. - Sleep consistency. - Recovery check-in. -
Resting heart rate / HRV only if the user enters or connects reliable
data. - Perceived energy. - Muscle soreness. - Stress / readiness
check-in. - Weekly sleep trend. - Recovery recommendations based on
available information. - Rest-day suggestions. - Clear indication when
values are self-reported or unavailable.

Do not invent wearable data. Wearable integration is not currently a
core requirement; build a clean future integration boundary rather than
fake a connection.

### N. AI Fitness Coach

Create a dedicated AI coaching interface with: - Conversational
layout. - Suggested prompts: - `Review my weekly progress` -
`Help me adjust my workout` - `Explain this exercise` -
`How is my recovery looking?` - `Help me plan my meals` - Context panel
with current goal, training plan, and recent metrics where
appropriate. - Message history. - Clear loading state. - Error and retry
state. - User feedback controls. - Explain when the coach does not have
enough data.

AI responses must be grounded in the user's actual stored information
and configured model/API. If no AI backend is connected, create a
clearly labeled demo mode and an integration placeholder. Do not claim
that an AI action happened when it did not.

Include safety boundaries: - No diagnosis. - No guaranteed results. - No
dangerous exercise or nutrition advice. - Encourage qualified
professional support for medical concerns, injuries, or eating-related
distress.

### O. Personal Records / Achievements

Include: - Strength records by exercise. - Best weight / reps /
estimated one-rep max only where calculated appropriately. - Longest
workout or consistency milestone. - Personal milestones. - Date
achieved. - Progress history. - Avoid social badges, public rankings,
and competitive leaderboards.

### P. Reports / Monthly Transformation

Create a polished monthly report page.

Include: - Month selector. - Summary of training consistency. - Workout
sessions completed. - Strength progress. - Weight and body measurement
trends. - Nutrition consistency where data exists. - Hydration
consistency. - Sleep / recovery summary. - Progress photo comparison,
only if the user has photos. - Goal progress. - Highlights and areas to
improve. - Export / print report action if supported.

Do not create fake improvements. If there is insufficient data, show an
honest incomplete-data state.

### Q. Notifications

Include: - Notification list. - Read / unread states. - Categories:
workout reminders, hydration reminders, plan updates, progress
milestones, system notices. - Mark as read. - Clear notifications. -
Notification preferences. - Do not create excessive or guilt-inducing
reminders.

### R. Settings

Create clear settings sections:

**Account** - Name and email. - Change password. - Sign out. - Account
deletion flow.

**Preferences** - Metric / imperial units. - Theme if supported. - Week
start day. - Date format. - Notification preferences.

**Privacy & Security** - Private photo storage explanation. - Data
access / session controls where supported. - Export personal data. -
Delete photos. - Delete account and associated data. - Clear
confirmation for destructive actions.

**App information** - Version. - Terms. - Privacy policy. - Help /
support.

Do not display security features as active unless they are actually
implemented.

### S. Empty states and system states

Design consistent states for: - No workout plan yet. - No measurements
yet. - No meals logged today. - No progress photos yet. - No sleep data
yet. - No personal records yet. - No reports available yet. - No
notifications. - Search returns no results. - Offline / network error. -
Loading / skeleton. - Save success. - Validation error. - Permission
denied.

Every empty state should explain what is missing and provide one useful
next action.

------------------------------------------------------------------------

## 5. Reusable components

Build a consistent component library rather than designing each page
independently.

Include: - App shell. - Sidebar navigation. - Mobile bottom
navigation. - Top bar. - Page header. - Primary / secondary /
destructive buttons. - Icon button. - Text input. - Number input with
unit. - Select / combobox. - Date picker. - Toggle. - Checkbox. -
Tabs. - Modal / confirmation dialog. - Toast notifications. - Tooltip. -
Progress bar / ring. - Metric display. - Chart container. - Data
table. - Calendar. - Workout exercise row. - Set logger. - Food log
row. - Photo upload / preview. - Empty state. - Skeleton loader. - Error
panel. - AI message bubble.

Use one icon library consistently (prefer Lucide if available). Do not
mix emoji, random SVG styles, and multiple icon families.

------------------------------------------------------------------------

## 6. Interaction and behavior requirements

The application must be genuinely navigable and usable.

-   Every sidebar and mobile navigation item must open the correct page.
-   Every CTA must have a working action.
-   Forms must validate and show errors.
-   Modals must open and close.
-   Tabs must switch content.
-   Filters and search must work.
-   Date selectors must update displayed data.
-   Charts must reflect the displayed dataset.
-   Workout set completion must update session state.
-   Rest timer controls must work.
-   Food, water, measurement, and workout entries must be addable and
    editable.
-   Photo upload must preview the selected image and support removal.
-   Destructive actions must require confirmation.
-   Persist data using the project's actual persistence layer.
-   Use realistic sample data only when clearly marked as demo data.
-   Do not make controls look interactive if they are inert.
-   Provide keyboard focus states and accessible labels.
-   Respect reduced-motion preferences.
-   Ensure usable contrast and touch target sizes.

If backend functionality is not available, implement a clear mock
service/data layer that can later be replaced. Never present mock data
as synced or permanently saved.

------------------------------------------------------------------------

## 7. Technical implementation guidance

First inspect and follow the project's existing stack. Do not introduce
a new framework just for preference.

If the project is being built from scratch, preferred direction:

-   Next.js + TypeScript.
-   Tailwind CSS.
-   shadcn/ui or equivalent accessible components.
-   Framer Motion for restrained transitions.
-   Supabase for PostgreSQL, authentication, and private storage.
-   Recharts for charts.
-   Vercel or equivalent deployment.

Architecture: - Separate page components, reusable UI components, domain
logic, and data access. - Use typed models for user profile, goals,
measurements, workouts, exercises, food logs, hydration logs,
sleep/recovery, progress photos, and reports. - Keep calculations in
testable utility functions. - Use secure server-side operations for
sensitive data. - Apply row-level security to user-owned records. - Keep
progress photos in private storage with authenticated access. - Validate
user input on both client and server. - Do not hardcode secrets or API
keys. - Include loading, error, and empty states for all data-driven
pages.

Suggested core data entities: - UserProfile - FitnessGoal -
TrainingPreference - BodyMeasurement - ProgressPhoto - WorkoutPlan -
WorkoutSession - WorkoutExercise - WorkoutSet - Exercise - FoodEntry -
NutritionTarget - HydrationEntry - SleepEntry - RecoveryCheckIn -
PersonalRecord - CoachConversation - CoachMessage - Notification -
MonthlyReport

Use the existing schema if one already exists. Do not create duplicate
entities without checking.

------------------------------------------------------------------------

## 8. Data and content quality

-   Use consistent sample data across pages so the dashboard, charts,
    reports, and history agree.
-   Label all demo data clearly.
-   Never invent personal data and imply it belongs to the user.
-   Never fabricate AI analysis or health measurements.
-   Display units consistently.
-   Use sensible date formatting.
-   Handle missing values gracefully.
-   Avoid meaningless percentages and arbitrary scores.
-   Explain how calculated values are derived where necessary.

------------------------------------------------------------------------

## 9. Visual quality checklist

Before considering a page complete, verify:

-   It looks like MYBOD, not a generic admin template.
-   It follows the warm-white / black / lime design system.
-   The hierarchy is immediately understandable.
-   The main action is obvious.
-   Spacing and alignment are consistent.
-   The page is not overloaded.
-   Charts have labels, units, and useful time ranges.
-   Empty, loading, error, and populated states are designed.
-   Desktop, tablet, and mobile layouts work.
-   Text is readable and accessible.
-   No broken images or placeholder links remain.
-   No dead buttons remain.
-   The page uses photography only when it adds real value.

------------------------------------------------------------------------

## 10. Required execution sequence

Work in this order. Do not attempt to generate a single enormous page
with all features mixed together.

### Phase 1 --- Audit and foundation

1.  Inspect existing project and report its current structure.
2.  Identify existing functionality to preserve.
3.  Establish or refine design tokens.
4.  Build the responsive app shell and navigation.
5.  Build the reusable component library.

### Phase 2 --- First-use experience

6.  Welcome / splash.
7.  Authentication.
8.  Onboarding.
9.  Fitness blueprint review and approval.

### Phase 3 --- Daily-use core

10. Dashboard.
11. Profile.
12. Body metrics.
13. Workout planner.
14. Live workout tracker.
15. Exercise library.
16. Nutrition journal.
17. Hydration.

### Phase 4 --- Progress and intelligence

18. Progress photo journal.
19. Sleep and recovery.
20. AI coach.
21. Personal records.
22. Monthly reports.

### Phase 5 --- Account and polish

23. Notifications.
24. Settings and privacy.
25. Responsive refinement.
26. Accessibility review.
27. Interaction testing.
28. Data consistency review.

At the end of each phase: - Run the project. - Check for build/runtime
errors. - Test the flows created in that phase. - Fix issues before
proceeding. - Summarize what was completed and what remains.

------------------------------------------------------------------------

## 11. Acceptance criteria

The work is complete only when:

1.  Every page in this specification exists.
2.  All pages share a coherent MYBOD design system.
3.  Navigation works across desktop and mobile.
4.  The first-time user can complete onboarding and reach the dashboard.
5.  The user can view and edit their profile.
6.  The user can create a workout plan and log a workout.
7.  The user can browse exercises and add them to a workout.
8.  The user can log meals and hydration.
9.  The user can add and review body measurements.
10. The user can privately upload and review progress photos.
11. Recovery and reports show honest data states.
12. AI Coach clearly distinguishes live AI from demo mode.
13. Settings and privacy controls are accessible.
14. No dead buttons, broken routes, or misleading data claims remain.
15. The app is responsive and usable on mobile, tablet, and desktop.
16. Existing project functionality has not been unnecessarily broken or
    removed.

------------------------------------------------------------------------

## 12. Final instruction to the coding agent

Start by auditing the current repository. Then implement the MYBOD
experience in the phases above.

**Do not spend the image-generation budget on decorative assets.** The
product should be premium because of its typography, layout, spacing,
interaction design, data visualization, and consistency---not because
every page has a generated image.

Use the supplied MYBOD splash-screen image as a visual reference for the
brand system. Use the user's actual athlete photo only if it is present
in the project and preserve the face faithfully.

Build real, connected pages---not a collection of disconnected
screenshots. Preserve existing working code, test each phase, and
continue until the complete application UI is implemented.
