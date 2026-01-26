# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Diamond Way Meditation App - A Progressive Web App (PWA) for Diamond Way Buddhist meditation practice. Features guided meditation sessions with audio playback (Part A intro, silent meditation timer, Part B outro) and a prostration counter for Ngöndro practices.

Built with Next.js 16, React 19, TypeScript, and Tailwind CSS 4. Uses shadcn/ui components (New York style).

## Development Commands

### Running the App
- `pnpm dev` - Start development server (default port 3000)
- `pnpm build` - Build production bundle
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint

### Adding UI Components
The project uses shadcn/ui with custom configuration:
- Base path: `@/` maps to project root
- Component aliases configured in [tsconfig.json](tsconfig.json) and [components.json](components.json)
- UI components: `@/components/ui`
- Hooks: `@/hooks`
- Utils: `@/lib/utils`

## Architecture

### Application Structure

**Entry Point**: [app/page.tsx](app/page.tsx) - Main page with three-step flow:
1. Select meditation/practice
2. Choose duration
3. Play meditation with audio player

**Layout**: [app/layout.tsx](app/layout.tsx) - Root layout with PWA metadata, Polish locale, Vercel Analytics

**Data Layer**: [lib/meditations.ts](lib/meditations.ts)
- `Meditation` type: guided meditations with Part A/B audio files
- `Practice` type: interactive practices (prostrations, mantras)
- Categories: "meditation" (main meditations), "ngondro" (preliminary practices)

### Key Components

**[components/meditation-player.tsx](components/meditation-player.tsx)** - Full-screen meditation session player
- Circular progress indicator for audio phases
- Timer display for silent meditation period
- Controls: play/pause (disabled during pause phase), stop
- Auto-transitions: Part A ’ silent pause ’ Part B ’ complete

**[components/prostration-counter.tsx](components/prostration-counter.tsx)** - Prostration tracking interface
- Counter with undo functionality
- Local storage persistence
- Statistics: daily averages, completion estimates (111,111 goal)

**[hooks/use-meditation-player.ts](hooks/use-meditation-player.ts)** - State machine for meditation flow
- Phases: idle ’ partA ’ pause ’ partB ’ complete
- Audio playback control with HTML5 Audio API
- Silent timer management with countdown
- Returns phase, isPlaying, pauseTimeRemaining, currentTime, duration

**[hooks/use-prostrations.ts](hooks/use-prostrations.ts)** - Prostration data management
- Local storage persistence (count + history)
- Entry tracking with timestamps and dates
- Statistics calculations: daily totals, averages, completion estimates

### Styling and UI

**Tailwind CSS 4**: PostCSS-based architecture
- CSS variables for theming in [app/globals.css](app/globals.css)
- Mobile-first responsive design
- Custom utility classes for Polish characters

**shadcn/ui Components**: Located in [components/ui/](components/ui/)
- New York variant styling
- Radix UI primitives for accessibility
- Customized with Tailwind CSS variables

**PWA Configuration**: [public/manifest.json](public/manifest.json)
- Adaptive icons for light/dark mode
- Standalone display mode
- Polish language support

### State Management

**Client-side state**: React hooks (useState, useCallback, useRef)
- Audio playback state in `useMeditationPlayer`
- Counter state in `useProstrations`
- UI state (modals, selections) in `page.tsx`

**Data persistence**:
- LocalStorage for prostration count and history
- Audio files served from `/audio/*.m4a`

### TypeScript Configuration

[tsconfig.json](tsconfig.json) settings:
- Path alias `@/*` maps to root
- Strict mode enabled
- Next.js plugin for type checking
- Target: ES6

## Important Patterns

### Audio State Machine
The meditation player follows a strict phase sequence managed by `useMeditationPlayer`:
1. User starts ’ play Part A audio
2. Part A ends ’ start silent timer
3. Timer completes ’ play Part B audio
4. Part B ends ’ mark complete

The pause/resume buttons are disabled during the silent meditation phase.

### Local Storage Schema
Prostrations use two localStorage keys:
- `diamond-way-prostrations`: Total count (number as string)
- `diamond-way-prostrations-history`: Array of ProstrationEntry objects with id, date (YYYY-MM-DD), amount, timestamp

### Component File Structure
Domain components in `components/`:
- Business logic components (meditation-player, prostration-counter)
- Presentation components (meditation-card, practice-card, duration-picker)

UI primitives in `components/ui/`:
- Generic shadcn/ui components
- No business logic

### Build Configuration

[next.config.mjs](next.config.mjs):
- TypeScript errors ignored in build (set to `ignoreBuildErrors: true`)
- Image optimization disabled for static export compatibility
