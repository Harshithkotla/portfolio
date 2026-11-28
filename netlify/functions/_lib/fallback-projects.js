const FALLBACK_PROJECTS = [
  {
    id: "fallback-1",
    slug: "cmr-cse-aiml-faculty-portal",
    name: "CMR CSE (AI & ML) Faculty Learning Portal",
    short_description: "Centralized faculty portal for CMR CSE (AI & ML) Department with interactive profiles, dashboards, and class recordings.",
    detailed_description: "Developed a centralized faculty portal for CMR CSE (AI & ML) Department featuring interactive faculty profiles, admin and teacher dashboards with secure authentication, Internet Archive class recording hosting, and GitHub API-based JSON storage.",
    technologies: ["React", "TypeScript", "Vite", "Node.js", "Netlify Functions", "GitHub API"],
    category: "Full-Stack Development",
    github_url: "",
    live_url: "https://cmr-cse-aiml-portal.netlify.app",
    thumbnail_url: "",
    key_features: [
      "Developed a centralized faculty portal for CMR CSE (AI & ML) Department",
      "Interactive faculty profiles with dedicated learning resource sections",
      "Admin and teacher dashboards with secure authentication",
      "Integrated Internet Archive for hosting and publishing class recordings",
      "GitHub API-based JSON storage for faculty and recording data",
      "Responsive interface with a student-friendly learning experience"
    ],
    project_date: "",
    status: "published",
    display_order: 1
  },
  {
    id: "fallback-2",
    slug: "agripilot-smart-farming-assistant",
    name: "AgriPilot – Smart Farming Assistant",
    short_description: "AI-powered assistant helping farmers with crop guidance, image-based disease detection, and multilingual voice support.",
    detailed_description: "Built an AI-powered assistant to help farmers with crop guidance and disease detection, integrating a Weather API for real-time climate updates and multilingual voice input/output in English and Telugu.",
    technologies: ["HTML", "CSS", "JavaScript", "AI API Integration"],
    category: "AI-Powered Application",
    github_url: "",
    live_url: "https://gilded-sunflower-d12020.netlify.app/",
    thumbnail_url: "",
    key_features: [
      "Built an AI-powered assistant to help farmers with crop guidance and disease detection",
      "Integrated weather API for real-time climate updates",
      "Added voice input/output (multilingual support: English & Telugu)",
      "Implemented image-based crop disease detection",
      "Designed a user-friendly UI for easy farmer interaction"
    ],
    project_date: "",
    status: "published",
    display_order: 2
  },
  {
    id: "fallback-3",
    slug: "ai-media-detector",
    name: "AI Media Detector",
    short_description: "Web tool that checks whether an uploaded image is real or AI-generated and displays accuracy percentage.",
    detailed_description: "Built an interactive web tool accepting image input to check whether an image is real or AI-generated and display the accuracy percentage.",
    technologies: ["HTML", "CSS", "JavaScript"],
    category: "AI-Powered Application",
    github_url: "",
    live_url: "https://harshithkotla.github.io/ai-media-detector/",
    thumbnail_url: "",
    key_features: [
      "Image input",
      "Checks whether the image is real or AI-generated",
      "Displays accuracy percentage"
    ],
    project_date: "",
    status: "published",
    display_order: 3
  },
  {
    id: "fallback-4",
    slug: "weather-forecast-web-app",
    name: "Weather Forecast Web App",
    short_description: "Real-time weather updates for any location displaying temperature, humidity, wind speed, and conditions.",
    detailed_description: "Fast weather search web application with dynamic Weather API integration displaying temperature, humidity, wind speed, and current conditions in a responsive UI.",
    technologies: ["HTML", "CSS", "JavaScript", "Weather API"],
    category: "Other Web Applications",
    github_url: "",
    live_url: "https://weatherapp-harshith.netlify.app/",
    thumbnail_url: "",
    key_features: [
      "Real-time weather updates for any location",
      "Displays temperature, humidity, wind speed & conditions",
      "Clean, responsive and modern user interface",
      "Fast weather search with dynamic API integration"
    ],
    project_date: "",
    status: "published",
    display_order: 4
  },
  {
    id: "fallback-5",
    slug: "taskflow-personal-reminder",
    name: "TaskFlow – Personal Reminder",
    short_description: "Minimal, productivity-focused task manager to create, edit, delete tasks and organize daily schedules.",
    detailed_description: "Productivity web application allowing users to create, edit, and delete daily tasks, set reminders, and persist schedules using browser local storage.",
    technologies: ["HTML", "CSS", "JavaScript", "Local Storage"],
    category: "Other Web Applications",
    github_url: "",
    live_url: "https://taskflow-personal-reminder.netlify.app/",
    thumbnail_url: "",
    key_features: [
      "Create, edit and delete daily tasks effortlessly",
      "Set reminders and organize your schedule",
      "Tasks are saved using browser local storage",
      "Minimal, responsive and productivity-focused design"
    ],
    project_date: "",
    status: "published",
    display_order: 5
  },
  {
    id: "fallback-6",
    slug: "college-id-card-generator",
    name: "College ID Card Generator",
    short_description: "Dynamic ID card generator with real-time preview, auto-generated roll numbers, and PDF download.",
    detailed_description: "Institutional utility web application generating dynamic college ID cards from user input with real-time preview, unique ID/roll number auto-generation, and printable PDF export.",
    technologies: ["HTML", "CSS", "JavaScript"],
    category: "Other Web Applications",
    github_url: "",
    live_url: "https://cmrcet-id.netlify.app/",
    thumbnail_url: "",
    key_features: [
      "Dynamic ID card generation from user input",
      "Real-time preview while entering details",
      "Unique ID / Roll number auto-generation",
      "Download ID card as PDF",
      "Clean, printable design suitable for institutions"
    ],
    project_date: "",
    status: "published",
    display_order: 6
  },
  {
    id: "fallback-7",
    slug: "sloka-viewer",
    name: "Sloka Viewer",
    short_description: "Dynamic web application displaying random slokas with language toggle and Text-to-Speech playback.",
    detailed_description: "Interactive web application displaying random slokas with a language toggle and built-in Text-to-Speech support.",
    technologies: ["HTML", "CSS", "JavaScript"],
    category: "Other Web Applications",
    github_url: "",
    live_url: "https://slokasphere.netlify.app/",
    thumbnail_url: "",
    key_features: [
      "Random slokas",
      "Language toggle",
      "Text-to-Speech"
    ],
    project_date: "",
    status: "published",
    display_order: 7
  },
  {
    id: "fallback-8",
    slug: "personal-portfolio-website",
    name: "Personal Portfolio Website",
    short_description: "Dark-themed personal portfolio website featuring smooth scroll, fade-in animations, and responsive design.",
    detailed_description: "Personal portfolio website built with HTML, CSS, and JavaScript featuring dark theme glassmorphism UI, smooth scroll, fade-in animations, and responsiveness across devices.",
    technologies: ["HTML", "CSS", "JavaScript"],
    category: "Frontend Development",
    github_url: "",
    live_url: "https://harshithkotla.github.io/portfolio/",
    thumbnail_url: "",
    key_features: [
      "Dark theme with glassmorphism UI",
      "Smooth scroll & fade-in animations",
      "Responsive for all devices"
    ],
    project_date: "",
    status: "published",
    display_order: 8
  },
  {
    id: "fallback-9",
    slug: "college-site",
    name: "College Site",
    short_description: "Informational college website showcasing events, updates, social media access, and contact details.",
    detailed_description: "Responsive college website providing complete college information, recent events and updates, social media access, and location & contact details.",
    technologies: ["HTML", "CSS", "JavaScript"],
    category: "Frontend Development",
    github_url: "",
    live_url: "https://sreedattha.netlify.app/",
    thumbnail_url: "",
    key_features: [
      "Complete college information",
      "Recent events & updates",
      "Social media access",
      "Location & contact details"
    ],
    project_date: "",
    status: "published",
    display_order: 9
  }
];

module.exports = { FALLBACK_PROJECTS };
