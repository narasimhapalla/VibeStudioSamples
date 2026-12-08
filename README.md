# Hello World App

A simple, friendly "Hello World" application built with Vite, React, TypeScript, and Tailwind CSS. Click the button to cycle through greetings in multiple languages.

## Features

- Animated waving-hand hero with a rotating multilingual greeting
- "Say Hello in another language" button that cycles through 6 languages
- Click counter showing how many times you've been greeted
- Fully responsive, modern UI styled entirely with Tailwind CSS utility classes

## Project Structure

```
project/
├── index.html            # App entry HTML (Vite root)
├── public/
│   └── favicon.svg       # App icon
├── src/
│   ├── main.tsx          # React entry point
│   ├── App.tsx           # Main Hello World component
│   ├── index.css         # Tailwind imports + small custom animations
│   └── vite-env.d.ts      # Vite client type reference
├── vite.config.ts        # Vite configuration (deployment-ready)
├── tailwind.config.js    # Tailwind CSS configuration
├── postcss.config.js     # PostCSS configuration (Tailwind + Autoprefixer)
├── tsconfig.json         # TypeScript configuration
└── package.json
```

## Setup & Installation

Dependencies are installed automatically by the platform after scaffolding. If you need to install manually:

```bash
npm install
```

## Running the App

Start the Vite dev server:

```bash
npm run dev
```

## Building for Production

```bash
npm run build
```

The optimized output is written to the `dist/` directory. You can preview the production build locally with:

```bash
npm run preview
```

## High-Level Design

This is a purely client-side, stateless application — there is no backend, API, or database. All state (the current greeting index and click counter) lives in React's `useState` within `App.tsx`. Styling is done exclusively with Tailwind CSS utility classes, including responsive (`sm:`), hover, and focus-state variants for a polished, interactive feel.

## Usage

1. Open the app in your browser.
2. Read the greeting displayed in the current language.
3. Click **"Say Hello in another language"** to cycle to the next greeting.
4. The counter below the button tracks how many greetings you've seen.
