**You:**

companies.csv

okay so i have this assignment from filesure where i need to build a company search page using a csv file which they have provided and it has 601 rows which means it has 600 rows of data, the problem is ppl don't always remeber the exact rregistered name of the company.  
Now act as a professional and what you have to do is to make website using this csv file which i have provided to you, as we already discussed that ppl don't always remember the registered name so what i want you to do is to make a website in which if a user makes a spelling mistake, enters an old company name or searches name using a CIN, they should be able to right company what they are searching for.  
I also need filters like for state or company accordinly. Here's one more thing is that some of the companies might have very very similiar names so i want you to make sure you differentiate between so that user can i have clean expererince.  
I want the UI to look clean and professional, i want to have some fancy animation and overly done anything, again the website should be professional and clean and simple. It should work on desktop, laptop, tablet and mobie phone.  
Make sure to handle cases where someone enters something completely wrong or gets no results. Keep the simle and easy to understand as i need to explain during the interview. Don't unncessarily complicate the tech.  
So ya first of all go though the csv provided and tell me how would you approach the problem.  
Did you understand everything?

* * *

**ChatGPT:**

I’ll inspect the CSV first, then use examples from it to explain how I’d handle search, filters, and similar company names. I’ll hold off on building the site for now.

* * *

**ChatGPT:**

Yes, I understand the assignment. I've gone through your companies.csv file, and there are some interesting challenges in the dataset that we can use to make this project stand out during your FileSure interview.

My recommendation is to build a **smart company search engine with a clean, professional interface** that helps users identify the correct company even when they have incomplete or inaccurate information.

# 1. What I found in your CSV

I've analysed all 600 company records.

| Data | Findings |
| --- | --: |
| Total companies | 600 |
| Unique company names | 424 |
| Unique CINs | 600 |
| Companies with previous names | 90 |
| Company names appearing multiple times | 132 |
| States | 10 |
| Company statuses | 4 |
| Private companies (PTC) | 506 |
| Public companies (PLC) | 94 |

The CSV contains seven columns.

| Column | How we'll use it |
| --- | --- |
| company_number | CIN search and unique identification |
| name | Primary company search |
| old_name | Previous company name search |
| state | Filtering and differentiation |
| incorporated | Incorporation date and sorting |
| status | Status badges and filtering |
| paid_up_capital_inr | Company information and sorting |

## An important problem I discovered

Your dataset actually contains companies with **exactly identical registered names**, even within the same state.

For example, these are real records from your CSV.

**Manthan Logistics Private Limited**

| State | Incorporated | Status | CIN |
| --- | --- | --- | --- |
| Telangana | 1997 | Active | U16488TG1997PTC100685 |
| Karnataka | 1994 | Active | U41667KA1994PTC104110 |
| Maharashtra | 2012 | Amalgamated | U36240MH2012PTC125756 |
| Rajasthan | 2006 | Active | U10578RJ2006PTC147813 |
| Telangana | 2000 | Active | U98736TG2000PTC157129 |

Two companies even have the same name, state and status.

This is why we'll use **CIN as the unique identifier** and display enough information for users to distinguish between companies without opening every result.

I also discovered that some previous company names belong to multiple current companies. We'll handle that as well.

# 2. How the search functionality will work

We'll have a single intelligent search bar that supports multiple search methods automatically.

### A. Spelling mistakes — Fuzzy Search

We'll use a lightweight JavaScript library called **Fuse.js** to handle spelling mistakes.

These are examples of the intended behaviour.

| User searches | Expected result |
| --- | --- |
| Manthn Logistics | Manthan Logistics Private Limited |
| Chandka Textiles | Chandika Textiles Private Limited |
| Bluepek Infra | Bluepeak Infra India Limited |
| Kaveriya Tradng | Kaveriya Trading companies |

We'll configure a similarity threshold so that completely unrelated searches don't produce misleading results.

### B. Previous company name search

Suppose someone searches for:

Everline Foods Pvt Ltd

The website should display the current company from your CSV.

> **Quillon Agro India Private Limited**  
> Formerly known as Everline Foods Pvt Ltd  
> Matched previous name

This helps the user understand why a company with a completely different name appeared in their results.

### C. CIN search

Users can enter a complete CIN, such as U63241UP2023PTC100000, to find **Chandika Textiles Private Limited**.

We'll also support partial CIN searches, lowercase letters and accidental spaces.

For complete CIN searches, we'll require an exact match because suggesting the wrong company based on a mistyped identifier could be misleading.

### D. Search normalization

People write company names in different ways. We'll account for variations such as:

* Pvt Ltd and Private Limited
* Pvt. Ltd. and PVT LTD
* Uppercase and lowercase letters
* Extra spaces and punctuation
* Missing legal suffixes

Users should be able to search Manthan Logistics without remembering the full registered name.

### E. Search result ranking

Results will be ranked according to relevance.

| Priority | Match type |
| --- | --- |
| 1 | Exact CIN match |
| 2 | Exact registered name |
| 3 | Exact previous name |
| 4 | Partial name match |
| 5 | Fuzzy or spelling mistake match |

We'll highlight matching text and indicate when a result appears because of a previous name or approximate spelling.

# 3. Filters and sorting

I'd recommend keeping the most useful filters immediately accessible.

### Filters

* **State** — All 10 states from the CSV
* **Company status** — Active, Amalgamated, Strike Off, Under Liquidation
* **Company type** — Private Limited, Public Limited
* **Incorporation year** — Year range

### Sorting

* Most relevant (default during search)
* Company name A–Z
* Company name Z–A
* Newest incorporated
* Oldest incorporated
* Highest paid-up capital
* Lowest paid-up capital

Users will be able to combine filters, remove individual filters and clear everything with one click.

# 4. UI and UX approach

I would go for a **modern, minimal financial technology dashboard** with a professional appearance.

### Rough layout

Add to chat

┌────────────────────────────────────────────────────────────┐ │ FileSure Company Directory │ ├────────────────────────────────────────────────────────────┤ │ │ │ Find the right company │ │ Search by company name, previous name or CIN │ │ │ │ ┌────────────────────────────────────────────────┐ │ │ │ ⌕ Search companies... │ │ │ └────────────────────────────────────────────────┘ │ │ │ │ [ State ▾ ] [ Status ▾ ] [ Type ▾ ] [ Year ▾ ] Reset │ │ │ │ 5 companies found Sort by: Relevance ▾ │ │ │ │ ┌──────────────────────────────────────────────────────┐ │ │ │ Manthan Logistics Private Limited ● Active │ │ │ │ U16488TG1997PTC100685 Copy │ │ │ │ Telangana • 1997 • ₹4.29 Cr │ │ │ └──────────────────────────────────────────────────────┘ │ │ │ │ ┌──────────────────────────────────────────────────────┐ │ │ │ Manthan Logistics Private Limited ● Active │ │ │ │ U98736TG2000PTC157129 Copy │ │ │ │ Telangana • 2000 • ₹3.28 Cr │ │ │ └──────────────────────────────────────────────────────┘ │ │ │ │ ‹ 1 2 3 4 5 › │ └────────────────────────────────────────────────────────────┘

This is a structural wireframe. The actual website will be more polished.

### Design direction

* White and soft grey backgrounds
* Deep navy typography
* Professional blue accents
* Subtle borders and shadows
* Clean, readable fonts
* Consistent spacing
* Colour-coded status badges with text
* Indian currency formatting in lakhs and crores
* Copy CIN button
* Expandable company details
* Pagination with 10 results per page

### Animations

I'll keep the animations subtle and purposeful.

* Smooth search result transitions
* Gentle hover effects
* Animated filter dropdowns
* Smooth company detail expansion
* Copy confirmation animation
* Subtle loading skeletons when needed

No excessive animations, distracting backgrounds or unnecessary visual effects.

# 5. Handling incorrect searches and edge cases

This is something interviewers may specifically test.

| Scenario | Website behaviour |
| --- | --- |
| Empty search | Show all 600 companies with pagination |
| Spelling mistake | Show relevant approximate matches |
| Completely random input | Show a helpful no-results screen |
| Incorrect complete CIN | Explain that no matching CIN was found |
| Previous company name | Show current name with previous name |
| Identical company names | Display separate results with identifying details |
| Filters exclude all results | Suggest clearing filters |
| Only spaces entered | Treat as an empty search |
| Missing previous name | Hide the previous name section |
| CSV fails to load | Display an error with a retry option |

For example, if someone searches for xyzabc12345, they should see something like:

> **No companies found**
> 
> We couldn't find any companies matching “xyzabc12345”.
> 
> Try checking the spelling, using fewer keywords or searching by CIN.
> 
> **Clear search**    **Reset filters**

We should never force irrelevant results just because fuzzy search is enabled.

# 6. Responsive design

| Device | Experience |
| --- | --- |
| Desktop | Spacious results with horizontal filters |
| Laptop | Compact layout with the same functionality |
| Tablet | Responsive cards and wrapping filters |
| Mobile | Single-column results with a filter drawer |

The mobile experience will include touch-friendly buttons, readable CINs and no horizontal scrolling.

# 7. Technology stack

Since you need to explain this during an interview, I'd keep the implementation straightforward.

| Technology | Purpose |
| --- | --- |
| React | Building reusable UI components |
| Vite | Project setup and development |
| JavaScript | Search logic, filtering and sorting |
| CSS | Styling, responsiveness and animations |
| Papa Parse | Reading the CSV file |
| Fuse.js | Handling spelling mistakes |
| Lucide React | Professional icons |

**No backend or database is necessary for this assignment.**

With only 600 records, we can load the CSV once and perform all searches, filtering and sorting directly in the browser.

This keeps the application fast, easy to deploy and easy to explain.

### Proposed folder structure

Add to chat

filesure-company-search/ ├── public/ │ └── companies.csv ├── src/ │ ├── components/ │ │ ├── SearchBar.jsx │ │ ├── Filters.jsx │ │ ├── CompanyCard.jsx │ │ ├── Pagination.jsx │ │ └── EmptyState.jsx │ ├── utils/ │ │ ├── search.js │ │ └── formatters.js │ ├── App.jsx │ ├── App.css │ └── main.jsx ├── package.json └── README.md

# 8. How you can explain it during the interview

You should be able to explain the entire project in simple terms.

> I analysed the dataset and discovered that multiple companies share identical registered names. I used CIN as the unique identifier to prevent ambiguity.
> 
> I implemented search normalization to handle common abbreviations and formatting differences, along with fuzzy search to tolerate spelling mistakes. I also included previous company names in the search index so users can find renamed companies.
> 
> Since the dataset contains only 600 records, I chose client-side searching and filtering to keep the architecture simple and efficient.

That demonstrates data analysis, problem-solving, technical decision-making and user experience considerations.

---

# 9. My implementation plan

Once we start building, I'll follow this order.

* [x] Analyse the CSV and identify data challenges
    
    Analyse the CSV and identify data challenges
* [x] Plan the search algorithm and ranking
    
    Plan the search algorithm and ranking
* [x] Decide the technology stack
    
    Decide the technology stack
* [ ] Build the professional responsive interface
    
    Build the professional responsive interface
* [ ] Implement CSV parsing and search functionality
    
    Implement CSV parsing and search functionality
* [ ] Implement filters, sorting and pagination
    
    Implement filters, sorting and pagination
* [ ] Handle duplicate names and previous names
    
    Handle duplicate names and previous names
* [ ] Add subtle animations and empty states
    
    Add subtle animations and empty states
* [ ] Test search accuracy and responsive layouts
    
    Test search accuracy and responsive layouts
* [ ] Prepare a README with setup instructions
    
    Prepare a README with setup instructions
* [ ] Prepare interview questions and explanations
    
    Prepare interview questions and explanations

**My main recommendation is to focus on search accuracy, company identification and user experience.** Those are the three areas where this assignment can genuinely stand out.

I've completed the analysis and planning stage as requested. I haven't started coding yet.

* * *

**You:**

okay cool you can start building

* * *

**ChatGPT:**

I’ll build the React app using the CSV, then test search accuracy and responsive layouts. I’m using the Cloud Runtime skill to check the workspace and preview setup.

* * *

**ChatGPT:**

The search logic now checks current and former names separately and keeps every matching CIN. I’m building the results view so users can compare state, incorporation date, status, and capital without opening each company.

* * *

**ChatGPT:**

The main interactions are in place, including filters, company details, and bookmarks stored in the browser. I’ll finish the responsive styling and check how the page handles long names and multiple matches on small screens.

* * *

**ChatGPT:**

The production build succeeds. I’ll now check the page in Chromium and test the CSV examples, including the two Telangana companies with the same name and status.

* * *

**ChatGPT:**

All 600 CINs and every recorded current and former name passed the search tests. Chromium also passed the filter, bookmark, pagination, and no-results checks. I’ll package the source and set up a private preview that restarts when the Cloud workspace wakes.

* * *

**ChatGPT:**

I've built your **FileSure Company Search website** using all 600 companies from your CSV.

### [Open the website ↗](https://422ab6e5bc008191b51f80699bc1a6e5--3000--preview.chatgpt.site/)

### What's implemented

* Smart search with spelling mistake tolerance
* Current and previous company name search
* Full and partial CIN search
* State, status, company type and incorporation year filters
* Sorting and pagination
* Company details and CIN copying
* Saved companies
* Helpful no-results screens
* Responsive design with subtle animations

### Try these searches

| Search | What to expect |
| --- | --- |
| Manthn Logistics | Spelling mistake tolerance |
| Everline Foods | Previous company name matching |
| U63241UP2023PTC100000 | Exact CIN lookup |
| Manthan Logistics | Multiple similar companies |
| xyzabc12345 | No-results screen |

### Testing completed

All five automated test suites passed, including verification of every CIN and recorded company name. I also tested the interface in Chromium across six screen widths, from 320px to 1366px.

### Project files

* Download complete source code (.zip) (/workspace/filesure.zip)
* README and interview preparation guide (/workspace/filesure/README.md)

The project uses React, Vite, JavaScript, CSS, Fuse.js and Papa Parse. Everything runs in the browser, keeping it straightforward to explain during your interview.

The preview is private to your Cloud workspace. It hasn't been published publicly.

Web preview

Open

* * *

**You:**

okay it is showing i don't have access to the portal can you fix that issue

* * *

**ChatGPT:**

I’ll check the preview permissions and verify the app is running. If the portal still blocks access, I’ll also give you a version you can open directly in your browser.

* * *

**ChatGPT:**

The website is running correctly, but the Cloud portal is restricting access. I can't change its account permissions directly.

I've created a standalone version that works without the portal.

**Download FileSure Website (./FileSure.html)**

1. Download the HTML file.
2. Double-click it to open it in Chrome or Edge.

All 600 companies, search functionality, filters and styling are included. No installation, login or internet connection is required.

I've tested the standalone version with network access disabled.

Download the complete source code (/workspace/filesure.zip)

* * *

**You:**

okay instead what i want you to is to push it to my github make the repo public and host the website in vercel, netlify or github pages

* * *

**ChatGPT:**

I’ll check your GitHub connection and prepare the app for GitHub Pages. The public repository and website will include all 600 records in the CSV.

* * *

**ChatGPT:**

The GitHub connector doesn’t support creating repositories, and GitHub denied the CLI’s first creation request. I’ll check the REST API and use the Cloud Desktop skill to see whether GitHub is available through the browser.

* * *

**ChatGPT:**

GitHub denied repository creation for the connected integration (403). Can you create an empty public repository named filesure-company-search under GeekyGotShrinkkked, without a README, license, or .gitignore, then tell me when it’s ready? 6:45 PM

* * *

**ChatGPT:**

The production build passed the browser tests under /filesure-company-search/, the path GitHub Pages will use. I’ll use the plugin management skill to check whether Netlify or Vercel can host it while repository creation is pending.

* * *

**ChatGPT:**

Your project is ready for GitHub Pages. All tests passed, but GitHub denied repository creation with a **403 permission error**.

I need you to complete one step.

1. Open [Create GitHub Repository](https://github.com/new).
2. Repository name: filesure-company-search
3. Select **Public**.
4. Leave README, .gitignore and license unchecked.
5. Click **Create repository**.

Then send me the repository link. I'll push the code, configure hosting and verify the live website.

You don't need to upload any files yourself.

* * *

**You:**

okay i made the repo and here is the setup link  
[https://github.com/GeekyGotShrinkkked/filesure-company-search.git](https://github.com/GeekyGotShrinkkked/filesure-company-search.git)

* * *

**ChatGPT:**

I’ll verify the repository, push the source and production build, then check whether GitHub Pages serves the app publicly.

* * *

**ChatGPT:**

Both branches are public. GitHub started the Pages deployment automatically when I pushed gh-pages. I’ll wait for it to finish, then check the live site and compare its CSV with your original file.

* * *

**ChatGPT:**

Your website is now **live and publicly accessible!** 🎉

* **[Live Website](https://geekygotshrinkkked.github.io/filesure-company-search/)**
* **[GitHub Repository](https://github.com/GeekyGotShrinkkked/filesure-company-search)**

### Deployment status

| Task | Status |
| --- | --- |
| Source code pushed | ✅ |
| Public repository | ✅ |
| GitHub Pages deployment | ✅ |
| All 600 company records verified | ✅ |
| Automated tests | ✅ |
| README documentation | ✅ |

I verified the deployed files and tested the downloaded production build locally. Direct browser testing of the live URL encountered a certificate issue in my environment.

You can now share both links with FileSure for your assignment submission.