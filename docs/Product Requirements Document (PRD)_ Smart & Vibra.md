<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# Product Requirements Document (PRD): Smart \& Vibrant Tambola Website

## Executive Summary

This PRD outlines the development of an exceptional web-based Tambola (Housie) application designed to excel in the Vibe Coding challenge. Drawing from the core requirements, we'll elevate the project with creative innovations, stunning animations, and unique features to create a standout, immersive experience. The goal is to build not just a functional tool but a vibrant, engaging platform that feels like a lively game night, incorporating cultural flair from Indian Tambola traditions while adding modern twists. By thinking beyond basics—infusing AI-driven personalization, multiplayer interactions, and sensory enhancements—we aim to maximize scores across all judging criteria, targeting the full 115 marks.[^1]

## Project Objectives

- Deliver all must-have core features with flawless execution (25 marks).
- Create a highly animated, interactive UI that captivates users (25 marks).
- Implement the specified additional unique feature with enhancements for natural, engaging audio (25 marks).
- Introduce bonus features that are innovative and user-centric, pushing boundaries creatively (15 marks).
- Ensure a polished submission with a compelling 2-minute demo video and clean GitHub repo (25 marks).
- Overall: Craft the most unique, best-working web app by reimagining Tambola as an AI-assisted, social, and visually explosive experience, differentiating from standard implementations.

## Target Audience and Use Cases

- **Primary Users**: Participants in online Tambola games, event organizers, and casual players in India (e.g., family gatherings in Telangana regions like Kamkole, where Tambola is popular).
- **Use Cases**:
    - Generating and printing tickets for group play.
    - Hosting virtual game sessions with real-time number calling and announcements.
    - Solo practice modes for learning Tambola rules.
    - Multiplayer lobbies for remote friends, with chat and win celebrations.

To differentiate: Instead of a static generator, we'll make it a dynamic "Tambola Party Hub" with themed rooms (e.g., Bollywood, Festival Vibes) to evoke cultural excitement.[^1]

## Core Features

These form the foundation, implemented with precision and creative flair.

### 1. Tambola Ticket Generator

- Generate standard 9x3 grid tickets with numbers 1-90.[^1]
- Rules: Each row has exactly 5 numbers and 4 blanks; columns follow strict ranges (Col 1: 1-10, Col 2: 11-20, ..., Col 9: 81-90).[^1]
- Option to generate multiple tickets (e.g., 6 per sheet) for bulk printing or digital sharing.
- **Creative Twist**: AI-powered "Smart Ticket Customization"—users input preferences (e.g., "lucky numbers" or themes), and an AI algorithm (using simple ML like random forest for distribution) generates personalized tickets that feel unique, avoiding generic randomness. Include export to PDF with vibrant designs.

### 2. Random Number Picker

- Randomly select numbers from 1-90 without repetition.[^1]
- Display the current number prominently with visual feedback (e.g., glowing effects).
- Maintain a sorted history of called numbers, searchable and filterable.
- **Creative Twist**: Integrate a "Vibe Meter" that adjusts pick speed based on game pace—slow for suspense, fast for energy bursts. Use Web Workers for smooth, non-blocking randomization.

### 3. Animated \& Interactive User Interface

- Animations for ticket reveal (e.g., cards flipping in 3D), number pop-ups (exploding confetti), and win conditions (fireworks and cheers).[^1]
- Responsive design for desktop and mobile, with touch-friendly interactions.
- **Creative Twist**: Go beyond basics with a "Neon Glow" theme—numbers pulse with LED-like animations using CSS keyframes and GSAP library. Add haptic feedback on mobile via Vibration API for number picks, making it feel alive. Interactive elements include drag-to-mark numbers on digital tickets, with auto-win detection.

## Additional Unique Feature: Voice Announcement

- When a number is picked, announce it aloud (e.g., "fifty-five") using Web Speech API for free, browser-based synthesis, or ElevenLabs API for ultra-natural voices.[^1]
- **Creative Enhancement**: "Polyglot Caller"—support multiple languages (English, Hindi, Telugu) with cultural slang (e.g., "Pachpan" in Hindi for 55, or fun rhymes like "Two Fat Ladies" for 88, adapted for Indian audiences). Use AI to generate dynamic commentary (e.g., "Ooh, that's a hot one!" via integrated ChatGPT prompts) for added personality. Include text-to-speech subtitles for accessibility, syncing with animations for a multi-sensory experience.

## Bonus Features for Innovation (Aiming for 15 Marks)

To stand out, we'll introduce thoughtful, non-obvious additions that elevate the app without overcomplicating. These are "second thoughts"—ideas refined beyond initial concepts like basic multiplayer, focusing on creativity and usability.

- **AI Game Master Mode**: An intelligent host powered by Gemini or ChatGPT that not only calls numbers but suggests game variations (e.g., "Quick Fire Round" with faster picks) and detects potential wins in real-time, whispering hints to players. This uses simple API calls for pattern recognition on tickets.[^1]
- **Multiplayer Sync with Real-Time Collaboration**: WebSocket-based rooms (using Socket.io) where hosts share number picks instantly, and players mark tickets collaboratively. Add video chat integration via WebRTC for a virtual party feel, with animated avatars dancing on wins.
- **Themed Visual Overlays and Soundscapes**: Users select themes (e.g., Diwali fireworks, Holi colors) that change backgrounds, animations, and sound effects. For example, number pops could trigger festival music snippets, synced with voice announcements.
- **Analytics Dashboard**: Post-game stats like "Fastest Claim" or "Luckiest Player," visualized in interactive charts (using Chart.js). This adds replay value and shares via social links.
- **Accessibility Boost**: Beyond voice, include high-contrast modes, screen reader compatibility, and gesture controls—ensuring inclusivity for all users.

These bonuses are designed to be modular, implementable in phases, and tied to the core for seamless integration.

## Technical Requirements

- **Frontend**: HTML5, CSS3 (with Tailwind for rapid styling), JavaScript (React.js for state management and reusability).
- **Backend (if needed for multiplayer)**: Node.js with Express for real-time features; Firebase for quick setup.
- **APIs and Libraries**:
    - Web Speech API or ElevenLabs for voice.[^1]
    - GSAP or Framer Motion for advanced animations.
    - AI integrations: Claude, ChatGPT, or Gemini for smart features.[^1]
    - No heavy dependencies to keep it lightweight.
- **Performance**: Ensure 60fps animations, lazy loading for tickets, and offline support via Service Workers for number history.
- **Security**: Sanitize inputs, use HTTPS, and avoid storing sensitive data.
- **Testing**: Unit tests for ticket validation, end-to-end for UI flows using Jest and Cypress.

## UI/UX Design Principles

- **Vibrant Aesthetic**: Bold colors (neons, gradients) inspired by Indian festivals—think pinks, golds, and blues for a "vibrant" feel.[^1]
- **Intuitive Flow**: Homepage with quick-start buttons (Generate Tickets, Start Game). Progressive disclosure for advanced options.
- **Animations Breakdown**:
    - Ticket Reveal: Fade-in with bounce (using spring physics).
    - Number Pop-up: Scale up with particle effects.
    - Win Animation: Full-screen explosion with sound and voice cheer.
- **Accessibility**: ARIA labels, keyboard navigation, and color-blind modes.
- **Mobile Optimization**: Vertical layouts for ticket viewing, swipe gestures for marking.

## Implementation Plan

- **Phase 1: Core Setup (Days 1-2)**: Build ticket generator and number picker with basic UI.
- **Phase 2: Animations and Voice (Days 3-4)**: Integrate GSAP and Web Speech API, test on multiple browsers.
- **Phase 3: Unique and Bonus Features (Days 5-6)**: Add AI elements, multiplayer, and themes.
- **Phase 4: Polish and Testing (Day 7)**: Optimize, add analytics, run cross-device tests.
- **Tools**: Use GitHub for version control; leverage AI tools from the provided list for code assistance.[^1]
- **Risks and Mitigations**: Browser compatibility for Speech API—fallback to text display. Keep scope tight to avoid bugs.

## Submission Strategy

- **Video Demo**: 2-minute screen recording showcasing: Ticket generation (with customization), number picking with voice and animations, multiplayer demo, and bonus features. Narrate enthusiastically to highlight uniqueness.
- **GitHub Repo**: Clean structure with README.md explaining setup, features, and credits. Include deployable version (e.g., via Vercel).
- **Maximizing Marks**: Emphasize creativity in video (e.g., "Watch how AI turns Tambola into a smart party!").

This PRD positions the project as the pinnacle of innovation—creative, functional, and fun—ensuring it outshines competitors in the challenge.

<div style="text-align: center">⁂</div>

[^1]: Problem_Statement.pdf
