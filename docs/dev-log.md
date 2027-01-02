# Pantry AI - Development Log

## 2026-06-21

### Completed:

- Migrated default Gemini model to `gemini-3.5-flash` to bypass Free Tier quota restrictions on 2.0.
- Implemented robust UI states for KanBan cards, resolving layout shifts and "blurry" borders using a solid `border-2` system.
- Corrected Z-index stacking contexts ensuring the "Inspire Me" Floating Action Bar (`z-50`) is never blocked by selected cards (`z-10`).
- Implemented `Mandatory Pre-flight Check` rule in local `.agents/AGENTS.md` to guarantee documentation updates on every code change.
- Re-architected mobile Navbar into a clean two-row layout, fixing redundant logout buttons and alignment issues.
- Added a robust Auto-Retry loop (max 3 attempts) with structural JSON validation to the AI recipe generation feature (`generateRecipe` mutation) to improve stability against AI hallucinations and API transient errors.
- Refactored `page.tsx` into specialized UI components (`Navbar`, `MobileBottomNav`, `KanbanBoard`, etc.) and a custom data hook (`usePantry.ts`) following the Container/Presenter pattern.
- Extracted Gemini AI logic and prompts from `resolvers.ts` into a dedicated `src/lib/ai/recipeGenerator.ts` service for better separation of concerns.
- Finalized premium Glassmorphism aesthetic with color-tinted ambient background blobs and strict `border-2` layouts to prevent mobile layout shifts.
- Upgraded components (`Navbar`, `ItemFormDialog`, `PantryItemCard`) with strong physical hover interactions (`scale-110`, solid color feedback) and deep `backdrop-blur-3xl` glass panels for maximum contrast and readability.
- Fixed critical data duplication bug in `moveItem` GraphQL resolver by enforcing strict item merging (matching by name, unit, and expiryDate) when moving items between columns, resolving frontend Apollo cache errors.

### Next Steps:

- Implement Voice Input (Web Speech API) for friction-less pantry logging.
- Implement Mock Receipt Scanner using Gemini Multimodal.
- Add premium empty states illustrations for onboarding.

## 2026-06-29

### Completed:

- Successfully deployed Pantry-AI to production using Vercel (Frontend & Next.js API Routes).
- Provisioned and linked Neon Serverless PostgreSQL for the production database.
- Configured Vercel environment variables, including AWS Cognito fallbacks and Mock Auth configuration.
- Modified `package.json` to inject `prisma generate` step natively into Vercel's build command (`next build`), ensuring successful serverless schema compilation.
- Wiped and re-initialized the production Neon Database using Prisma `migrate reset --force` and `db push`.
- Implemented Multi-Tenant Mock Auth system: Added a "Try Demo" button for public access (`public-demo-user`) and a secret backdoor login for personal use (`albert-admin-id`) to isolate recruiter traffic from private data.
- Configured a Vercel Cron Job (`/api/cron/reset-demo`) to automatically reset the public demo pantry to default ingredients every midnight.

### Completed (Codebase Audit & Refactor):

- Refactored `src/graphql/resolvers.ts` to adhere to enterprise clean code standards.
- Extracted repetitive authentication logic into a reusable `ensureAuthenticatedUser` helper function.
- Deconstructed the complex, monolithic `moveItem` resolver into separate, readable logical branches (`handleFullMove` and `handlePartialMove`).
- Generated comprehensive `walkthrough.md` interview study guide detailing project architecture, GraphQL data flows, Next.js App Router patterns, and UI design systems.
- Re-wrote open-source `README.md` to properly document tech stack and local setup instructions.

## 2026-06-30

### Completed (UI & Bug Fixes):

- Fixed iOS Safari specific UI glitch in the "Add Item" dialog (`ItemFormDialog.tsx`) where the native date picker (`type="date"`) would overflow its container due to insufficient fixed height (`h-8`).
- Increased default height for Dialog inputs to `h-10` (40px) to meet Apple mobile touch target guidelines and enforced `block w-full appearance-none` on the date input for consistent cross-browser mobile layout.
- Updated Next.js global metadata in `src/app/layout.tsx` to properly display the app title "Pantry AI" and description.
- Restored the original `logo.svg` (carrot logo) as the official Next.js favicon (`src/app/icon.svg`).
- Changed the main title of the login page from "Welcome Back" to "Pantry AI" to reinforce project branding.

### Completed (Features):

- **Mobile UX Enhancements**:
  - **Swipe Gestures**: Added `onTouchStart`, `onTouchMove`, and `onTouchEnd` event handlers to the main Kanban board container to allow users to smoothly swipe left and right to switch between columns on mobile devices. Enhanced this with a lightweight, native-feeling CSS sliding animation (`translateX` with `cubic-bezier` easing) that completely avoids heavy JS libraries.
  - **Minimalist Mobile Headers**: Removed the redundant Kanban column headers (and floating count badges) entirely on mobile devices. Instead, the item counts `(X)` are now beautifully integrated directly into the sticky mobile navigation tabs at the top of the screen (e.g. `🛒 To Buy (12)`). This maximizes screen real estate for the actual item cards and resolves visual awkwardness.
- **Quick Re-buy Button**: Added a one-click `ShoppingCart` button to items in the "Consumed" column to quickly move them back to the "To Buy" list (`PantryItemCard.tsx`).
- **AI Recipe Regeneration & Cross-Board Planning**: Added a "Regenerate" button in the generated recipe dialog. The entire modal UX was fully redesigned to use a **Responsive Floating Pill (懸浮膠囊)** instead of a traditional footer. On mobile, it displays as space-saving, sleek circular icons (`[ ✕ | 🔄 | 💖 ]`). On desktop, it seamlessly expands to show full text labels (`[ 💖 Save Recipe ]`) to ensure maximum clarity without sacrificing the premium, glassmorphism aesthetic.
  - **Toggle Save Workflow**: Replaced the disruptive "save and jump" UX with a continuous "Heart Toggle" UX. Clicking "Save" instantly turns the button into a green "✅ Saved!", keeping the modal open and selections intact to maintain user flow. Clicking it again instantly unsaves (deletes) the recipe. Regenerating automatically resets the button state.
  - **Cross-Board Capability**: Refactored the backend `generateRecipe` resolver. Users can now check items in the `TO_BUY` or `CONSUMED` lists, and the AI will explicitly include them as "must-use" main ingredients, allowing users to do "pre-shopping meal planning". Unchecked ingredients are still strictly pulled only from `IN_PANTRY`.
  - **Prompt Engineering**: Leverages a new technique by passing `previouslyUsedIngredients` to the backend, instructing Gemini to actively down-weight previous ingredients and explore diverse recipe combinations while maintaining required ingredients. Additionally, solved an "over-crowded recipe" hallucination by strictly separating `mustUseIngredients` (primary requirements) from `supportingIngredients` (optional pantry items) in the prompt. Added a `CRITICAL FLAVOR RULE` instructing the AI to act as a Michelin-star chef, strictly forbidding weird flavor combinations (like mixing cocoa powder with ground meat) and emphasizing that it is better to ignore pantry items entirely than to force them into a bad dish.
- **AI API Resiliency**: Researched the latest 2026 AI models and upgraded the core recipe generation engine to `gemini-3.1-flash-lite`, replacing the deprecated or invalid previous models. This new model is Google's flagship lightweight AI, offering the best balance of speed, cost-efficiency, and free-tier rate limits. Also added an exponential backoff delay to the API retries to handle `429 Too Many Requests`, and improved the error messages to explicitly tell the user when they hit the quota limit.
- **Onboarding Guide**: Implemented a responsive "Guide" modal in the Navbar with an interactive step-by-step tutorial explaining core app workflows.

## 2026-07-01

### Completed (Codebase Architecture & Refactor):

- **Deep Modules Architecture**: Eliminated the "God Component" anti-pattern in `src/app/page.tsx` by extracting all AI Recipe state and GraphQL logic into a highly cohesive, deep module (`AIRecipeManager.tsx`).
- **State Decoupling**: Removed 5 state variables and 4 massive event handlers from the top-level route. `page.tsx` is now strictly responsible for high-level layout and Kanban state, significantly increasing code Locality and Leverage.
- **Added Architectural Guardrails**: Updated `.agents/AGENTS.md` to strictly enforce the creation of Deep Modules and forbid shallow pass-through components for new features.
- **Kanban Gesture Encapsulation**: Extracted touch physics into a dedicated `useSwipe` hook. Pushed `activeTab` state and mobile navigation UI down into `KanbanBoard.tsx`, completing the Deep Module architecture and cleanly decoupling `page.tsx` from all swipe physics and Kanban-specific layout concerns.

## 2026-07-02

### Completed (Performance & UI/UX Audit):

- **React Performance Optimization**: Audited the project against `vercel-react-best-practices`. Wrapped all top-level event handlers in `src/app/page.tsx` with `useCallback` to prevent massive re-renders of the Kanban board during typing. Wrapped column filtering logic in `KanbanBoard.tsx` with `useMemo` to prevent array iteration on every render.
- **Mobile UX Refactor (Action Overload)**: Resolved a cluttered UI issue in `PantryItemCard.tsx`. Replaced the row of 4-6 tiny action buttons with a clean, touch-friendly `DropdownMenu` (from Shadcn/UI and Base UI) for secondary actions like Edit, Delete, and single-item moves. The primary interface now breathes better and strongly reinforces the premium Glassmorphism aesthetic.
- **User Flow Fix (Selection Persistence)**: Fixed an issue where moving an item automatically un-checked it from the AI Recipe generation queue. Users can now check items from the "To Buy" list, move them to the "In Pantry" list, and immediately generate a recipe without losing their selection state.

## 2026-07-03

### Completed (Roadmap Execution & Defensive Engineering):

- **Defensive Engineering**: Adopted the **Mandatory Post-Edit Verification** rule in `.agents/AGENTS.md` and formally enforced it by installing **Husky pre-commit hooks**. All code pushes are now strictly gated by `npm run build` and `npx lint-staged` to absolutely prevent Vercel deployment crashes.
- **Smart Voice Parsing (AI-Driven)**: Replaced the dumb speech-to-text dictation with a true AI Voice Assistant. Transcripts are now sent to a new Server Action (`parseVoiceInput`) powered by Gemini 3.1 Flash Lite. The AI extracts the item name, exact quantity, category, and calculates the expiry date automatically, returning a strict JSON response to instantly populate the entire Add Item form.
- **UI Architecture Refactor (ItemFormDialog)**: Resolved visual clutter and AI-button ambiguity in the Add Item modal.
  - The `Auto Categorize` button was demoted visually and moved down next to the `Category` dropdown.
  - The `Smart Voice Input` button was promoted to a massive, full-width, gradient-styled hero button at the top of the form, complete with dynamic loading and listening animations (`animate-pulse`).
- **Fuzzy Quantities Guide**: Added a "Ground Pork 250g" demo item and an updated Onboarding Guide to teach users about the new Smart Voice Fill feature and how to handle fuzzy quantities.
- **Visual Expiry Cues**: Added a subtle, premium visual warning system to `PantryItemCard.tsx`. Items in the Pantry now emit a glowing yellow border (`shadow-[0_0_15px_rgba(251,191,36,0.3)]`) if they expire within 3 days, and a glowing red border if they expire today or have already passed their date.

## 2026-07-04

### Completed (AI & Engineering Robustness):

- **Smart Voice AI Schema Validation**: Refactored the core AI parsing layer in `ai.ts` to use `zod` for strict runtime validation. Upgraded Gemini API calls to use `responseSchema` (Structured Outputs) to guarantee JSON format from the LLM, completely eliminating "blind type casting" (`as Type`) vulnerabilities.
- **Recipe Generator AI Schema Validation**: Applied the exact same Zod and `responseSchema` refactoring to `recipeGenerator.ts`, eliminating prompt-engineering hacks and preventing app crashes from AI hallucinations during recipe creation.
- **Kanban Prisma Transactions**: Wrapped Kanban drag-and-drop item movements (`handleFullMove`, `handlePartialMove`) in Prisma `$transaction` blocks within the GraphQL resolver. This ensures atomic database updates, preventing data loss if a network failure occurs midway through an item split/move.
- **Graceful Error Handling (Toast UI)**: Handled edge cases where AI fails to parse voice input. Replaced silent `console.error` crashes with a soft red inline error message in `ItemFormDialog.tsx`, providing a robust, user-friendly fallback.
- **Relative Date Context Fix**: Supplied the current day of the week to the Gemini prompt to ensure accurate relative date calculations (e.g., "next Wednesday").
- **Enterprise Engineering Rules**: Established the `Default to Enterprise-Grade Robustness` rule in `.agents/AGENTS.md`, formally rejecting MVP technical debt. Established `/prototype` as the official override switch for rapid ideation.
- **Research-Driven Design Rule**: Established the `apply-premium-aesthetics` skill to strictly enforce active web trend research and contextual Glassmorphism integration during UI planning phases.
- **Automated Pure Logic Testing**: Installed `vitest` and created boundary unit tests for AI schema validation (`ai.test.ts`, `recipeGenerator.test.ts`). This guarantees that Edge Cases (like Zod coercion of strings to numbers) work perfectly outside the React UI layer.
- **Husky Testing Integration**: Enforced `npm run test` inside the `.husky/pre-commit` hook to automatically run unit tests on every commit, creating an impenetrable defense against logic regressions.
- **Thin Server Actions Architecture**: Diagnosed and fixed a fatal Next.js 500 Error caused by exporting Zod schemas directly from a `'use server'` file. Extracted all core logic schemas (`ParsedItemSchema`, `VALID_CATEGORIES`) into a dedicated `src/lib/schemas/pantry.ts` file, keeping Server Actions strictly for async API handlers and safely enabling frontend schema reuse. Updated `AGENTS.md` to formally enforce this architecture.

## 2026-07-08

### Completed (Documentation):

- **Project README & Profile Updates**: Updated the open-source `README.md` to feature a refined, high-impact introductory summary emphasizing the smart kitchen AI capabilities, strictly typed GraphQL architecture, and premium Glassmorphism UI. Prepared the corresponding GitHub profile snippet.

## 2026-07-08

### Completed (Infrastructure & Bug Fixes):

- **Vercel Cron Bug Resolution**: Resolved a multi-day debugging issue where the Vercel Cron Job (`vercel.json`) failed to register in the Vercel Dashboard despite a valid `Ready` Production deployment. Root cause was identified as Vercel platform-level silent failure (likely due to Hobby plan account-wide limits or Git integration desync).
- **Migration to cron-job.org**: Bypassed Vercel's opaque cron infrastructure by migrating to the external `cron-job.org` service.
- **Secure API Endpoints**: Verified that the Next.js API route (`/api/cron/reset-demo`) correctly handles unauthorized manual browser triggers (401 Unauthorized), ensuring that database resets are strictly gated by the `CRON_SECRET` Bearer token.
- **Environment Variable Tracking**: Created a safe `.env.example` file and pushed it to GitHub to securely track required environment variables (Cognito settings, `CRON_SECRET`) without leaking actual secrets, following industry standard practices.

## 2026-07-10

### Completed (UI Refactoring & Impeccable Design):

- **Aesthetic Overhaul (Warm & Organic)**: Completely removed the "AI Slop" (heavy glassmorphism, glowing cyan/magenta shadows, translucent blobs) from the entire application. Transitioned to "Direction B", a warm, organic, and efficient design system featuring solid `stone` backgrounds, clean `orange` primary buttons, and solid white cards.
- **Global Layout Reset**: Removed the floating fixed background blobs in `page.tsx` and changed the global background to `bg-stone-50`.
- **Component Refactoring**: Redesigned `PantryItemCard`, `AIRecipeManager`, `Navbar`, `MobileBottomNav`, `KanbanBoard`, and `ItemFormDialog` to adhere strictly to the new solid-color, high-contrast palette. This significantly improves visual clarity and mobile performance by eliminating expensive `backdrop-blur` CSS rules.

### Completed (Authentication & Security Refactoring):

- **Restored AWS Cognito Integration**: Completely removed the hard-coded `MOCK_AUTH` backdoor for admin logins and restored native `aws-amplify/auth` capabilities across the frontend. Users can now successfully sign up, verify emails, and sign in using real credentials.
- **Hybrid Auth System**: Preserved the "Try Demo" feature by refactoring `AuthProvider`, `ApolloProvider`, and the GraphQL `/api/graphql` backend to seamlessly support both AWS Cognito JWTs (for real users) and `demo_token` overrides (for public visitors).
- **Global Error Interceptor**: Implemented a global Apollo Client `onError` link to elegantly handle `Unauthorized` errors. Invalid or expired tokens now automatically trigger a redirect to `/login`, eliminating jarring GraphQL error overlays.

### Completed (Architecture & User Profile UI):

- **Database Cleanup (Decoupling PII)**: Executed a database schema migration to permanently drop the `email` column from the Prisma `User` model. This resolves technical debt and adheres to enterprise architecture standards by making AWS Cognito the strict, sole source of truth for user identity and PII.
- **Client-Side Profile Fetching**: Updated `AuthProvider.tsx` to dynamically fetch the user's real email directly from AWS (`fetchUserAttributes`) upon successful session validation, completely bypassing the local database.
- **Responsive Avatar Dropdown**: Upgraded the `Navbar` component (both Desktop and Mobile layouts) by replacing the simple logout button with a Shadcn `DropdownMenu`. The new Avatar menu cleanly displays the current user's email address and provides a distinct logout action, resolving user confusion in multi-account scenarios.

## 2026-08-23

### Completed (Engineering Robustness & Type Safety):

- **Strict TypeScript Enforcement**: Executed a codebase-wide audit to remove all remaining `any` types and `as any` type assertions, adhering to the "Enterprise-Grade Robustness" rule. This also fixed the `lint-staged` hook blocking commits.
- **Error Handling Standardization**: Refactored all `catch (err: any)` blocks to `catch (err: unknown)` across the application (`login/page.tsx`, `ai/recipeGenerator.ts`, `api/cron/reset-demo/route.ts`). Implemented strict `err instanceof Error` type guards for safe error message extraction.
- **GraphQL Type Safety**: Added explicit Prisma generated types (`PantryItem`, `Recipe`) to Apollo Client `useQuery` and `useMutation` hooks, as well as React component props (`KanbanBoard`, `PantryItemCard`), ensuring strict runtime and compile-time validation.
- **Input Reset Bugfix**: Fixed the quantity input field in `ItemFormDialog.tsx` to allow complete clearing by accepting empty strings and utilizing native `required` HTML validation, replacing an aggressive `|| 1` parse fallback.

## 2026-09-10

- **Bug Fix (AI Recipe Modal)**: Fixed an issue where clicking the "Inspire Me" button would immediately show a "Generation failed" error message before the generated content loaded. This was caused by missing `setIsGeneratingRecipe(true)` and `setIsGeneratingRecipe(false)` state updates in the `handleGenerateRecipe` handler, which caused the UI to incorrectly fall back to the error render state while the API call was still in-flight. Also tightened the condition to render the error block only when `recipeError` is explicitly truthy.

## 2026-10-21

### Completed (AI Recipe Nutritionist - Phase 1):

- **Structured Nutrition Engine (`recipeGenerator.ts`)**:
  - Upgraded Gemini prompt to integrate certified clinical nutritionist intelligence alongside Michelin-star recipe creation.
  - Designed and implemented strict Zod `NutritionSchema` covering calories (kcal), serving size, macronutrients (protein, carbs, fat, fiber), dietary tags, dietitian tips, and healthy swaps.
  - Implemented Gemini `responseSchema` enforcing structured JSON generation directly from the LLM, eliminating post-processing hallucinations.
  - Added defensive numeric transforms to round floating point values and enforce positive integers/floats.
- **GraphQL Schema & Apollo Hook Modernization**:
  - Extended GraphQL `typeDefs` (`src/graphql/schema.ts`) with `NutritionInfo` and embedded it into `GeneratedRecipe`.
  - Updated `GENERATE_RECIPE` mutation in `usePantry.ts` to request comprehensive nutritional data.
- **Presenter Component Architecture (`RecipeNutritionCard.tsx`)**:
  - Created a modular presenter component following Clean React Rendering and DRY principles.
  - Data-driven macronutrient rendering using static configuration mappings (`MACRO_CONFIGS`) outside component lifecycle.
  - Implemented glassmorphic styling, dietary tags, calorie breakdown badges, and dietitian advice callouts.
  - Added standard nutritional/medical disclaimer.
- **Unit Testing & Boundary Validation (`recipeGenerator.test.ts`)**:
  - Expanded Vitest test suite to cover valid full nutrition parsing, backward compatibility for legacy recipes without nutrition, and mandatory macro validation.
  - Verified 100% test pass rate and static type check compliance (`npx tsc --noEmit`).

## 2026-10-22

### Completed (UI & Layout Alignment):

- **Item Form Dialog Label Alignment Fix (`ItemFormDialog.tsx`)**:
  - Identified root cause of the "Expiry Date" label misalignment: the base Shadcn `Label` component enforces `display: flex; align-items: center; gap: 0.5rem;` in `label.tsx`. Without explicit `justify-content` styling, standard `text-right` was ineffective for single line text nodes, leaving them left-aligned, while two-word labels like "Expiry Date" could wrap onto multiple lines with right-indented second lines.
  - Extracted a centralized constant `FORM_LABEL_CLASS = 'text-right justify-end text-stone-700 font-semibold whitespace-nowrap'` following DRY and clean React principles.
  - Unified all form labels (`Name`, `Quantity`, `Target`, `Category`, `Expiry Date`) with `justify-end` and `whitespace-nowrap`, guaranteeing consistent right alignment against input controls and preventing multiline wrapping.
  - Standardized the DOM structure of the `Quantity` row with a `<div className="col-span-3">` wrapper to match the other form rows.

## 2026-10-23

### Completed (Category Guide & Interactive Taxonomy UX):

- **Data-Driven Category Taxonomy (`src/lib/constants/categories.ts`)**:
  - Extracted centralized `CATEGORY_DEFINITIONS` and `CATEGORY_LIST` adhering to DRY and Clean React Rendering principles.
  - Defined comprehensive metadata for each food category, including emoji icons, plain-English taglines, detailed storage descriptions, curated real-world examples, and accessible color badges.
  - Provided `getCategoryDefinition` helper with graceful fallback to `OTHER`.
- **Base UI Popover Primitive (`src/components/ui/popover.tsx`)**:
  - Implemented accessible, unstyled Popover component utilizing `@base-ui/react/popover` following the `base-nova` Shadcn architecture.
  - Added support for trigger, portal, positioner, popup content, close button, title, and description.
- **Interactive Category Cheat Sheet (`src/components/pantry/CategoryGuidePopover.tsx`)**:
  - Designed and built a Deep Module `CategoryGuidePopover` encapsulated within the pantry module.
  - Provided an instant-reference cheat sheet listing all 7 food categories with representative examples (e.g. Produce: Apples, Bananas, Spinach, Garlic, Tomatoes; Pantry: Rice, Pasta, Olive Oil, Canned Beans, Spices).
  - Implemented one-click selection: clicking any category card in the popover immediately applies the category to the form and dismisses the popover.
- **Rich Category Select & Guide Affordance (`src/components/pantry/ItemFormDialog.tsx`)**:
  - Placed the `HelpCircle` Category Guide trigger directly adjacent to the Category dropdown and AI Auto-categorize button.
  - Enhanced the Select dropdown options with emoji icons and concise real-world examples, eliminating the need to wait 1 to 2 seconds for Gemini AI auto-classification in routine logging.
- **Cross-Component Taxonomy Synchronization**:
  - Refactored `KanbanBoard.tsx` category filter list to dynamically derive from `CATEGORY_LIST`.
  - Refactored `PantryItemCard.tsx` category badges to utilize `getCategoryDefinition`, providing unified color badges and emojis across all cards.
- **Unit Testing & Boundary Verification (`categories.test.ts`)**:
  - Created Vitest unit test suite validating complete coverage of schema categories, presence of metadata/examples, and fallback behaviors.
  - Verified 100% test pass rate (15/15 tests passing across the suite).
- **Vercel Build Fix for Turbopack Font Bug (`package.json`)**:
  - Diagnosed Vercel deployment crash: Next.js 16 defaults to Turbopack for production builds, which suffers from an upstream Rust parser bug when handling Google Fonts URLs containing multiple query parameters (e.g. `&skey=...&v=v37`), throwing `next/font/google queries have exactly one entry`.
  - Configured `"build": "prisma generate && next build --webpack"` to utilize Webpack for production compilation, bypassing the Turbopack font loader bug and ensuring stable production deployments.

## 2026-10-27

### Completed (Mobile-Safe Category Picker):

- **Rebuilt the Category row in `ItemFormDialog.tsx`**:
  - Removed the `?` Category Guide popover (`CategoryGuidePopover.tsx`) and the now-unused `ui/popover.tsx`. Three controls in one row overflowed and overlapped text on phones.
  - Each dropdown option is now self-explanatory: icon + name on the first line, the category tagline (e.g. "Poultry, beef, pork, seafood, and tofu") on the second line. The dropdown may grow wider than its trigger but is capped to the viewport.
  - A one-line hint under the trigger always describes the currently selected category.
  - The AI auto-categorize button is now a compact 40px icon button (`aria-label` + tooltip) next to the dropdown.
- **Consistent form rows**: replaced `grid-cols-4` / `col-span-3` with a shared `FORM_ROW_CLASS` (fixed label column, 5rem on mobile / 5.5rem on desktop) so long labels such as "Expiry Date" no longer overflow at 320px, while keeping the label-left / field-right layout.
- The date input only reserves right padding for the clear button when a date is set, so the placeholder is not clipped on narrow screens.
- Verified in the browser at 320px, 375px, and 1280px (longest option "Beverage" fits at 320px; no horizontal overflow).

### Completed (Agent Docs Migration to Claude Code):

- Moved `.agents/AGENTS.md` to the root `CLAUDE.md` (removed the duplicated section, adapted Antigravity-specific rules, added a Docs Map and a mandatory mobile verification rule).
- Linked `.claude/skills` to `.agents/skills` and migrated the impeccable PostToolUse hook from `.codex/hooks.json` to `.claude/settings.json`.
- Moved the interview-prep workspace (`MISSION.md`, `RESOURCES.md`, `lessons/`, `reference/`) into `docs/learning/`.
- Added concrete mobile layout specs (supported widths, form-row pattern, popup sizing) to `DESIGN.md`.

## 2026-10-28

### Completed (README Refresh):

- Rewrote `README.md` for GitHub visitors: a product summary that matches `PRODUCT.md` (management first, AI as an assistant), a feature tour (partial moves, expiry warnings, voice input, Inspire Me, nutrition card), a tech stack table, a Mermaid architecture diagram, and the project structure.
- Removed outdated claims (Glassmorphism UI, the private admin login) and documented the real local setup: `docker compose up -d` → `cp .env.example .env` → `npx prisma db push` → `npm run dev` → Try Demo, plus `curl /api/cron/reset-demo` to load the sample pantry.
- Updated `.env.example`: added the missing `GEMINI_API_KEY`, aligned `DATABASE_URL` with `docker-compose.yml`, and documented that the Cognito placeholders must stay because `CognitoJwtVerifier.create` throws on a missing pool ID, which breaks the GraphQL route even in demo mode.

### Completed (Mobile Tab Switch Scroll Fix):

- **Bug**: on mobile, switching from a long tab (scrolled to the bottom) to a short one left the user in empty space and forced a long scroll back up. The window is the scroll container and the three columns sit side by side, only shifted with `translate-x`, so the tallest column set the page height for every tab and `scrollY` carried over.
- **Fix in `KanbanBoard.tsx`**: tab taps and swipes now go through one `goToTab()` that, on the mobile layout only (`MOBILE_LAYOUT_QUERY`, mirrors Tailwind `max-md:`), scrolls back to the top and marks the track as sliding. After the slide (`SLIDE_DURATION_MS`, shared with the track's inline `transitionDuration`), inactive columns collapse with `max-md:h-0 overflow-hidden`, so the page is only as tall as the visible tab. Columns stay full height during the slide so the animation never shows a blank panel.
- A timer settles the slide instead of `transitionend`, which does not fire when a transition is interrupted or the tab is in the background.
- Verified in the browser at 320px, 375px, and 1280px: after switching from a 3000px In Pantry list at the bottom, the short tab opens at the top with no blank scroll area (page height = viewport); desktop columns are unaffected; no horizontal overflow.

## 2026-10-30

### Completed (Clipped Column Shadow After Tab Switch):

- **Bug**: about half a second after switching to a short tab on mobile, the bottom of the column looked slightly cut off. Once the inactive columns collapse, the board's clipping wrapper is exactly as tall as the active column, and its `overflow-hidden` also clipped the column's `shadow-sm` below the bottom edge. During the slide the wrapper was still as tall as the long column, which is why it looked fine at first.
- **Fix in `KanbanBoard.tsx`**: the wrapper now uses `overflow-x-clip` instead of `overflow-hidden`. It only needs to hide the columns slid off to the side; `clip` (unlike `hidden`) lets the other axis stay `visible`.
- Verified at 320px, 375px, and 1280px: wrapper computes to `clip / visible`, no horizontal overflow, collapse and scroll reset still work, desktop columns unchanged.

## 2026-10-31

### Completed:

- Added AI rate limiting to the `generateRecipe` mutation to stop the public `demo_token` from becoming an unlimited Gemini bill.
  - Policy (`src/lib/rateLimit/aiRateLimitPolicy.ts`, pure + unit-tested): signed-in users get 30 recipes/day; the shared demo account gets 5/hour per IP plus a 100/day global cap that bounds the worst-case bill even if an attacker rotates IPs.
  - Storage (`src/lib/rateLimit/aiRateLimiter.ts`): Upstash Redis sliding window, so counters are shared across Vercel serverless instances. Local dev without Redis uses in-memory counters; production without Redis (or with Redis unreachable) refuses AI calls (fail closed).
  - Rejections are `GraphQLError`s with `extensions.code = RATE_LIMITED` and a `retryAt` timestamp; the existing recipe dialog shows the message unchanged (verified at 320px / 375px / 1280px).
  - GraphQL context now carries the client IP (`x-forwarded-for` first hop, then `x-real-ip`).
- New env vars: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (documented in `.env.example`).
- Added a Husky `commit-msg` hook that strips `Co-Authored-By: ...anthropic.com/claude` trailers, so AI tools never show up as GitHub contributors (a trailer slipped into `e5b6dba` on 2026-10-28 and was amended away, but GitHub's contributor cache kept it).

## 2026-11-01

### Completed:

- B: Moved auto-categorize and voice fill from Server Actions into GraphQL mutations (`categorizeItem`, `parseVoiceInput`).
  - Why: Server Actions are public POST endpoints that never receive the Bearer token (it lives in localStorage and only Apollo sends it), so they were unauthenticated and unlimited AI entry points.
  - Server: `src/lib/ai/itemAssistant.ts` holds the Gemini calls; resolvers run auth, then `enforceAiRateLimit` with new `categorize` (200/day per user, 30/hour per demo IP, 500/day demo-wide) and `voice` (50/day, 10/hour, 200/day) quotas. `src/app/actions/` is gone.
  - Client: `useItemAssistant` hook (`fetchPolicy: 'no-cache'`); `ItemFormDialog` now shows server messages (e.g. rate limits) for both helpers and lost its hard-coded Chinese error strings.
  - `normalizeParsedItem` (tested) rounds AI quantities to Int, maps unknown categories to OTHER, and drops non-ISO dates, so AI output always fits the GraphQL types.
  - New CLAUDE.md rule: every paid AI call goes through an authenticated, rate-limited GraphQL resolver.
- Incident: commit `9b4a2e9` shipped only the staged half of B (the `ai.ts` deletion and the test move, staged by `git rm` / `git mv`), so Vercel failed with `Module not found: '@/app/actions/ai'`. The pre-commit hook passed because it built the working tree, not the commit. Fixed by committing the rest of B and making `.husky/pre-commit` test/build a snapshot of the index whenever the working tree has unstaged or untracked changes.

### Next Steps:

- C: Cap AI input size (ingredient count, string length) and `max_tokens`.
- D: Set a monthly spend cap in the AI provider's billing console.
- E (optional): Replace the static `demo_token` with a short-lived signed token.

## 2026-11-02

### Completed:

- C: Capped what goes into and comes out of every AI call, so one request has a bounded worst-case cost.
  - Input: new `src/lib/constants/limits.ts` (client-safe, no Zod) holds `ITEM_NAME_MAX_LENGTH` (100) and `AI_INPUT_LIMITS` (10 must-use items, 30 supporting pantry items, 40 previous ingredients of up to 200 chars, 300-char voice transcript). Zod schemas in `src/lib/schemas/aiInput.ts`; resolvers run them through a `parseArgs` helper that throws `BAD_USER_INPUT` with a user-readable message.
  - Order in every AI resolver is now auth, validate, rate limit, AI, so an oversized or invalid request is rejected without using quota.
  - `generateRecipe` no longer loads the whole pantry: it fetches only the ticked items, plus at most 30 other IN_PANTRY items, soonest expiry first. Ticked items that no longer exist give a clear error instead of an empty AI call.
  - Item names are capped at 100 chars on add/edit too (server Zod + `maxLength` on the form field), since they end up in recipe prompts. Production's longest name is 16 chars.
  - Output: `src/lib/ai/config.ts` sets `MAX_OUTPUT_TOKENS` per feature (recipe 4096, categorize 512, voice 1024) from measured usage (recipe ~590, voice ~21, categorize ~2), down from the model default of 65,536. A recipe cut off by the cap is not retried, since a retry would pay for the same runaway output again.
  - The Gemini model id now lives in one place (`GEMINI_MODEL`).
  - CLAUDE.md AI rule updated: new AI features need input limits and an output cap, not just a rate limit.
- Note: `gemini-3.1-flash-lite` returned 503 "high demand" for over 10 minutes during this work, so token usage was measured on `gemini-2.5-flash-lite` as a stand-in. The caps leave room for 3.1's thinking tokens.

### Next Steps:

- D: Set a monthly spend cap in the AI provider's billing console.
- E (optional): Replace the static `demo_token` with a short-lived signed token.

## 2026-11-03

### Completed:

- Fixed expiry dates end to end. An expiry date is now a plain `YYYY-MM-DD` calendar date from the API to the screen, with no time zone conversion anywhere.
  - Crash: `expiryDate` was declared `String`, so graphql-js turned Prisma's `Date` into a millisecond string (`"1794096000000"`). `page.tsx` passed that to `new Date()` with no guard, so Edit on any item with an expiry date threw `RangeError: Invalid time value` and took down the whole page. It went unnoticed because none of the 38 items in the database has an expiry date. Reproduced in the browser before fixing.
  - One day early: the card read the value as a moment in time and converted it to local time, so west of UTC a date showed a day early (in New York, 11/8 displayed as 11/7) and the expiry colours were a day off too.
  - Voice fill: the server took "today" from its own UTC clock, so "expires tomorrow" came out a day late in the evening in New York and a day early before 8am in Taiwan. The client now sends its local date as `today`; the server trusts it within one day of UTC and otherwise uses its own date.
  - Fix: new `CalendarDate` GraphQL scalar (`src/graphql/scalars.ts`) that always sends `YYYY-MM-DD` and rejects anything else with `BAD_USER_INPUT`. Date logic moved out of components into `src/lib/dates/calendarDate.ts` (validation, formatting, `getExpiryStatus`, `resolveUserToday`). All `/^\d+$/` patches are gone. The form sends `null` for no date instead of an empty string.
  - Types: client code now uses a hand-written `PantryItem` from `usePantry.ts` whose `expiryDate` is `string | null`. The Prisma type claimed `Date`, which is why TypeScript never caught the crash. `Recipe` still uses the Prisma type.
  - Tests: date logic runs in four time zones; `src/graphql/__tests__/expiryDate.test.ts` runs the real schema and resolvers against a mocked database and checks every frontend operation against the schema.
  - Verified: 320, 375 and 1280px in the browser with real reads. Saves were intercepted in the browser and checked by their variables, because the only reachable database was Neon. Real Gemini calls confirmed "tomorrow" follows the client's date.

### Next Steps:

- Switch `expiryDate` to `@db.Date` and do a real save on a local database. Both are waiting on Docker Desktop, which needs an admin password to start. Neon has no expiry dates yet, so the column change affects no values.

## 2026-11-04

### Completed:

- Added a clear (X) button to the search field. It appears only when the field has text, clears the query, and returns focus to the input so the user can type again straight away.
  - The desktop and mobile search fields were two copies of the same markup in `Navbar.tsx`, so both are now one `SearchField` component. The two copies had already drifted: only desktop had the amber focus ring. Mobile now has it too.
  - The X has a 44x44px tap area per `DESIGN.md`, wider than the 32px input. The input always reserves right padding, so long text stops before the icon and nothing shifts when the X appears.
  - The search icon was 2px below centre (`top-2.5` on a 32px input). It is now centred, so it lines up with the X.
  - Verified: 320, 375 and 1280px in the browser with real clicks, including a long query at 320px and a click on the part of the tap area outside the input. No horizontal scroll, no console errors.

### Completed (Auto-Categorize Reliability):

- **Problem**: the sparkle button looked broken. Production logs showed Gemini answering `503 UNAVAILABLE` (high demand), sometimes only after 10-40 s. `categorizeItemWithAI` caught every error and returned `OTHER`, so the user waited with no feedback and then saw nothing change, because `Other` is also the default. When editing an item, a failure replaced its correct category with `Other`. The silent fallback dates from the original feature (2026-07-01).
- **Model list** (`lib/ai/itemAssistant.ts`, `lib/ai/config.ts`): if a model fails or takes over 6 s, the same prompt goes to the next one in `GEMINI_MODELS`. Overloads are per model. Same API key, no new dependency.
- **Honest failure**: when both models fail, the function throws a message that is safe to show, and the current category is kept. A model that answers but gives an unusable reply still means `OTHER`.
- **Time limit uses `abortSignal`, not `httpOptions.timeout`**: the SDK also sends that timeout to Gemini, which rejects any deadline under 10 s with a 400. Mocked tests could not catch this; a real browser test did. A unit test now guards it.
- **Item form** (`ItemFormDialog.tsx`): the hint under the Category field shows "Asking AI for a category..." while waiting, and any failure in red. The old banner at the top of the dialog pushed the whole form down 60px and sat far from the button. A late answer is dropped if the user has since picked a category, edited the name, or closed the dialog.
- **Verified**: 320, 375 and 1280px in the browser with the real AI (Add and Edit, nothing saved), including a real 503 where the fallback answered. Failure and slow-answer cases were simulated at 320px: category kept, no layout shift, no horizontal scroll. Real-network checks covered a missing primary model and both attempts timing out.

### Completed (Model List for Voice and Recipes):

- **Why a list and not one fallback**: the first choice, `gemini-2.5-flash-lite`, started answering 429 during testing. Its error details show a free-tier limit of 20 requests a day (`limit=20`), far too small to carry a public demo. `GEMINI_MODELS` is now `gemini-3.1-flash-lite`, `gemini-3.5-flash-lite`, `gemini-2.5-flash-lite`. Quotas are per project and per model, and running out fails in about 0.25 s, so a used-up model costs almost no waiting. The free-tier limit of `gemini-3.5-flash-lite` is still unknown (AI Studio shows it).
- **Voice**: now shares `generateWithFallback` with auto-categorize, so it gets the model list and a 6 s limit per model. A 503 used to show "Couldn't understand that", which blamed the user's speech. It now says the AI is busy; a model that answers with bad data still says it did not understand.
- **Recipes**: three attempts on the same model with waits, no time limit (one real recipe took 100 s). Now one attempt per model, 15 s each, no waiting between them. A malformed recipe moves to the next model. An answer cut off at the output cap still stops immediately, because it would only cost more.
- **Limits**: `AI_ATTEMPT_TIMEOUT_MS` in `lib/ai/config.ts`, per feature, next to `MAX_OUTPUT_TOKENS`. `CLAUDE.md` now requires a time limit and the model list for every Gemini call, and one real-API test after changing how Gemini is called.
- **Verified with the real API**: voice in the browser at 375px (name, quantity, and "this Friday" resolved to the right date) in 0.8 s; a recipe in 6 s, with its dialog checked at 320, 375 and 1280px; voice and auto-categorize moving past a missing first model. Recipe moved past that model only until 3.5 Flash Lite answered 503 and 2.5 Flash Lite 429, which surfaced the safe message as intended. Busy messages were also checked at 320px with simulated failures.

### Completed (Category Descriptions in AI Prompts):

- The categorize and voice prompts listed only category names, so the AI used its own idea of them: Coffee Beans became PANTRY although the dropdown says coffee belongs to BEVERAGE. The answers were reasonable, but they contradicted the form.
- Both prompts now include the same one-line description users see in the dropdown (`tagline` in `categories.ts`), generated into one `CATEGORY_GUIDE`, so changing a description updates the form and the AI together. The UI did not change.
- The longer `examples` lists stay out, and a test guards that. With examples the categorize prompt was 311 tokens (measured), against 76 before. This version is about 157 (estimated from text length).
- **Not measured yet**: taglines plus examples scored 20/20 on `gemini-3.1-flash-lite` against 9/19 with names only, on 24 deliberately tricky items, some not answered because Gemini was busy. This shorter version has not been run against the real AI, to save daily quota. All 10 earlier misses are covered by the taglines' wording. Only the prompt text changed, not the shape of the request.

### Next Steps:

- Run about 10 of the earlier misses against the real AI to confirm the shorter prompt, on whichever provider is chosen (Gemini or Groq).
- Check the free-tier quota of `gemini-3.1-flash-lite` and `gemini-3.5-flash-lite` in AI Studio, since the demo-wide rate limits (500 categorize calls a day) may exceed them.

## 2026-11-06 to 2026-11-07

### Completed:

- Removed the emojis from the three board state labels (To Buy, In Pantry, Consumed), so they read as plain text everywhere.
  - 2026-11-06 (`f68bcb8`): the board state select in `ItemFormDialog.tsx`.
  - 2026-11-07 (`e858481`): the column titles in `KanbanBoard.tsx`.
  - Category emojis are unchanged. The cart emoji in the Guide dialog stays because it describes the cart button icon, not a board state.

## 2026-11-09

### Completed (Switch AI Provider from Gemini to Groq):

- **Why**: the Gemini free tier was the bottleneck, not the model. Quotas are small and per model (`gemini-2.5-flash-lite` allows 20 requests a day), and models often answered 503. Groq's free plan gives each model 1,000 requests a day and 8,000 tokens a minute, read from its `x-ratelimit-*` response headers on this account.
- **How the models were picked**: ten real prompts per model with the project's own prompts and validators (four voice transcripts in Chinese and English, four item names to categorize, a Chinese and an English recipe), Gemini run at the same time as a baseline.
  - `gemini-3.1-flash-lite`: every answer right; 1.9-5.2 s that day.
  - `openai/gpt-oss-120b` and `openai/gpt-oss-20b`: every expiry date, quantity and category right, recipes in Traditional Chinese, the clashing cocoa powder left out; 0.3-2.8 s. The 20b model once wrote 醃製 as 腌制, acceptable for a fallback.
  - `qwen/qwen3.8-27b`: returned 豬肉 300克 as control characters (`\u007f`). That passes JSON parsing and Zod, so it would have been saved as the item name. Left out.
  - `reasoning_effort: "low"` cut thinking tokens by about two thirds, but gpt-oss-120b then put "next Wednesday" a day late. Kept the default.
- **Code**: new `src/lib/ai/client.ts` is the only module that calls the AI. It sends requests with plain `fetch` to Groq's OpenAI-compatible API, so no SDK is needed, and `@google/genai` was removed (16 packages fewer in the lockfile). `itemAssistant.ts` and `recipeGenerator.ts` each had their own client and model loop; both now call `generateWithFallback`. The behaviour is unchanged: a malformed recipe still moves to the next model, a bad categorize or voice answer still does not, and a cut-off answer still stops at once.
- **Strict JSON Schema**: Groq's strict mode needs every property in `required`, so optional fields are nullable and the model answers null for them. `parseJsonAnswer` drops those nulls before Zod runs; kept, `z.coerce.string()` would turn null into the text "null". A test covers it.
- **Limits** (`config.ts`): `GEMINI_MODELS` became `AI_MODELS`. gpt-oss thinks before answering and the thinking counts toward the output cap, so the voice cap went from 1,024 to 2,048 tokens (largest measured answer ~580). Recipe (~1,750 measured) and categorize (~100) keep 4,096 and 512. Time limits are unchanged.
- **Docs**: `GROQ_API_KEY` replaces `GEMINI_API_KEY` in `.env.example` and the README. `CLAUDE.md` rule 4 now points at `client.ts`, and new rules 5-6 require real prompts against any new model (the Qwen case) and strict schemas with nullable optional fields.
- **Verified**: lint (0 errors; the 141 warnings were there before), `tsc --noEmit`, 172 tests. Each feature called once against the real API through the project's functions: categorize 0.7 s, voice 1.0 s (後天 resolved to the right date), Chinese recipe 3.8 s. In the browser at 375px with Try Demo: auto-categorize filled Beverage for Coffee Beans and Inspire Me showed a recipe, both from the first model, nothing saved.

### Next Steps:

- Add `GROQ_API_KEY` to the Vercel project's environment variables before deploying; the live site has no AI without it. `GEMINI_API_KEY` can be removed there afterwards.
- Watch token use: a recipe costs about 2,000-2,500 tokens with thinking, so each model handles about 3 recipes a minute (8,000 tokens a minute). If every demo-wide daily limit were reached, the calls would need about 635,000 tokens, more than the two models get a day (200,000 each per Groq's rate-limit docs; the headers do not show a daily token limit), so the demo limits may need lowering if real traffic gets close.

## 2026-11-10 to 2026-11-13

### Completed:

- Removed the unused `onUpdateState` prop chain. Nothing ever called it: moving items uses `onMove`.
  - 2026-11-10 (`54a98d9`): `PantryItemCard` stopped destructuring the prop, which cleared its lint warning.
  - 2026-11-13: removed the rest of the chain, which was still declared and passed down. That is the prop in `PantryItemCard` and `KanbanBoard`, and the `handleUpdateState` handler in `page.tsx`.
  - Kept the `updateItemState` mutation in `usePantry.ts` and the GraphQL API. They are part of the data layer and covered by the schema test, not part of the dead UI path.
  - Verified: lint (0 errors), `tsc --noEmit`, 172 tests. Not checked in the browser: only unused props were removed, so nothing on screen changes.

## 2026-11-14

### Completed:

- `ParsedItemSchema` now trims the name before checking it is non-empty, like `ItemNameSchema` already did. A voice answer with a name of only spaces used to pass the schema and was caught only by an extra check in `parseVoiceInput`. Finished the half-written whitespace test that had been left as an unused variable, and added a trim test (red first, then green).
- Lint now covers only project code. `.agents/**` (installed skills, managed by `npx skills`) is in the ESLint ignores; it produced 135 of the 140 warnings, which hid the project's own. Cleared the remaining 5: the unfinished test above, three unused `catch` bindings (now `catch {}`), and an unused `operation` parameter in the Apollo auth link. `npm run lint` now reports 0 warnings, so a new one stands out.
- Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. Try Demo at 375px from a signed-out state: redirect to the board, both GraphQL requests 200, no console errors.

## 2026-11-15

### Completed:

- The mobile header's Guide and Profile buttons were 36x36px, below the 44x44px minimum in `DESIGN.md`. They sit in the top-right corner, the hardest spot to reach one-handed. Both are now 44px (`h-11 w-11`) with `-my-1`, so the tap area grows into the header padding and the header keeps its height (search field still at y=64).
  - The buttons are round, and browsers clip clicks to the rounded shape, so the tap area is a 44px circle: every edge midpoint hits, the square corners do not.
  - Verified at 320, 375 and 1280px with real clicks on the new edge area. The Guide dialog and Profile menu stay fully on screen, the title keeps 80px of space at 320px, no horizontal scroll, no console errors. The desktop header is unchanged.

## 2026-11-24

### Completed:

- Gave four icon-only controls an accessible name, so a screen reader no longer announces them as just "button" or "checkbox": the card checkbox (`Select <item>`), the card menu (`More actions for <item>`), the expiry date X (`Clear expiry date`), and the round add button in the mobile bottom nav (`Add item`). The card labels include the item name because every card has the same two controls.
  - The add button was missed when reading the code and found by listing unnamed buttons in the browser.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. Labels checked in the browser at 375 and 1280px. The add form and expiry X were tried at 375px (nothing saved) and the card menu at 320px. No horizontal scroll at 320, 375 or 1280px, no console errors.

## 2026-11-25

### Completed:

- The search field now has an accessible name (`aria-label="Search items"`). It only had a placeholder, which is a hint rather than a label and disappears once the user types. No visual change.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. In the browser the visible field carries the name at 320, 375 and 1280px with no horizontal scroll. Typing and Clear were tried at 375px. Not tested with a real screen reader. The console showed only the dev server's hot-reload socket failing to connect.

## 2026-11-26

### Completed:

- Connected the item form's "Target" label to its select. The label had `htmlFor="boardState"`, but no element had that id, so the select had no accessible name and clicking the label did nothing. The select trigger now has `id="boardState"`, the same way "Category" was already wired.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. In the browser the select is named "Target" at 320, 375 and 1280px with no horizontal scroll. At 320px clicking the label opens the list, which stays inside the viewport. Nothing was saved. Not tested with a real screen reader.

## 2026-11-27

### Completed:

- Added `autoComplete` hints to the sign-in, sign-up and verification forms, so password managers and phone keyboards know what each field is: `email` for the email fields, `current-password` when signing in, `new-password` for both sign-up password fields, and `one-time-code` with `inputMode="numeric"` for the verification code (number keypad on phones). No visual change.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. In the browser the sign-in and sign-up fields carry the new values, with no horizontal scroll at 320, 375 and 1280px. Nothing was submitted. The verification form was not opened, because reaching it needs a real sign-up.

## 2026-11-28

### Completed:

- The login page heading and subheading no longer pick their text with nested ternaries inside JSX (against the "No JSX hardcoding" rule in `CLAUDE.md`). The text for each mode now lives in `AUTH_MODE_COPY`, a `Record<AuthMode, { title, description }>` above the component, and the JSX reads `AUTH_MODE_COPY[mode].title`. Because the record is keyed by `AuthMode`, TypeScript fails the build if a new mode is added without its text. Same text on screen.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. In the browser the sign-in and sign-up headings match the old text, with no horizontal scroll at 320, 375 and 1280px. The verification heading was not opened, because reaching it needs a real sign-up. The footer link still uses a ternary; it renders different elements per mode, so it was left alone.

## 2026-12-01

### Completed:

- The voice fill button in the item form no longer picks its colors and wording with nested ternaries inside JSX. Its three states (idle, listening, parsing) are now a `VoiceStatus` type, the text and classes for each live in `VOICE_BUTTON` above the component, and `getVoiceStatus` turns the two booleans into one status, with listening first as before. Same look and text.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. In the browser the idle button shows the same text and colors at 320, 375 and 1280px, the text fits, no horizontal scroll, no console errors. The listening and parsing states were not shown, because they need the microphone. Nothing was saved.

## 2026-12-02

### Completed:

- The mobile bottom nav now tells screen readers which tab is current. The active tab was shown only by color; it now also gets `aria-current="page"`, set by the same `activeTab` check that picks the color. No visual change.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. In the browser at 320 and 375px the Pantry tab carries `aria-current="page"` and the others do not, with no horizontal scroll. The nav is hidden at 1280px (`sm:hidden`), also with no horizontal scroll. Opened My Recipes from the nav; nothing was saved.
  - Noticed, not changed: `page.tsx` only ever sets `mobileNavTab` to `'home'`. My Recipes opens as a dialog, so the Recipes tab never becomes current, and the `'recipes'` and `'add'` values are never used.

## 2026-12-03

### Completed:

- The desktop category filter pills now tell screen readers which one is selected. The selected pill was shown only by color; each pill now has `aria-pressed`, true for the active filter, set by the same check that picks the color. No visual change. (Committed in Hawaii time; it was just after midnight on 2026-12-04 in New York.)
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. At 1280px "All" starts pressed, clicking Dairy moves `aria-pressed` to Dairy and filters the board, and clicking All moves it back. The pills are hidden below `md`, and there is no horizontal scroll at 320, 375 or 1280px. No console errors. Nothing was saved.
  - Not changed: the mobile filter is a select with no label of its own; it only shows the current value.

## 2026-12-04

### Completed:

- Gave the mobile category filter a name. It is a select with no label next to it, so a screen reader announced only its current value (for example "All"). Its trigger now has `aria-label="Filter by category"`; the selected value is still shown and announced. No visual change.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. At 320px the select is named "Filter by category", its list stays inside the viewport, and picking Dairy filters the board and keeps the name; it was set back to All. At 375px the trigger text fits and nothing scrolls sideways. The select is hidden at 1280px, also with no horizontal scroll. No console errors. Nothing was saved.

## 2026-12-05

### Completed:

- The recipe dialog's Regenerate and Save buttons now have names on phones. Below `sm` they show only an icon, and their text was removed with `hidden` (`display: none`), so a screen reader announced just "button". The text is now `max-sm:sr-only`: visually hidden on small screens but still read out, and shown as before from `sm` up. The same change covers the "Generating..." and "Saved!" states. No visual change.
  - First tried `sr-only sm:not-sr-only`, but `not-sr-only` resets `white-space` to `normal`, which wrapped "Save Recipe" onto two lines at 1280px. `max-sm:sr-only` only applies below `sm`, so there is nothing to undo on desktop.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. Generated one recipe from Fuji Apples (one Groq call). At 320 and 375px the buttons stay 50px icon buttons, the action bar stays inside the viewport, and the label spans are 1px `absolute` with their text still present; "Generating..." showed the same way while loading. At 1280px "Regenerate" and "Save Recipe" are on one line. No horizontal scroll at any width, no console errors apart from the dev server's hot-reload socket. Did not press Save or Regenerate, so nothing was saved.
  - Not checked: the browser tool's accessibility tree does not count visually hidden text (it also shows the dialog's built-in "Close" button, which uses the same pattern, as unnamed), and no real screen reader was used.

### Fixed: production deploy failing in `next/font` (Next.js 16.1.6 → 16.4.6)

- The 2026-12-05 production deploy on Vercel failed in `src/app/layout.tsx` with `An error occurred in next/font` / `TypeError: Cannot read properties of null (reading '1')`. A redeploy of the same commit failed the same way, so it was not a one-off. The site kept serving the 2026-12-04 build the whole time.
  - Cause: Google Fonts sometimes answers with font URLs that have no file extension (`fonts.gstatic.com/l/font?kit=...`). Next.js 16.1.6 reads the extension from the URL with a regex, gets `null`, and crashes. Vercel's build machines got that kind of answer; local builds got normal `.woff2` URLs, which is why the pre-commit build passed.
  - Fix: upgraded `next` to 16.4.6. Checked every release from 16.1.6 to 16.5.0: 16.4.3 is the first whose `find-font-files-in-css.js` falls back to the CSS `format(...)` hint and then `woff2`. Only `next` was upgraded. Upgrading `eslint-config-next` too pulled in `eslint-plugin-react-hooks` 7.1.1, whose `set-state-in-effect` rule flags existing code in `ItemFormDialog.tsx` and `AuthProvider.tsx`, so it stays at 16.1.6 for now.
  - Verified: lint (0 warnings), `tsc --noEmit` after a clean `.next`, 174 tests, a clean production build. Fed an extensionless Google font line to both parsers: 16.1.6's regex returns `null`, 16.4.6 returns `woff2`. In the browser at 320, 375 and 1280px the board loads its items, Quicksand and Noto Sans TC load, the Add item dialog opens inside the viewport, and nothing scrolls sideways. No console errors apart from the dev server's hot-reload socket. Nothing was saved.

## 2026-12-06

### Completed:

- Translated the last Chinese comments in app code into English, per the English-only rule in `CLAUDE.md`: the route guard comments in `AuthProvider.tsx` and the post-sign-in comment in `login/page.tsx`. The loading comment now says what the code does (it shows a "Verifying Identity..." placeholder, not nothing). Comments only; no behavior change. The Chinese examples inside the AI prompts are intentional and stay.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. No browser check, since nothing rendered changed.
  - Note: committed on 2026-12-07 with the date set back to 2026-12-06 by hand, as with 2026-11-23.

## 2026-12-07

### Completed:

- Removed the unused bottom nav tab state. `page.tsx` kept `mobileNavTab` with the values `'home' | 'recipes' | 'add'`, but only ever set it to `'home'` (My Recipes and Add item open as dialogs), so the Recipes tab could never become current and tapping Pantry did nothing. The state and the `activeTab` prop are gone: Pantry is always the current page (`aria-current="page"`, same dark style), Recipes keeps its grey style, and the conditional class strings became plain ones. Tapping Pantry now smoothly scrolls the page back to the top, the usual behavior for the current tab in a mobile tab bar.
  - Verified: lint (0 warnings), `tsc --noEmit`, 174 tests. At 320px, scrolled the board down 252px and tapped Pantry: the page returned to the top. Recipes still opens My Recipes inside the viewport. At 375px Pantry carries `aria-current="page"` and the others do not, and nothing scrolls sideways. The nav is hidden at 1280px, also with no horizontal scroll. No console errors. Nothing was saved.

## 2026-12-08

### Completed:

- Voice input failures now reach the user. When speech recognition failed (microphone blocked, nothing heard, no microphone), `ItemFormDialog` only logged `Speech recognition error` to the console and the form showed nothing. The new `getSpeechErrorMessage` in `src/lib/constants/speechErrors.ts` maps each Web Speech API error code to a short message, shown in the same place as the other form errors. `aborted` (listening stopped on purpose) stays silent, and unknown codes get a generic "Voice input failed" message.
- Fixed the form's error timer. Every error started its own 5-second timer and none was cancelled, so an error shown 3 seconds after another one disappeared after only 2 seconds. The form now keeps one timer in a ref, restarts it for each new message, and clears it on unmount.
  - Verified: lint (0 warnings), `tsc --noEmit`, 179 tests (5 new in `speechErrors.test.ts`). In the browser, a fake `SpeechRecognition` that only fires errors stood in for the microphone, so no AI call was made. The longest message ("Microphone access is blocked...") wraps to two lines inside the Add item dialog at 320, 375 and 1280px with no sideways scroll. Two errors 3 seconds apart: the second was still shown at 5.5s and gone by 8.2s. `aborted` showed nothing. Not tested on a real phone microphone. Nothing was saved.

## 2026-12-09

### Completed:

- Removed the app's last `alert()`. In a browser without the Web Speech API (e.g. Firefox), tapping "Tap to Smart Voice Fill" opened a native alert that blocks the page and looks different from every other error in the form. It now shows `SPEECH_UNSUPPORTED_MESSAGE` ("Voice input is not supported in this browser. Please type the item instead.") in the same inline spot and with the same 5-second timer as the other voice errors from 2026-12-08. The message lives in `src/lib/constants/speechErrors.ts` next to the other voice messages.
  - Verified: lint (0 warnings), `tsc --noEmit`, 179 tests. In the browser, removed `SpeechRecognition` and `webkitSpeechRecognition` from the page to act like an unsupported browser: no alert fired, and the message wraps to two lines inside the Add item dialog at 320, 375 and 1280px with no sideways scroll. No console errors. Not tested in a real Firefox. Nothing was saved.

## 2026-12-10

### Completed:

- Typed the voice input code and removed the last `any` from app code. TypeScript's DOM library declares the speech result lists but not `SpeechRecognition` itself, so `ItemFormDialog` read it through `(window as any)` and typed both handlers' events as `any`, each behind an `eslint-disable` line. The new `src/lib/speech/recognition.ts` declares the small part of the API the form uses (`SpeechRecognizer`, the result and error events), `getSpeechRecognition()` (standard name first, then the `webkit` prefix), and `readTranscript()`. The form now has no `any` and no `eslint-disable` lines.
- Fixed a crash on an empty result. The form read `event.results[0][0].transcript`, which throws if the browser reports a result with nothing in it. `readTranscript()` returns `null` for a missing or blank transcript, and the form then shows "Didn't hear anything. Please try again." (now the `NO_SPEECH_MESSAGE` constant, shared with the `no-speech` error code) instead of sending an empty string to the AI.
  - Verified: lint (0 warnings), `tsc --noEmit`, 185 tests (6 new in `recognition.test.ts`). In the browser, a fake recognizer stood in for the microphone, so no AI call was made: an empty result and a blank transcript both showed the no-speech message with no page error, `not-allowed` still showed the blocked-microphone message, and with no recognizer the unsupported message still showed. The voice button returned to its idle label each time. The message stays inside the Add item dialog at 320, 375 and 1280px with no sideways scroll. Not tested with a real microphone. Nothing was saved.

## 2026-12-11

### Completed:

- The API now rejects a zero or negative item quantity and move amount. GraphQL's `Int` only checks for a whole number, so `addPantryItem` and `editPantryItem` would store a quantity of `0` or `-5` if called directly (the form's `min="1"` only guards the UI). `moveItem` was worse: with `amount: -3`, `Math.min(-3, quantity)` is `-3`, so the source item went up by 3 and a target item with `-3` was created or merged. New `ItemQuantitySchema` and `MoveAmountSchema` in `src/lib/schemas/pantry.ts` (whole number, at least 1) run through `parseArgs` in all three resolvers, so a bad value fails as `BAD_USER_INPUT` before any database read or write. The UI only ever sends `1` or the item's own quantity, so normal use is unchanged.
  - Verified: lint (0 warnings), `tsc --noEmit`, 191 tests (6 new: both schemas accept 1 and 12 and reject 0, negatives, fractions, strings and `NaN`). No browser check, since nothing rendered changed; the resolvers were not called against the database.

## 2026-12-13

### Completed:

- Removed the leftover `hello` query from the GraphQL schema and resolvers. It was scaffolding from the first GraphQL setup ("Hello from GraphQL in Next.js!"), nothing in the app or docs called it, and it was the only field anyone could query without signing in. A smaller public API is less to maintain and less to probe.
  - Verified: lint (0 warnings), `tsc --noEmit`, 191 tests. Against the dev server, `{ hello }` now fails GraphQL validation with a 400. After a fresh reload of the signed-in demo board, its one GraphQL request returned 200 and the items loaded, with no console errors from that load. Nothing was saved.

## 2026-12-14

### Completed:

- The mobile board tabs (To Buy / In Pantry / Consumed) now tell screen readers which one is current. They showed it only with color and an underline, so a screen reader announced three identical buttons. Each tab now has `aria-pressed`, matching the desktop category pills, which already used it. Not the full `role="tab"` pattern: that promises arrow-key movement and linked tab panels, which these buttons don't have, and a half-built tab widget is worse than honest toggle buttons.
  - Verified: lint (0 warnings), `tsc --noEmit`. At 320px only In Pantry is pressed on load, and tapping Consumed then To Buy moves `aria-pressed` with the selection. At 375px the tabs are not clipped (`scrollWidth` equals `clientWidth`) and nothing scrolls sideways. At 1280px the mobile tabs are hidden and the desktop pills are unchanged. No new console errors. Not tested with a real screen reader. Nothing was saved.

## 2026-12-15

### Completed:

- The mobile bottom bar (Pantry / Add item / Recipes) is now a `<nav aria-label="Main">` instead of a plain `<div>`. Screen reader users move around a page by landmarks (banner, main, navigation), and the bar was not one, so it could only be reached by stepping through every card on the board. It is the app's only `<nav>`, so the name "Main" is unique. Same classes, so it looks and lays out the same.
  - Verified: lint (0 warnings), `tsc --noEmit`. The browser's accessibility tree now lists `navigation "Main"`. At 320 and 375px the bar is still fixed to the bottom edge at full width and 76px tall, with the same three buttons and no sideways scroll. At 1280px it stays hidden (`display: none`). No console errors. Not tested with a real screen reader. Nothing was saved.

## 2026-12-16

### Completed:

- Each delete button in My Recipes now names its recipe for screen readers (`aria-label="Delete <recipe title>"`). Before, every card's trash icon was announced only through its `title`, "Delete recipe", so with several recipes a screen reader user heard the same button over and over and could not tell which recipe it would delete. This matches the item cards, whose checkbox and menu button already name their item. The `title` tooltip for mouse users is unchanged.
  - Verified: lint (0 warnings), `tsc --noEmit`, 191 tests. The demo account has no saved recipes, so two fake recipes (one with a long title) were written into the browser's Apollo cache only, never to the database. The accessibility tree showed `button "Delete Milk Custard"`, and the long title came through whole. At 320 and 375px the buttons stay inside the dialog with no sideways scroll; at 1280px the dialog is 700px wide with no overflow. Tapping the button still opens "Delete Recipe?" for the right recipe; it was cancelled, and a reload cleared the fake data. Not tested with a real screen reader. Nothing was saved.

## 2026-12-17

### Completed:

- The desktop navbar's Guide button now has a name at every width (`aria-label="Guide"`). Its "Guide" text is `hidden lg:inline`, so between 640px and 1023px (tablets, small laptop windows) the button showed only the help icon. The icon is `aria-hidden` and the button had no `title`, so screen readers announced just "button" with no hint of what it does. The mobile navbar's Guide button already had a name through its `title`. The label matches the visible text at `lg`, so voice-control users can still say "click Guide".
  - Verified: lint (0 warnings), `tsc --noEmit`. At 800px the accessibility tree shows `button "Guide"` with no visible text, and clicking it still opens the welcome guide. At 1280px the button shows its "Guide" text as before. At 375 and 320px the mobile navbar is unchanged, with no sideways scroll. No console errors. Not tested with a real screen reader. Nothing was saved.

## 2026-12-18

### Completed:

- The move buttons on each item card now name their item for screen readers, for example `aria-label="Consume all Fuji Apples"`. They are icon-only chevrons whose only name was their `title` ("Consume All", "Return All to To Buy"…), the same on every card, so a screen reader user going down the board heard three "Consume All" buttons in a row with nothing saying which item each one moves. Same idea as the recipe delete buttons on 2026-12-16, and it matches the card's checkbox and menu button, which already name the item. The `title` tooltips stay.
  - Verified: lint (0 warnings), `tsc --noEmit`. Before the reload, the accessibility tree had three identical `button "Consume All"`; after it, the demo board's seven move buttons each had their own name (`Move all Eggs to In Pantry`, `Consume all Whole Milk`…). The Consumed column was empty, so "Move all … back to In Pantry" was checked in the code only; it uses the same pattern. The buttons were not clicked, because moving an item writes to the database. At 320, 375 and 1280px the cards look the same, the buttons are still 32×32px, and nothing scrolls sideways. No console errors. Not tested with a real screen reader. Nothing was saved.

## 2026-12-19

### Completed:

- A failed AI recipe ("Generation failed: …" in the Inspire Me dialog) is now announced by screen readers: the error box has `role="alert"`. Before, the dialog swapped from "Crafting the perfect recipe..." to the error without a sound, so a screen reader user kept waiting with no sign that it had failed. Generation can take several seconds and depends on Groq, so failure is a real path, not an edge case. Only the error box is a live region; the recipe itself is not, because reading a whole recipe aloud unasked would be noise.
  - Verified: lint (0 warnings), `tsc --noEmit`, 191 tests. In the browser, `fetch` was wrapped inside the page so the `generateRecipe` request got a fake GraphQL error and never reached the server or Groq (no quota used). After selecting Fuji Apples and tapping Inspire Me, the accessibility tree showed `alert "Generation failed: …"` inside the dialog. At 320, 375 and 1280px the error box stays inside the dialog with no sideways scroll. The selection is local state only; a reload removed the fake `fetch`. Not tested with a real screen reader. Nothing was saved.

## 2026-12-20

### Completed:

- The desktop column badges now say "1 item" instead of "1 items". The word was hard-coded as plural. The choice moved into `formatItemCount` (`src/lib/text/itemCount.ts`), so the JSX stays free of conditions and the rule has unit tests. No `Intl.PluralRules` or i18n library: the UI is English only, and English needs one rule.
  - Verified: lint (0 warnings), `tsc --noEmit`, 195 tests (4 new: 0, 1, 2 and 21). At 1280px the demo board shows "1 item", "3 items" and "0 items", and with the Dairy filter In Pantry changes to "1 item". At 375px the badges are hidden and the tabs still show plain numbers; nothing scrolls sideways at 320, 375 or 1280px. No console errors. Nothing was saved.

## 2026-12-23

### Completed:

- Errors on the login page (wrong password, passwords that don't match, expired code…) are now announced by screen readers: the red box has `role="alert"`. Before, it appeared above the form while focus stayed on the submit button below it, so a screen reader user pressed Sign In and heard nothing. All three forms (sign in, sign up, verify email) share this one box, so one attribute covers every error. Same fix as the recipe error on 2026-12-19. The green success box is unchanged.
  - Verified: lint (0 warnings), `tsc --noEmit`, 195 tests. In the browser, submitting the sign-up form with two different dummy passwords showed `alert "Passwords do not match"` in the accessibility tree. The page rejects that itself, and a guard on `fetch` confirmed no request left the machine, so no account was created. At 320, 375 and 1280px the box fits inside the card with no sideways scroll. No console errors. Errors returned by AWS were not triggered; they use the same box. Not tested with a real screen reader.

## 2026-12-24

### Completed:

- Scrolling the mobile board no longer switches tabs by accident. `useSwipe` compared only the horizontal positions, so a long vertical scroll whose thumb drifted more than 50px sideways counted as a swipe. A swipe must now also travel further sideways than up or down. The decision moved into a pure function, `getSwipeDirection` (`src/lib/gestures/swipe.ts`), so it has unit tests and the hook only tracks the finger.
- Also fixed: a swipe that started at the very left edge was ignored, because the hook checked `!touchStart` and an x of 0 is falsy. It now stores a point object or `null`.
  - Verified: lint (0 warnings), `tsc --noEmit`, 205 tests (10 new). In the browser with simulated touch events, before the fix a 300px vertical scroll with 60px of drift moved In Pantry to Consumed or To Buy; after it, the tab stays. Checked at 320 and 375px: left and right swipes and an edge swipe switch tabs; a 40px swipe and a tap do not. At 1280px all three columns show as before. No sideways scroll, no console errors. Not tested on a real phone. Nothing was saved.

## 2026-12-25

### Completed:

- The green message on the login page no longer follows the user to another form. After verifying an email, "Verification successful! Please sign in." stayed on screen when the user tapped "Sign up", so the Create Account form told them to sign in. The two links that change form cleared the error but not the success message. Both now call one `switchMode` function that changes the form and clears both messages, so a new link cannot forget one of them.
  - Verified: lint (0 warnings), `tsc --noEmit`, 205 tests. In the browser, the AWS sign-up and verify responses were faked inside the page, so no request left the machine and no account was created. Before the fix the green message stayed on the Create Account form; after it, the message shows once on the sign-in form after verifying and disappears when the form changes. The red error still clears too. Same result at 320, 375 and 1280px, with no sideways scroll and no console errors. Not tested with a real AWS account.

## 2026-12-26

### Completed:

- AI recipes can no longer show empty or repeated dietary tags. The strict JSON Schema guarantees that `dietary_tags` is a list of strings, not that the strings are useful, so a blank tag passed validation and drew an empty green pill, and a repeated tag drew twice and broke React's unique `key` rule. `NutritionSchema` now trims the tags and drops blank and repeated ones. The cleanup sits in the schema instead of the component, so every reader of the recipe gets clean data. The prompt, the JSON Schema and the models are unchanged.
  - Verified: lint (0 warnings), `tsc --noEmit`, 209 tests (4 new; 3 of them failed before the fix). In the browser, the `generateRecipe` response was faked inside the page, so nothing reached the server or Groq. With the uncleaned list the dialog showed two empty pills, "High Protein" twice and React's duplicate key error; with the list the schema now returns it shows two pills and no error, at 320, 375 and 1280px, with no sideways scroll. Not seen in a real Groq answer; this is a guard. Nothing was saved.

## 2026-12-27

### Completed:

- The login page now has a `<main>` landmark and a real `<h1>`. Screen reader users often move by landmark or heading, and this page had neither: the outer element was a `<div>`, and shadcn's `CardTitle` is a `<div>` that only looks like a heading. The `<h1>` sits inside `CardTitle` and inherits its style, so the shared card component is unchanged. The heading follows the form: "Pantry AI", "Create Account" or "Verify Email".
  - Verified: lint (0 warnings), `tsc --noEmit`, 209 tests. In the browser, the card and title have the same position, size and font as before at 320, 375 and 1280px, with no sideways scroll. The page went from 0 to 1 `main` and from 0 to 1 `h1`, and tapping "Sign up" changes the heading to "Create Account". No console errors. "Verify Email" was not opened; it uses the same line of code. Not tested with a real screen reader.

## 2026-12-28

### Completed:

- Deleting a ticked item no longer leaves the "Inspire Me" button behind. The page kept the deleted item's id in the selection, so the button still said "Inspire Me (1)" with nothing ticked, and tapping it could only end in an error. The page now works out which selected ids still have an item (`keepExistingIds` in `src/lib/selection/`) each time it renders, instead of cleaning the state in an effect or in the delete handler. That covers every way an item can disappear, such as two entries merging after a move. It checks the full item list, not the search results, so searching keeps the ticks.
  - Verified: lint (0 warnings), `tsc --noEmit`, 213 tests (4 new). In the browser, the delete was faked inside the page and all other writes were blocked, so the database was not touched. Before the fix, deleting the only ticked item left "Inspire Me (1)". After it, two ticked items show (2), still (2) while searching for something else, (1) after deleting one, and the button is gone after deleting the other. Checked at 320, 375 and 1280px with no sideways scroll and no console errors. The merge case was not tested in the browser.

## 2026-12-29

### Completed:

- Pantry AI can now be installed as an app (PWA). Added to a phone's home screen, it gets its own carrot icon and opens without the browser's address bar, which gives more room on a small screen in the kitchen. `src/app/manifest.ts` describes the app, `public/icons/` and `src/app/apple-icon.png` hold the icons, and the phone's status bar takes the header's color. The name, description and two hex colors live in `src/lib/constants/brand.ts`, because a manifest cannot read Tailwind classes. No new packages.
- The icons were made once from `public/logo.svg` with `sharp` (already installed with Next.js). The rules for remaking them are in `DESIGN.md`.
- No service worker, so the app still needs a connection. Offline support means deciding what to do with changes made offline, which is a separate piece of work.
  - Verified: lint (0 warnings), `tsc --noEmit`, 213 tests. Headless Chrome 150 reported no manifest errors and no installability errors. In the browser, the manifest and all icons load at the declared sizes, and the two hex colors match the real header and page colors. The carrot stays inside the circle that Android may crop to. At 320, 375 and 1280px the page is unchanged with no sideways scroll. Not installed on a real phone. Nothing was saved.

## 2026-12-30

### Completed:

- The phone's screen now stays on while a recipe is open, both a newly generated one and the My Recipes list. Cooking from a phone usually means unlocking it again and again with messy hands. It works by itself, so there is no extra button or setting. It uses the browser's Screen Wake Lock API, so no new package.
  - The logic is in `keepScreenOn` (`src/lib/screen/`), which takes the browser parts as arguments so it can be tested without a browser. `useKeepScreenOn` connects it to React. Browsers drop the lock when the page is hidden, so it is requested again when the user comes back. If the browser refuses (battery saver, for example) or has no such API, nothing breaks and the screen dims as usual.
  - Not held on the board, while a recipe is being generated, after a failed one, or when My Recipes is empty, to save battery.
  - Verified: lint (0 warnings), `tsc --noEmit`, 219 tests (6 new). In headless Chrome with a faked recipe and all writes blocked, a real lock was held while the recipe was open, dropped on close and when another tab came to the front, and taken again on return, at 320, 375 and 1280px. No sideways scroll, no console errors. The in-app browser refuses wake locks; there the recipe opened normally, and My Recipes asked for a lock only when it had a recipe. Not tested on a real phone. Nothing was saved.

## 2026-12-31

### Completed:

- Ingredients and steps in a recipe can now be ticked off while cooking, in a newly generated recipe and in My Recipes. It is easy to lose your place when looking back and forth between the pan and the phone. A tap anywhere on a row ticks it, and another tap unticks it. Every row is at least 44px high, so it works with a messy finger. No new packages.
  - The four lists shared nothing before; they now use one component, `RecipeChecklist`. It keeps its own ticks, so the recipe dialogs did not get any new state. Each row is a real checkbox inside a label, so the keyboard and screen readers work without extra code. Rows are tracked by position, because a recipe can list the same text twice.
  - Ticks are not saved: closing the recipe clears them, so the next time starts fresh.
  - The add-or-remove logic is `toggleInSet` in `src/lib/selection/`. The board's item selection had its own copy and now uses the same function.
  - Verified: lint (0 warnings), `tsc --noEmit`, 223 tests (4 new). In headless Chrome with faked recipes and all writes blocked, ticking, unticking, the keyboard (Tab and Space), two identical ingredients and reopening all behaved as described, at 320, 375 and 1280px. The shortest row was 44px, no text was cut off, no console errors. Not tested on a real phone or with a real screen reader. Nothing was saved.

## 2027-01-01

### Completed:

- Cards in In Pantry now say how urgent an item is: "Expired 3 days ago", "Expires today", "Expires tomorrow", "Expires in 3 days", with the date after it. Before, the card showed only a date, so the user had to work out the days, and only the card's color told an expired item from one that expires soon. Color alone does not work for color-blind users (WCAG 1.4.1).
  - Every expiry date used to be red, even one a year away or on an item already eaten. Red is now kept for expired and today, amber for the next 3 days, and gray for the rest. When everything is a warning, nothing is.
  - The wording comes from `describeExpiry` in `src/lib/dates/calendarDate.ts`, built on the browser's `Intl.RelativeTimeFormat`, so no new package and no hand-written plurals. The card's chain of `if`s became one table, `EXPIRY_STYLES`.
  - The line moved below the name row. Inside that row, the category badge squeezed it onto three lines at 320px.
  - Verified: lint (0 warnings), `tsc --noEmit`, 229 tests (6 new). In headless Chrome with faked items and all writes blocked, nine cases (12 days ago up to 4 days ahead, no date, To Buy and Consumed) showed the right words and colors at 320, 375 and 1280px. No sideways scroll, no console errors. At 320px only "Expired 12 days ago" needs a second line. Not tested on a real phone. Nothing was saved.
