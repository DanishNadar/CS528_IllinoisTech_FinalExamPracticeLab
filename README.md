# CS 528 Practice Lab

Practice exams for the CS 528 (Data Privacy & Security) final at Illinois Tech. The app contains Assignment 3 exactly as given, six mock finals, a question bank, and 36 problem types that can be generated with new numbers.

The mock finals were written from the course slides and assignments. They are not past exams, and their 12/20/68 point split is a practice choice.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```
npm install
npm run dev
```

Open the address it prints, usually http://localhost:5173.

## Put it online with Vercel

With the command line, run this in the project folder and accept the defaults:

```
npx vercel --prod
```

Or push the folder to a GitHub repository, choose **Add New > Project** on vercel.com, and import it. The settings are already in `vercel.json`.

## Your progress

Progress is stored in the browser you use. It survives refreshing and closing, but it does not follow you to another browser, device or web address. To move it, use **Export backup** and **Import backup** on the Progress page.

## Other commands

| Command | What it does |
|---|---|
| `npm test` | Recomputes every calculation and checks grading, totals, drills and saved progress |
| `npm run build` | Checks the types and writes the production site to `dist` |
| `npm run preview` | Serves the production build locally |

## Add or change questions

All course content is in `src/content`, separate from the interface.

| Folder or file | Contents |
|---|---|
| `exams/` | Assignment 3 and the six mocks |
| `bank/` | Extra questions, lecture examples and proofs |
| `families/` | Problem types that work for any valid numbers |
| `corrections.ts` | Differences between the slides and the checked answers |
| `catalog.ts` | Topics, source documents and their page counts |

To add a true/false or multiple choice question, copy one in `bank/concepts.ts` and give it a new ID. References such as `ch8:26-27` are PDF page numbers, not printed slide numbers. Run `npm test` afterward. It reports duplicate IDs, broken math and page numbers that do not exist.
