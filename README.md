# FileSure company search

Use Node 22.12+ or Node 24. From the extracted project folder run `npm ci`, then `npm run dev`. Open the local URL printed by Vite. Run `npm test` for the CSV search tests and `npm run build` to produce the static site in dist. Serve dist from the site root or a project subdirectory. For GitHub Pages, publish the contents of dist to the gh-pages branch and serve its root.

## Interview walkthrough

1. Type **Manthn Logistics**. Fuse.js finds close spellings. Choose Telangana and compare the two active companies by date, capital and CIN.
2. Try **Lotusfield Healthcare Pvt Ltd** after clearing filters. One current company ranks first, followed by two companies with that former name.
3. Paste **U63241UP2023PTC100000**. Change its last digit to 1 to demonstrate a failed exact lookup.
4. Bookmark a company and reload. Saved CINs persist in local storage on that browser when storage is available.

## How it works

- React loads public/companies.csv once. Papa Parse reads the seven fields. The original strings are preserved for display. Company type is inferred from PTC or PLC in the CIN.
- src/search.js normalizes case, punctuation and common abbreviations. Numeric input or any text containing digits uses literal CIN substring matching after removing spaces. The directory has fixed-length CINs, so a full CIN can only match exactly. The supplied names contain no digits.
- Name ranking prefers exact current, exact former, partial, then approximate matches. Every term must match within a single current or former name. For terms of four or more characters, Fuse.js searches a vocabulary of distinct words with a 0.29 threshold. Spelling suggestions can be imperfect. Verify identity using the full CIN.
- src/main.jsx filters and sorts the matches before showing ten per page. Use the year controls for inclusive ranges. src/Skyline.jsx draws the decorative illustration.
- All 600 records fit comfortably in the browser. The entire CSV is accessible to site visitors. For restricted data or a much larger directory, move access control, indexing and pagination to a server.

## Interview questions

**Why keep duplicates?** Different companies share names, even in the same state. The CIN uniquely identifies each record.

**Why avoid fuzzy CIN matching?** One changed digit can refer to another registration.

**How would you tune search?** Collect common queries with expected CINs, then measure whether those CINs appear near the top while unrelated searches stay empty.
