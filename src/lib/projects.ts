export const categories = ["Hardware & IoT", "AI & data", "Web & apps"] as const;
export type Category = (typeof categories)[number];

export interface Project {
  /** Also the folder name under public/projects, which holds cover.webp and 1.webp, 2.webp… */
  slug: string;
  title: string;
  /** Backdrop colour in the 3D scenes. */
  color: string;
  kind: string;
  category: Category;
  summary: string;
  detail: string;
  tags: string[];
  /** One caption per gallery image, in file order. */
  shots: { alt: string; width: number; height: number }[];
  highlight?: string;
  role?: string;
  link?: string;
}

const screen = (alt: string) => ({ alt, width: 1440, height: 900 });

export const projects: Project[] = [
  {
    slug: "skillorbit",
    color: "#e08a1e",
    title: "SkillOrbit",
    kind: "Student skill analytics",
    category: "AI & data",
    summary: "Maps each student's skills, finds the gaps for their target career and builds a personal learning path.",
    detail:
      "A learning analytics platform for students and faculty. It scores skills from tests, projects and courses, compares them with career roles, and orders the next topics to study. It includes an interactive 3D skill map, an adaptive AI tutor, a what-if simulator, a weekly study planner and PDF skill reports.",
    tags: ["React", "Three.js", "FastAPI", "scikit-learn"],
    shots: [
      screen("Home page with a student astronaut sliding down a pole from the sun"),
      screen("How a skill score is built from tests, projects and courses"),
      screen("A whole class compared by subject area"),
    ],
  },
  {
    slug: "smart-medical-kit",
    color: "#2f93a3",
    title: "Smart Medical Kit",
    kind: "AI-enabled portable diagnostics",
    category: "Hardware & IoT",
    highlight: "Patent filed",
    summary: "Portable device with ML diagnostics, a symptom checker and camera-based medicine identification.",
    detail:
      "An end-to-end portable AI diagnostic device for rural areas without immediate medical infrastructure. It combines machine learning models for preliminary diagnostics, a language module that acts as a symptom checker, and computer vision that identifies medicines from images.",
    role: "Lead Developer & ML Engineer",
    tags: ["ESP32", "ML", "NLP", "Computer Vision"],
    shots: [
      { alt: "The kit's sensors wired on a breadboard", width: 1368, height: 844 },
      { alt: "Circuit diagram of the ESP32 medical kit", width: 1400, height: 760 },
      { alt: "Close-up of the display and sensors", width: 1013, height: 590 },
    ],
  },
  {
    slug: "krishigate",
    color: "#5f8f2a",
    title: "KrishiGate",
    kind: "Multilingual farming assistant",
    category: "AI & data",
    summary: "Farming chatbot in English, Tamil, Telugu and Tanglish that names the crop guide page behind its answers.",
    detail:
      "A farming assistant prototype for Tamil Nadu. Crop answers come from agricultural university guides and name the page used. Pesticide questions are checked by fixed rules against the official approved and banned lists, never decided by the AI model. It also includes voice support and a human review area.",
    tags: ["React", "FastAPI", "Gemini", "RAG"],
    shots: [
      screen("Landing page with a question box over a paddy field"),
      screen("A banned pesticide question being blocked, with its source"),
      screen("Crop coverage page listing guides for paddy, cotton and tomato"),
    ],
  },
  {
    slug: "fingerprint-voting",
    color: "#2c63b8",
    title: "Fingerprint Voting System",
    kind: "Biometric voting machine",
    category: "Hardware & IoT",
    highlight: "Presented at NBA evaluation",
    summary: "Voting machine that checks each voter's fingerprint, so nobody can vote in someone else's name.",
    detail:
      "An electronic voting system that uses fingerprint authentication to prevent voter impersonation. Voters are verified on the sensor, then choose a candidate with the buttons and see the result on the display. It was selected for presentation during the college's National Board of Accreditation (NBA) evaluation.",
    role: "Security Systems Engineer",
    tags: ["Arduino", "Biometrics", "Security"],
    shots: [
      { alt: "A voter's finger on the sensor while the display lists candidates", width: 772, height: 1008 },
      { alt: "The finished voting board powered from a phone", width: 844, height: 1368 },
      { alt: "The project poster and voting board on show", width: 675, height: 1660 },
    ],
  },
  {
    slug: "neuroscreen",
    color: "#6d7f8c",
    title: "NeuroScreen",
    kind: "Autism screening support",
    category: "AI & data",
    summary: "Screening support tool with an adaptive questionnaire that holds back when it is not certain.",
    detail:
      "A research project that supports early autism screening. The questionnaire adapts to earlier answers so fewer questions are needed, and uncertain cases are flagged instead of forcing a yes or no result. Explainable AI shows what influenced each result. It supports screening and does not replace a clinical diagnosis.",
    tags: ["React", "FastAPI", "Explainable AI", "Computer Vision"],
    shots: [screen("Home page with age-group screeners"), screen("First question of the adult screener"), screen("Vision lab, marked as a demo")],
    link: "https://autism-disorder-analyzer.vercel.app",
  },
  {
    slug: "animal-health-detector",
    color: "#e03a72",
    title: "Animal Health Detector",
    kind: "Species and skin screening",
    category: "AI & data",
    summary: "Identifies an animal from a photo, screens for skin conditions and shows what the model looked at.",
    detail:
      "A machine learning web app that first recognises the species, then sends dog, cat and cattle photos to a dedicated skin condition model. Heatmaps show which part of the image influenced the result, and a virtual advisor gives general care guidance. It is a research project and does not replace a vet.",
    tags: ["Python", "FastAPI", "TensorFlow", "Grad-CAM"],
    shots: [screen("Landing page"), screen("A horse photo identified, with the model's focus heatmap"), screen("A horse photo being screened")],
  },
  {
    slug: "automated-irrigation",
    color: "#4c8f3a",
    title: "Automated Irrigation",
    kind: "IoT smart agriculture",
    category: "Hardware & IoT",
    highlight: "About 35% less water (estimated)",
    summary: "Reads soil moisture, rain, temperature and humidity, then waters crops only when they need it.",
    detail:
      "A smart agriculture system built with Arduino and a set of sensors for soil moisture, rain, temperature and humidity. It combines their readings to run irrigation automatically, so crops get water only when needed. Estimated water use fell by about 35%.",
    role: "Hardware & IoT Developer",
    tags: ["Arduino", "IoT", "Sensors"],
    shots: [
      { alt: "The full board with rain, soil and humidity sensors, pump and display", width: 1049, height: 1368 },
      { alt: "Live sensor readings on the display", width: 491, height: 671 },
      { alt: "Rain and humidity sensors wired to the controller", width: 949, height: 922 },
    ],
  },
  {
    slug: "vitasense",
    color: "#1f9c7c",
    title: "VitaSense",
    kind: "Wearable health monitoring",
    category: "AI & data",
    summary: "Wearable data dashboard designed to reduce false heart-rate alerts by checking for movement.",
    detail:
      "A health monitoring research platform that analyses heart-rate and motion signals from wearables. It includes dashboards, replay of recorded sensor data, trends, alerts and an AI health companion, along with a benchmark comparing different ways to reduce false alarms.",
    tags: ["React", "TypeScript", "FastAPI", "Signal Processing"],
    shots: [screen("Home page with a live signal globe"), screen("Live heart rate view"), screen("Heart rhythm over time")],
    link: "https://vitasense-health-tracker.vercel.app",
  },
  {
    slug: "hirespace",
    color: "#2f66ea",
    title: "HireSpace",
    kind: "Job portal",
    category: "Web & apps",
    summary: "Job portal demo where candidates search and apply, and recruiters post jobs and manage applicants.",
    detail:
      "A job portal demo with separate candidate and recruiter views. Candidates can filter jobs, apply with a resume and follow their application status. Recruiters can post and close vacancies, review applicants and move them through each hiring stage.",
    tags: ["React", "Vite", "JavaScript"],
    shots: [screen("Home page with job search"), screen("Job search with department and job type filters"), screen("Featured roles")],
    link: "https://hirespace-kappa.vercel.app",
  },
  {
    slug: "quantum-cryptography",
    color: "#a8793a",
    title: "Quantum Cryptography",
    kind: "Secure key exchange simulation",
    category: "AI & data",
    summary: "Simulates quantum key exchange, detects unsafe channel conditions and restarts key generation.",
    detail:
      "A simulation of the BB84 quantum key distribution protocol over noisy and lossy channels, including eavesdropping. When conditions are unsafe, the framework discards the compromised key and adapts its next attempt. Safe keys go through error correction and privacy amplification before being used for encryption.",
    tags: ["Python", "Qiskit", "React", "Machine Learning"],
    shots: [screen("Home page following a message made of light"), screen("Simulated city network exchanging quantum keys"), screen("How an attacker tapping the fibre is noticed")],
    link: "https://diagnose-then-heal-qkd.onrender.com",
  },
  {
    slug: "aura-quiz",
    color: "#7a6cf0",
    title: "Aura Quiz",
    kind: "Online assessments",
    category: "Web & apps",
    summary: "Quiz platform with quiz creation, timed tests and performance analytics.",
    detail:
      "An online quiz platform with a dashboard, quiz builder, timed quiz screen and analytics page, designed for educators and learners.",
    tags: ["React", "TypeScript", "Express", "Tailwind CSS"],
    shots: [screen("Home page"), screen("Dashboard with recent quizzes"), screen("Analytics overview")],
    link: "https://aura-quiz-omega.vercel.app",
  },
  {
    slug: "web-portfolio",
    color: "#6a3df0",
    title: "Interactive Portfolio",
    kind: "Personal website",
    category: "Web & apps",
    summary: "Personal portfolio with 3D elements, scroll-driven animation and a filterable project list.",
    detail:
      "A personal portfolio site that presents skills, projects and a timeline in an interactive way. It uses Three.js for 3D elements and Framer Motion for scroll-driven animation.",
    role: "Frontend Developer & UI/UX Designer",
    tags: ["React", "TypeScript", "Three.js", "Framer Motion"],
    shots: [screen("Home page"), screen("Projects section with filters"), screen("Skills section")],
    link: "https://achukatulu-kaif.vercel.app/",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const coverOf = (p: Project) => `/projects/${p.slug}/cover.webp`;
