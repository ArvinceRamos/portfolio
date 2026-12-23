export type Shot = { src: string; alt: string; width: number; height: number; caption: string };

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  kind: string;
  period: string;
  year: string;
  role: string;
  status: string;
  highlights: string[];
  tags: string[];
  image: { src: string; alt: string };
  links: { live?: string; code?: string };
  /** Short notes shown under the buttons on the write-up, e.g. how to try the demo. */
  tryIt?: string[];
  caseStudy: {
    why: string;
    what: string[];
    /** Extra pictures shown under "What it does". */
    shots?: Shot[];
    how: string[];
    hard: { title: string; body: string; shot?: Shot }[];
    ai: string;
    issues: string[];
    /** What I plan to do next, shown under the known issues. */
    next?: string;
  };
};

export type OtherWork = {
  title: string;
  org: string;
  period: string;
  role: string;
  summary: string;
  points: string[];
  tags: string[];
  image?: { src: string; alt: string };
  isPrivate?: boolean;
};

export const projects: Project[] = [
  {
    slug: "marketplace",
    title: "Marketplace",
    tagline:
      "A buy-and-sell demo for the Philippines with listings, chat, offers and a test-mode checkout. Try it as a buyer, seller or moderator with one click.",
    kind: "Personal project",
    period: "Oct – Dec 2026",
    year: "2026",
    role: "Solo developer",
    status: "Live · demo, no real money",
    highlights: [
      "Sellers accept every order, and a refund is automatic if they don't answer",
      "431 tests in CI, including a real browser that buys and sells",
      "24 Postgres tables, all with row-level security",
    ],
    tags: ["Next.js", "TypeScript", "FastAPI", "Python", "PostgreSQL", "Supabase", "Docker", "Playwright"],
    image: {
      src: "/images/projects/marketplace-home.webp",
      alt: "Marketplace home page with a portfolio demo banner, category filters and recently listed items",
    },
    links: {
      live: "https://marketplace-rust-six.vercel.app/",
      code: "https://github.com/ArvinceRamos/marketplace",
    },
    tryIt: [
      "No sign-up needed. Open the live site, choose \"Try a demo account\", and enter as a buyer, a seller or a moderator. Everything is fictional and no real money moves.",
      "The first visit can take about a minute, because the API sleeps when nobody is using it.",
    ],
    caseStudy: {
      why: "I wanted to build something with money rules in it, where a small bug could cost someone. A marketplace has listings, chat, offers, orders, refunds and disputes, and each of those has edge cases. I used the public features of Carousell PH as a guide. No code, branding or content was copied.",
      what: [
        "Sellers accept or decline every order, and can see the buyer's record first. An item stays listed until the seller accepts or a payment goes through, and the buyer is refunded in full if the seller declines or doesn't answer in 24 hours.",
        "A test-mode checkout with a wallet, courier tracking, cash on delivery and a 6-digit handover code for meetups. No real money moves.",
        "Sellers list new or secondhand items with photos.",
        "Buyers search, filter, follow sellers, chat and make offers.",
        "Reviews, disputes and automatic refunds when someone doesn't answer.",
        "An admin side with a reports queue, hidden listings, restricted users and an audit log.",
        "One-click demo accounts for a buyer, a seller and a moderator.",
      ],
      how: [
        "The frontend is Next.js 16 with React 19. The API is FastAPI on Python 3.13, talking to Supabase Postgres through SQLAlchemy (async) and asyncpg.",
        "The browser signs in with Supabase Auth. The API checks the JWT itself: only allowed algorithms, plus aud, iss and exp. The user ID comes only from the verified token, never from the request body.",
        "Each request runs in one database transaction under the caller's role (signed-in user, guest or webhook). The API's own database user has no table rights, so Postgres row-level security still blocks access if my Python code has a bug.",
        "Money and order logic lives in about 80 SECURITY DEFINER SQL functions. Amounts are stored as whole centavos.",
        "Uploaded photos are checked, resized to WebP and stripped of EXIF data, so a phone's GPS tag can't leak where a seller lives.",
        "The API ships as a Docker image that runs as a non-root user.",
        "Photos can only be uploaded through the API. It approves each exact file path moments before the upload, and storage refuses everything else.",
        "GitHub Actions runs on every pull request: linting, type checks, backend and frontend tests, a Docker build, a check for leaked secrets, and Playwright tests that use the whole app in a real browser.",
      ],
      hard: [
        {
          title: "Pressing Buy shouldn't be enough",
          body: "At first, pressing Buy reserved the item right away. Nobody asked the seller, so anyone could take items off the market without paying. I looked at how Vinted, eBay, Carousell and Shopee handle it and changed the flow. A cash order is now a request, and the item stays listed until the seller accepts. An online order holds the item only after payment, and the buyer is refunded in full if the seller declines or doesn't answer in 24 hours. Buyers can have three open requests at a time, and backing out on three different sellers in 30 days pauses cash orders for that buyer.",
          shot: {
            src: "/images/projects/marketplace-seller-request.webp",
            alt: "A seller's order page showing the buyer's record and buttons to accept or decline",
            width: 1600,
            height: 1000,
            caption: "What a seller sees before accepting. The buyer is fictional.",
          },
        },
        {
          title: "Two people paying at the same moment",
          body: "Each item is one of a kind, so two buyers can pay for the same thing within the same second. The first payment locks the listing and wins. The second one is refunded, and the ledger records both steps. Every function takes its locks in the same order, so the two can't block each other forever. A unique index in Postgres is the backup if my code is ever wrong. The tests run real payments in parallel to prove it.",
        },
        {
          title: "The bug my tests found",
          body: "I added browser tests that click through the site like a visitor. On the first run they caught a bug that was already live: a guest who pressed Buy and logged in stayed stuck on the login page. The login had worked, but the router remembered that the checkout sends guests to log in. Hundreds of other tests had missed it, because none of them used the whole app at once.",
        },
        {
          title: "Keeping the ledger honest",
          body: "Every peso that moves has to come from somewhere. The ledger is append-only, and a deferred trigger checks that each transaction adds up to zero before it commits. If it doesn't balance, Postgres rejects the whole thing.",
        },
        {
          title: "Webhooks that could be faked or replayed",
          body: "The fake payment and courier providers send signed webhooks. The API checks an HMAC over a timestamp with a constant-time compare, rejects anything older than 5 minutes and ignores event IDs it has already seen. A real provider could plug in behind the same interface later.",
        },
        {
          title: "Auditing my own app",
          body: "Near the end I went through the app looking for ways to cheat it: money loopholes and permission holes. I wrote the findings down, fixed them in the next phase and added a test for each fix. One item, fake reviews from several accounts, is only partly fixed.",
        },
      ],
      ai: "I built this over 21 phases with Claude Code. The idea and the decisions were mine, and Claude Code did the heavy coding so I could work faster. The repo has a CLAUDE.md file with the rules I gave it. The order flow is a good example. I noticed while trying the site that a buyer could take an item without the seller agreeing, and I asked why. The AI researched how other marketplaces do it and proposed a plan. I approved it, and we built and tested it together.",
      issues: [
        "Payments and couriers are simulated, and it will stay a demo. This is not a real payment system.",
        "Order deadlines run every 5 minutes, but only while the API is awake. When the free server sleeps, they wait.",
        "Buyer limits are per account, so someone with several accounts could get around them. Sign-ups are closed on the live demo for now.",
        "Demo accounts are shared, so visitors can see each other's changes until I reset them by hand.",
        "Rate limits live in memory and reset when the API restarts.",
        "Chat polls every 10 seconds instead of using realtime. No email or push notifications.",
        "The Content Security Policy still allows inline scripts.",
        "It runs on free plans: no automatic database backups, and the first visit after a quiet period can take about a minute.",
        "Browser tests cover buying, but not shipping, disputes, chat or photo uploads, and they only use Chrome.",
        "The git history doesn't show the first 15 phases. Those 18 commits have almost the same timestamp. Later phases were committed as they were finished.",
      ],
      next: "Small fixes first: a newer Node version, search that handles typos and a proper 404 for missing pages. After that, browser tests for shipping, disputes and chat.",
    },
  },
  {
    slug: "rvfit",
    title: "RvFit",
    tagline:
      "A fitness app for beginners. Get a calorie and macro estimate, log and plan meals, follow a workout plan and see if it's working.",
    kind: "Personal project",
    period: "Oct – Dec 2026",
    year: "2026",
    role: "Solo developer",
    status: "Website live · mobile app in progress",
    highlights: [
      "1,159 unit tests and 61 browser tests",
      "14 Postgres tables, all with row-level security",
      "Mobile app built with React Native (Expo)",
    ],
    tags: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
      "Vitest",
      "Playwright",
      "three.js",
      "React Native (Expo)",
    ],
    image: {
      src: "/images/projects/rvfit-today.webp",
      alt: "RvFit Today page with calories left, today's meals and the next workout",
    },
    links: {
      live: "https://rv-fit.vercel.app/",
      code: "https://github.com/ArvinceRamos/RvFit",
    },
    caseStudy: {
      why: "I wanted a project where the details matter: numbers people act on, personal data that has to stay private, and enough logic that I needed real tests. A beginner fitness app had all of that.",
      what: [
        "Anyone can enter age, weight, height, activity and goal to get a calorie and macro estimate, before signing up.",
        "After a free sign-up the estimate is kept, and the Today page shows what you have left to eat and your next workout.",
        "Log meals from 260 foods built from USDA FoodData Central, or add your own foods. Meals you eat often can be logged again with one tap.",
        "Plan up to 7 days of meals around your target. Foods you avoid, or that match the allergens you saved, are left out.",
        "Follow a beginner or intermediate workout plan, 2 to 6 days a week, with a gym, dumbbells or no equipment. You can swap exercises.",
        "After a workout you see what went up since last time.",
        "Log your weight and see it on a chart. Steps and sleep are optional and show a 7-day average.",
        "A check-in compares your weight trend with your goal and suggests small changes.",
        "You can delete your account and all your data yourself.",
        "A mobile app has the same features: Today, meals, workouts and progress. It's for Android first and isn't in a store yet.",
      ],
      shots: [
        {
          src: "/images/projects/rvfit-progress.webp",
          alt: "RvFit Progress page with a weight chart and a weigh-in form",
          width: 2560,
          height: 1600,
          caption: "The Progress page on the website, with made-up test data.",
        },
        {
          src: "/images/projects/rvfit-workout-done.webp",
          alt: "RvFit screen after a workout, showing 9 sets done and a squat up by 2.5 kg",
          width: 2560,
          height: 1600,
          caption: "After a workout, you see what went up since last time.",
        },
      ],
      how: [
        "Next.js 16 App Router. Server components and server actions talk to Supabase.",
        "All 14 tables have row-level security, so people can only read and change their own data (the shared food catalog is read-only). The anon role can't read user data.",
        "Saves that touch several rows go through Postgres functions like save_meal_plan and save_workout_log, so they succeed or fail as one.",
        "The service-role key is server-only and used for one thing: deleting your own account.",
        "The calculator, meal planner, progression and check-in are plain TypeScript modules, which made them easy to test.",
        "There is also a phone app (Expo, React Native). It uses the same database and the same TypeScript modules, so both give the same numbers.",
        "GitHub Actions runs four jobs on every push: the website's checks, the phone app's checks, database tests and browser tests.",
      ],
      hard: [
        {
          title: "A check-in that can't push people too far",
          body: "Body weight jumps around from day to day, so comparing two weigh-ins tells you very little. The check-in skips the first week after a new target, then fits a line through your recent weigh-ins. It needs weigh-ins on at least 8 days, over at least 2 weeks. If the data is too noisy, it says so instead of guessing. It won't suggest going below a calorie floor (1,500 kcal for men, 1,200 for women). It won't suggest eating less if you've barely logged your food. It only suggests: your target changes when you accept it.",
        },
        {
          title: "Keeping a guest's estimate after sign-up",
          body: "You can use the calculator before you have an account. When you sign up, that draft is saved to your profile. The first version could save stale or duplicate drafts, and fixing that handoff took a few tries.",
        },
        {
          title: "Locking down the database",
          body: "I did a security pass that removed the anon role's default table grants and added checks to existing tables. I used NOT VALID constraints so old rows wouldn't break the migration, while new rows still get checked.",
        },
        {
          title: "One set of rules for the website and the phone app",
          body: "I didn't want two copies of the calorie rules that could drift apart. The phone app imports the website's own modules, and the code that saves meals, workouts and targets exists once. The phone can also talk to the database directly, so the important limits are checked there too, not only in the app.",
        },
        {
          title: "Updating a live database",
          body: "The December redesign needed five database changes on a site that was already live. They were first tried on a local copy of the live structure with a test user, and the old version's database tests were run on the new structure. Then the live data was backed up, the changes were applied, and the row counts were compared before and after. No user rows were lost.",
        },
      ],
      ai: "The idea and the decisions were mine. Claude Code did the heavy coding so I could work faster. The repo has written rules for it to follow, and tests the code has to pass.",
      issues: [
        "The calorie numbers are estimates from standard formulas, not medical advice. The formula settings are marked as placeholders until someone qualified reviews them.",
        "The Privacy and Terms pages are still drafts.",
        "I haven't watched real beginners use it yet. The test plan is written, but nobody has run it.",
        "The phone app can't be downloaded yet. It was tested on an Android emulator, and the latest build (1.0.2, November 2026) still has the old design. The code is made for iPhone too, but it has never been built or run on one.",
        "The database limits how much one account can save per day, but there is no limit on how fast requests can come in.",
        "It hasn't been tested with a real screen reader. Automatic accessibility checks run on every page.",
      ],
    },
  },
  {
    slug: "travelmate-ai",
    title: "TravelMate AI",
    tagline:
      "Chat with an AI to get a day-by-day travel itinerary, then save it and see every stop on a map with the route.",
    kind: "Capstone · University of Cebu",
    period: "Feb – May 2026",
    year: "2026",
    role: "Project manager and only developer",
    status: "Live",
    highlights: [
      "One interface for 4 AI providers",
      "Runs on free services only",
      "93 tests (50 backend, 43 web)",
    ],
    tags: ["React", "Vite", "Node.js", "Express", "Firebase", "Gemini", "Leaflet", "OpenStreetMap", "React Native (Expo)", "TypeScript"],
    image: {
      src: "/images/projects/travelmate-home.webp",
      alt: "TravelMate AI home screen with six trip ideas and a chat box with microphone and voice buttons",
    },
    links: {
      live: "https://travelmate-ai-psi.vercel.app/",
      code: "https://github.com/ArvinceRamos/travelmate-ai",
    },
    caseStudy: {
      why: "This was my capstone at the University of Cebu. I was the project manager and the only developer. The idea: instead of jumping between search and map apps, you tell the assistant where you want to go and it builds the plan.",
      what: [
        "Chat with the assistant. It asks a few questions first (dates, who's going, budget), then writes a day-by-day itinerary with an estimated budget.",
        "Save the itinerary and see its stops and route on an interactive map. If a place isn't on the map, tap to place the pin yourself.",
        "Get reminders for timed stops, in the app and as push notifications.",
        "Talk to it and have it read answers out loud, using the browser's Web Speech API.",
        "Sign in with email or Google, and add a profile photo.",
      ],
      shots: [
        {
          src: "/images/projects/travelmate-itinerary.webp",
          alt: "TravelMate AI saved itinerary for three days in Manila, with times, places and notes for each stop",
          width: 1478,
          height: 834,
          caption: "A saved three-day Manila itinerary.",
        },
        {
          src: "/images/projects/travelmate-map.webp",
          alt: "TravelMate AI map of Manila with numbered stops joined by a route",
          width: 1638,
          height: 825,
          caption: "The same trip on the map, with its stops and route.",
        },
      ],
      how: [
        "React 18 and Vite on the frontend, with Leaflet for maps. AI replies are rendered as Markdown and cleaned with DOMPurify.",
        "An Express API that runs as a Vercel serverless function. I first wrote it for Firebase Cloud Functions.",
        "Firebase Auth, plus Firestore rules so you can only read your own itineraries and chats.",
        "One provider layer for Gemini, OpenAI, Groq and a local Ollama model, with a fallback model, retries and friendly error messages. It runs on Gemini's free tier now.",
        "Places and routes come from free services built on OpenStreetMap: Nominatim, Photon and OSRM.",
        "Pins aren't hardcoded. When you save a trip, each stop is looked up by name near the destination and the result is stored with the itinerary, so the map opens without searching again.",
        "A free external cron job calls a secret-protected endpoint every 5 minutes to create reminders.",
        "There is also a separate mobile app, TravelMate Mobile, built with Expo and React Native in TypeScript (about 17,700 lines). Its code is in a private repository. The website is all JavaScript.",
      ],
      hard: [
        {
          title: "Getting the cost to zero",
          body: "Earlier versions used paid APIs. To keep it running after the capstone I moved everything to free services, which meant following their rules too. Nominatim allows one request per second, so requests go through a queue that spaces them out, and results are cached. Even profile photos: Firebase Storage needs a paid plan, so photos are cropped to 256px and stored in Firestore.",
        },
        {
          title: "Getting structured data out of a chat",
          body: "The AI writes text, but the app needs dates, times and places. For the trip details I ask for JSON that matches a schema, which works a little differently for each provider. The itinerary itself is text in a strict format, and my own parser turns it into days, times and stops.",
        },
        {
          title: "Putting an AI's itinerary on a real map",
          body: "The AI writes stops for people, like \"Intramuros Walled City and Fort Santiago\" or \"Binondo Walking Tour\". Map data only knows \"Fort Santiago\" and \"Binondo\". On one Manila trip, only 8 of 20 stops were found. Now the app tries simpler versions of a name, searches near the trip, and rejects results that don't match, because a wrong pin is worse than a missing one. An earlier version put a nightclub on a church.",
        },
        {
          title: "When the AI says it did something it didn't",
          body: "I asked it to save a trip. It answered \"saved successfully\", but nothing was saved. Only the app can save, and the model didn't know that. Now the app handles save requests itself, and false claims are caught before you see them. The same bug hid the Save button on every one-day trip, because the check expected at least two days.",
        },
        {
          title: "Small security details",
          body: "The cron endpoint compares its secret with a constant-time check. The rate limiter uses the user ID when there is one and sends a Retry-After header. Reminders can only be created with a fixed set of fields, and users can mark them read or done but not delete them.",
        },
      ],
      ai: "The idea and the decisions were mine here too, and AI coding tools did a lot of the coding. It shows in places: one service file grew to more than 25,000 lines.",
      issues: [
        "Push notifications need permission on each device, and iPhone users must add the site to their Home Screen first.",
        "Reminders are checked every 5 minutes, so they can arrive about 2 minutes early or a few minutes late.",
        "llm.service.js is about 25,600 lines and has dead code in it.",
        "The chat endpoint lets guests through. It is rate limited, and so is stop lookup, but the search, routing and weather routes have no auth or rate limit.",
        "Rate limiting is in memory, per serverless instance.",
        "The Firestore rule for updating an itinerary doesn't lock the owner field.",
        "Tests cover the parsers, saving rules, map matching, providers and rate limiter. There are still no UI, rules or end-to-end tests, and no CI.",
        "If the AI's plan fails its checks, a few trips fall back to prewritten itineraries.",
        "OpenStreetMap doesn't list every place, especially bars and small restaurants, so some pins must be placed by hand.",
        "It depends on free public services and free AI quotas that can change.",
      ],
      next: "Split up the 25,000-line file and remove its dead code, then add end-to-end tests that run automatically.",
    },
  },
];

export const otherWork: OtherWork[] = [
  {
    title: "Call assistant for DapperTails",
    org: "DapperTails · Mobile pet grooming, New Jersey (remote)",
    period: "Jul – Aug 2026",
    role: "Freelance",
    summary: "A web app the staff use while they're on the phone with customers.",
    points: [
      "Notes and lookups in real time during a call.",
      "Breed search with autocomplete, so names are spelled right and entry is faster.",
      "Each breed is matched to its coat type and the company's price, so nobody looks prices up by hand.",
      "Client profiles, call history and pet notes saved in a database.",
    ],
    tags: ["React", "Node.js"],
    image: {
      src: "/images/projects/dappertails.webp",
      alt: "DapperTails grooming quote page (customer details blurred)",
    },
  },
  {
    title: "Sales tracker for MMB",
    org: "MMB Network and Data Solutions · Cebu City",
    period: "Aug 2025 – Jan 2026",
    role: "Internship, 1,000 hours",
    summary: "An internal tool I proposed and built during my internship at an IT solutions company.",
    points: [
      "Secure login, sales transactions and a last-contact log for each client.",
      "Month-by-month sales charts so management can see if sales are going up or down.",
      "Deployed on Vercel for logged-in staff only, to keep sales data private.",
    ],
    tags: ["React", "Node.js", "Firebase", "Vercel"],
    isPrivate: true,
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
