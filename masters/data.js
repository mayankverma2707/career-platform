// Scholarship data for the masters track.
// Every entry was checked against the pages listed in `sources` on CHECKED_ON.
// kind: "official" = the funder / government / university page itself
//       "secondary" = a guide site; set verify:true so students confirm on the official site.
// Window "expected" text is a PATTERN from past rounds, not a confirmed date.

const CHECKED_ON = "27 Dec 2026";

const COUNTRIES = ["Germany", "USA", "UK", "Australia", "Canada"];

// ---------- profile helpers ----------
// p = { cgpa, year: "3" | "4" | "grad", work: 0..3 (3 = 3+), income (rupee upper bound),
//       field: "tech" | "other", class12: "yes" | "no" | "unsure", gate: "yes" | "planning" | "no" }
const approxPct = (p) => p.cgpa * 9.5; // common CGPA -> % conversion; universities differ
const workText = (n) => (n === 0 ? "no work experience" : n === 3 ? "3+ years" : n + (n === 1 ? " year" : " years"));

const rule = {
  work: (min, label) => ({
    label,
    check: (p) => (p.work >= min ? ["pass"] : ["later", "You have " + workText(p.work) + " so far."]),
  }),
  pct: (min, label) => ({
    label,
    check: (p) =>
      approxPct(p) >= min
        ? ["pass"]
        : ["fail", "Your CGPA is roughly " + Math.round(approxPct(p)) + "% (CGPA x 9.5, an approximation)."],
  }),
  finalYear: (label, note) => ({
    label,
    check: (p) => (p.year === "3" ? ["later", note || "You're in 3rd year. Apply once you're in your final year."] : ["pass"]),
  }),
  info: (label, note) => ({
    label,
    check: () => ["unknown", note || "We can't check this for you. Confirm it on the official page."],
  }),
};

// ---------- scholarships ----------
const SCHOLARSHIPS = [
  // ===== UK =====
  {
    id: "chevening",
    name: "Chevening Scholarship",
    countries: ["UK"],
    level: "Master's, 1 year",
    gives: "Full financial support for a one-year master's at any UK university. UK government scholarship, open to Indian citizens.",
    rules: [rule.work(2, "At least 2 years of work experience after your undergraduate degree")],
    window: {
      state: "closed",
      text: "The 2027-28 round ran 4 Aug to 6 Oct 2026. Next round will probably open around August 2027 (pattern only, not confirmed).",
    },
    sources: [
      { label: "UK government announcement", url: "https://www.gov.uk/government/news/applications-open-for-2027-to-2028-chevening-scholarships-to-study-in-the-uk", kind: "official" },
      { label: "chevening.org (full criteria)", url: "https://www.chevening.org", kind: "official" },
    ],
  },
  {
    id: "csc-shared",
    name: "Commonwealth Shared Scholarship",
    countries: ["UK"],
    level: "Master's, normally 12 months",
    gives: "Return airfare, full tuition, and a monthly stipend of GBP 1,712 (GBP 2,000 for London universities). For students who couldn't study in the UK without it.",
    rules: [
      rule.finalYear(
        "First degree completed by September of the intake year",
        "You're in 3rd year. This round needed the degree by Sept 2027. You'd apply in a later round once you're in your final year."
      ),
      rule.info("First degree at upper second-class (2:1) level or better", "How your Indian grades convert is decided by the universities. Check with them."),
      rule.info("Financial need: you can't afford the UK course without it", "The scholarship is for students who can't afford to study in the UK without it."),
      rule.info("Not studied or worked a year or more in a high-income country", "Past stays abroad can rule you out."),
    ],
    window: {
      state: "closed",
      text: "The 2027/28 round closed 10 Dec 2026. Universities nominate candidates to the CSC in March 2027. A similar round next year is likely (pattern only).",
    },
    sources: [{ label: "Commonwealth Scholarship Commission", url: "https://cscuk.fcdo.gov.uk/scholarships/commonwealth-shared-scholarships", kind: "official" }],
  },

  // ===== USA =====
  {
    id: "fulbright-nehru",
    name: "Fulbright-Nehru Master's Fellowship",
    countries: ["USA"],
    level: "Master's, up to 2 years",
    gives: "J-1 visa support, return airfare, tuition and fees, living costs and health cover. Funding may not cover every cost.",
    rules: [
      rule.work(3, "At least 3 years of full-time, paid, relevant work experience by the deadline"),
      rule.pct(55, "At least 55% in your bachelor's degree"),
      {
        label: "Your field is one of the eligible fields",
        check: (p) =>
          p.field === "other"
            ? ["pass", "Eligible fields: economics, environment, higher-ed administration, international legal studies, journalism, public health, sustainability, urban and regional planning. Make sure yours is on that list."]
            : ["fail", "The eligible fields are economics, environment, higher-ed administration, international legal studies, journalism, public health, sustainability and urban planning. Engineering and CS aren't listed."],
      },
    ],
    window: {
      state: "check",
      text: "The page we could read still showed the May 2025 deadline, so it's out of date. Check USIEF for the current cycle.",
    },
    sources: [
      { label: "USIEF: Fulbright-Nehru Master's", url: "https://usief.org.in/?p=176", kind: "official" },
      { label: "USIEF fellowships page", url: "https://www.usief.org.in/fulbright-nehru-fellowships.aspx", kind: "official" },
    ],
  },
  {
    id: "knight-hennessy",
    name: "Knight-Hennessy Scholars (Stanford)",
    countries: ["USA"],
    level: "Graduate degree at Stanford",
    gives: "A graduate scholarship program at Stanford for people applying to a full-time Stanford graduate degree. Funding details are on the official site. Highly competitive.",
    rules: [
      rule.info("You apply to, are accepted by, and enrol in a full-time Stanford graduate degree", "You apply to both Stanford and the program."),
      rule.finalYear(
        "First degree earned within the allowed window (current students: by September of the intake year)",
        "You're in 3rd year. For the 2027 cohort the degree is needed by Sept 2027, so look at the cohort after this one."
      ),
    ],
    window: { state: "check", text: "No dates on the eligibility page. Check the Application Deadlines page on the official site." },
    sources: [{ label: "Knight-Hennessy: eligibility", url: "https://knight-hennessy.stanford.edu/admission/before-you-apply/eligibility", kind: "official" }],
  },

  // ===== Germany / Europe =====
  {
    id: "daad-epos",
    name: "DAAD: Development-Related Postgraduate Courses (EPOS)",
    countries: ["Germany"],
    level: "Master's",
    gives: "Around EUR 992 per month plus insurance and travel, as listed by a guide site.",
    rules: [
      rule.work(2, "At least 2 years of work experience"),
      rule.info("A development-related course, with the language level that course asks for", "The guide we read lists German B1. Each course sets its own language rules."),
    ],
    window: { state: "check", text: "Each course sets its own deadline. Check the course page." },
    verify: true,
    sources: [
      { label: "DAAD India: scholarships (official starting point)", url: "https://www.daad.in/en/study-research-in-germany/scholarships/", kind: "official" },
      { label: "Leap Scholar guide (secondary)", url: "https://leapscholar.com/blog/scholarships-for-masters-in-germany-indian-students/", kind: "secondary" },
    ],
  },
  {
    id: "erasmus-mundus",
    name: "Erasmus Mundus Joint Masters",
    countries: ["Germany"],
    level: "Master's, studied across several European countries",
    gives: "Full scholarships for the best-ranked students worldwide. Can cover participation costs and contribute to travel, visa and a living allowance. Guides quote about EUR 1,400 per month, which you should confirm per programme. Not Germany-only: programmes span several countries, some including Germany.",
    rules: [
      {
        label: "Bachelor's degree finished before the master's starts (final-year students can apply)",
        check: (p) => (p.year === "3" ? ["later", "You're in 3rd year. Apply in your final year."] : ["pass"]),
      },
    ],
    window: {
      state: "check",
      text: "You apply directly to each programme. Deadlines are usually October to January for the following academic year, but each programme sets its own.",
    },
    sources: [{ label: "Erasmus+ official page", url: "https://erasmus-plus.ec.europa.eu/node/476", kind: "official" }],
  },
  {
    id: "deutschlandstipendium",
    name: "Deutschlandstipendium",
    countries: ["Germany"],
    level: "Study in Germany (merit-based)",
    gives: "EUR 300 per month, as listed by a guide site.",
    rules: [rule.info("Enrolled at a German university that offers it", "Each university runs its own window and criteria. You usually apply after you've enrolled.")],
    window: { state: "check", text: "Each university runs its own window. Dates weren't announced on the source we read." },
    verify: true,
    sources: [{ label: "Leap Scholar guide (secondary)", url: "https://leapscholar.com/blog/scholarships-for-masters-in-germany-indian-students/", kind: "secondary" }],
  },

  // ===== Australia =====
  {
    id: "australia-awards",
    name: "Australia Awards Scholarship (India)",
    countries: ["Australia"],
    level: "Master's and other postgraduate",
    gives: "Full tuition, return airfare, a one-time establishment allowance, living allowance (about AUD 34,000 a year), health cover and academic support. You must return home for at least 2 years after study.",
    rules: [
      rule.work(1, "Relevant work experience (postgraduate applicants generally need it)"),
      rule.info("IELTS 6.5 overall with no band below 6.0 (or TOEFL iBT 84, or PTE 58)", "Test results must be valid on 1 Jan of the study year."),
      rule.info("Your course fits India's development priorities (e.g. agriculture, health, governance, education, climate)", "Check the DFAT India Country Profile."),
    ],
    window: {
      state: "closed",
      text: "The 2027 round ran 1 Feb to 30 Apr 2026. The next round will probably open around February 2027 (pattern only, not confirmed).",
    },
    verify: true,
    sources: [
      { label: "DFAT: Australia Awards Scholarships", url: "https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships", kind: "official" },
      { label: "Leap Scholar summary (secondary)", url: "https://leapscholar.com/digest/news-dfat-australia-awards-scholarship-india-2027", kind: "secondary" },
    ],
  },
  {
    id: "melbourne-mies",
    name: "Melbourne International Excellence Scholarship (Graduate)",
    countries: ["Australia"],
    level: "Master's (coursework) at the University of Melbourne",
    gives: "20% tuition fee remission for the length of the course. At least 180 awards. Can't be combined with another fee scholarship.",
    rules: [rule.info("You have an offer for an overseas-fee master's course", "No separate application. Recipients are ranked by course entry score.")],
    window: { state: "rolling", text: "Automatic consideration when you apply for a course. No closing date listed." },
    sources: [{ label: "University of Melbourne", url: "https://scholarships.unimelb.edu.au/awards/melbourne-international-excellence-scholarship-graduate", kind: "official" }],
  },
  {
    id: "monash-merit",
    name: "Monash International Merit Scholarship",
    countries: ["Australia"],
    level: "Master's at Monash (most areas except Medicine)",
    gives: "Up to $50,000 per award, 31 awards a year, as listed by Monash. Check currency and terms on the scholarship finder.",
    rules: [rule.info("Merit criteria and eligibility details", "Not on the page we read. Check Monash's scholarship finder.")],
    window: { state: "check", text: "No deadline on the page we read. Check Monash's scholarship finder." },
    verify: true,
    sources: [
      { label: "Monash India: scholarships", url: "https://www.monash.edu/india/study/scholarships-and-finance-options", kind: "official" },
      { label: "Monash scholarship finder", url: "https://www.monash.edu/study/fees-scholarships/scholarships/find-a-scholarship", kind: "official" },
    ],
  },

  // ===== Canada =====
  {
    id: "ogs",
    name: "Ontario Graduate Scholarship (OGS)",
    countries: ["Canada"],
    level: "Master's at an Ontario university",
    gives: "$5,000 per session for three sessions, about $15,000 in total, for a master's student (University of Toronto's 2025-26 listing). Other Ontario universities may list differently.",
    rules: [
      rule.info("An A- average (roughly 80%) in recent years", "How Indian grades convert to A- is decided by each university."),
      rule.info("Admitted to a full-time program at an Ontario university, with a valid study permit", "You apply through the university after you're admitted."),
      rule.finalYear("Applying through a master's department", "You're in 3rd year. You'd apply after being admitted to a master's program."),
    ],
    window: {
      state: "check",
      text: "Each university sets its own internal deadline. The University of Toronto's 2025-26 deadline was 27 Jan 2025.",
    },
    sources: [{ label: "University of Toronto: OGS international announcement", url: "https://ims.utoronto.ca/sites/default/files/inline-files/2025-26%20OGS%20International%20Web%20Announcement_0.pdf", kind: "official" }],
  },
  {
    id: "mitacs",
    name: "Mitacs Globalink Research Internship",
    countries: ["Canada"],
    level: "12-week research internship (builds your masters profile)",
    gives: "A 12-week research internship at a Canadian institution, with funding toward airfare, a housing stipend, other stipends and emergency health insurance.",
    rules: [
      rule.pct(70, "At least 70% (minimum CGPA listed as 70%)"),
      {
        label: "1 to 3 semesters of your degree left as of fall of the internship year",
        check: (p) => (p.year === "3" ? ["pass", "As a 3rd-year student you should have about two semesters left by fall 2027. Confirm with the rules."] : ["fail", "You'd already have graduated by then."]),
      },
      rule.info("Your institution is on Mitacs' list (IITs are not eligible for 2027)", "Check whether VIT is on the partner list."),
    ],
    window: { state: "closed", text: "The Summer 2027 call has closed and no new window is listed. Check back on the Mitacs page." },
    sources: [{ label: "Mitacs: Globalink Research Internship", url: "https://mitacs.ca/en/programs/globalink/globalink-research-internship", kind: "official" }],
  },

  // ===== Works for any country abroad =====
  {
    id: "jn-tata",
    name: "J.N. Tata Endowment Loan Scholarship",
    countries: ["Any"],
    level: "Master's, PhD or postdoc abroad (any country)",
    gives: "A one-time loan scholarship of Rs 1,00,000 to Rs 10,00,000. It is a loan, not a grant. The trust may add a gift scholarship (up to Rs 7,50,000) and a travel grant (up to Rs 50,000) at its discretion.",
    rules: [
      rule.pct(60, "At least 60% in your last academic exam"),
      rule.finalYear("Final-year student or graduate (final-year students can apply without an admission offer)", "You're in 3rd year. Apply once you're in your final year."),
    ],
    window: { state: "check", text: "The page listed the deadline as not available. Check the official site." },
    verify: true,
    sources: [
      { label: "J.N. Tata Endowment (official site)", url: "https://jntataendowment.org", kind: "official" },
      { label: "University of Groningen summary (secondary)", url: "https://www.rug.nl/education/scholarships/j-n-tata-endowment-for-the-higher-education-of-indians", kind: "secondary" },
    ],
  },
  {
    id: "inlaks",
    name: "Inlaks Shivdasani Foundation",
    countries: ["Any"],
    level: "Postgraduate study abroad",
    gives: "The foundation's page didn't list criteria or amounts when we checked, so we can't tell you more here. Check the foundation's site.",
    rules: [rule.info("Eligibility and award details", "Not confirmed. See the foundation's site.")],
    window: { state: "check", text: "Check the foundation's site." },
    verify: true,
    sources: [{ label: "Inlaks Foundation", url: "https://inlaksfoundation.org/?p=26", kind: "official" }],
  },

  // ===== India =====
  {
    id: "aicte-pg",
    name: "AICTE PG (GATE/GPAT) Scholarship",
    countries: ["India"],
    level: "M.E. / M.Tech / M.Des in India",
    gives: "Rs 12,400 per month for up to 24 months, or the length of the course if shorter.",
    rules: [
      {
        label: "A valid GATE (or CEED) score at the time of admission",
        check: (p) =>
          p.gate === "yes" ? ["pass"] : p.gate === "planning" ? ["later", "You're planning to take it. This is the key requirement."] : ["fail", "A valid GATE or CEED score is required."],
      },
      rule.info("Full-time admission to an AICTE-approved M.E., M.Tech or M.Des program", "Management-quota and sponsored candidates aren't eligible."),
    ],
    window: { state: "check", text: "Dates weren't listed on the page we read. Check the scheme page for the current window." },
    sources: [{ label: "myScheme: AICTE PG Scholarship", url: "https://myscheme.gov.in/schemes/pgssgategpatqsaicte", kind: "official" }],
  },
  {
    id: "csss",
    name: "Central Sector Scholarship (College and University Students)",
    countries: ["India"],
    level: "UG and PG in India",
    gives: "About Rs 12,000 per year in early UG years and Rs 20,000 per year at postgraduate level. Figures differ between official pages, so confirm on the portal.",
    rules: [
      {
        label: "Above the 80th percentile of successful candidates in your Class 12 stream",
        check: (p) => (p.class12 === "yes" ? ["pass"] : p.class12 === "no" ? ["fail", "This is a hard requirement."] : ["unknown", "Check your Class 12 board result against the stream percentile."]),
      },
      {
        label: "Family income up to Rs 4,50,000 per year",
        check: (p) => (p.income <= 450000 ? ["pass"] : ["fail", "Your income bracket is above the limit."]),
      },
      rule.info("No other central or state scholarship, and Aadhaar linked to your bank account", "You also need a bank account in your own name."),
    ],
    window: { state: "check", text: "Apply through the National Scholarship Portal. The page we read gave no dates, so check the portal." },
    sources: [
      { label: "myScheme: CSSS", url: "https://myscheme.gov.in/schemes/csss-cus", kind: "official" },
      { label: "National Scholarship Portal", url: "https://scholarships.gov.in", kind: "official" },
    ],
  },
];
