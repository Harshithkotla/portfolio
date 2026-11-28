-- ============================================================================
-- MIGRATION SEED: ALL 9 EXISTING PORTFOLIO PROJECTS (IDEMPOTENT)
-- ============================================================================

insert into public.projects (
  slug,
  name,
  short_description,
  detailed_description,
  technologies,
  category,
  github_url,
  live_url,
  thumbnail_url,
  key_features,
  status,
  display_order
) values
(
  'cmr-cse-aiml-faculty-portal',
  'CMR CSE (AI & ML) Faculty Learning Portal',
  'Centralized faculty portal for CMR CSE (AI & ML) Department with interactive profiles, dashboards, and class recordings.',
  'Developed a centralized faculty portal for CMR CSE (AI & ML) Department featuring interactive faculty profiles, admin and teacher dashboards with secure authentication, Internet Archive class recording hosting, and GitHub API-based JSON storage.',
  array['React', 'TypeScript', 'Vite', 'Node.js', 'Netlify Functions', 'GitHub API'],
  'Full-Stack Development',
  '',
  'https://cmr-cse-aiml-portal.netlify.app',
  '',
  array[
    'Developed a centralized faculty portal for CMR CSE (AI & ML) Department',
    'Interactive faculty profiles with dedicated learning resource sections',
    'Admin and teacher dashboards with secure authentication',
    'Integrated Internet Archive for hosting and publishing class recordings',
    'GitHub API-based JSON storage for faculty and recording data',
    'Responsive interface with a student-friendly learning experience'
  ],
  'published',
  1
),
(
  'agripilot-smart-farming-assistant',
  'AgriPilot – Smart Farming Assistant',
  'AI-powered assistant helping farmers with crop guidance, image-based disease detection, and multilingual voice support.',
  'Built an AI-powered assistant to help farmers with crop guidance and disease detection, integrating a Weather API for real-time climate updates and multilingual voice input/output in English and Telugu.',
  array['HTML', 'CSS', 'JavaScript', 'AI API Integration'],
  'AI-Powered Application',
  '',
  'https://gilded-sunflower-d12020.netlify.app/',
  '',
  array[
    'Built an AI-powered assistant to help farmers with crop guidance and disease detection',
    'Integrated weather API for real-time climate updates',
    'Added voice input/output (multilingual support: English & Telugu)',
    'Implemented image-based crop disease detection',
    'Designed a user-friendly UI for easy farmer interaction'
  ],
  'published',
  2
),
(
  'ai-media-detector',
  'AI Media Detector',
  'Web tool that checks whether an uploaded image is real or AI-generated and displays accuracy percentage.',
  'Built an interactive web tool accepting image input to check whether an image is real or AI-generated and display the accuracy percentage.',
  array['HTML', 'CSS', 'JavaScript'],
  'AI-Powered Application',
  '',
  'https://harshithkotla.github.io/ai-media-detector/',
  '',
  array[
    'Image input',
    'Checks whether the image is real or AI-generated',
    'Displays accuracy percentage'
  ],
  'published',
  3
),
(
  'weather-forecast-web-app',
  'Weather Forecast Web App',
  'Real-time weather updates for any location displaying temperature, humidity, wind speed, and conditions.',
  'Fast weather search web application with dynamic Weather API integration displaying temperature, humidity, wind speed, and current conditions in a responsive UI.',
  array['HTML', 'CSS', 'JavaScript', 'Weather API'],
  'Other Web Applications',
  '',
  'https://weatherapp-harshith.netlify.app/',
  '',
  array[
    'Real-time weather updates for any location',
    'Displays temperature, humidity, wind speed & conditions',
    'Clean, responsive and modern user interface',
    'Fast weather search with dynamic API integration'
  ],
  'published',
  4
),
(
  'taskflow-personal-reminder',
  'TaskFlow – Personal Reminder',
  'Minimal, productivity-focused task manager to create, edit, delete tasks and organize daily schedules.',
  'Productivity web application allowing users to create, edit, and delete daily tasks, set reminders, and persist schedules using browser local storage.',
  array['HTML', 'CSS', 'JavaScript', 'Local Storage'],
  'Other Web Applications',
  '',
  'https://taskflow-personal-reminder.netlify.app/',
  '',
  array[
    'Create, edit and delete daily tasks effortlessly',
    'Set reminders and organize your schedule',
    'Tasks are saved using browser local storage',
    'Minimal, responsive and productivity-focused design'
  ],
  'published',
  5
),
(
  'college-id-card-generator',
  'College ID Card Generator',
  'Dynamic ID card generator with real-time preview, auto-generated roll numbers, and PDF download.',
  'Institutional utility web application generating dynamic college ID cards from user input with real-time preview, unique ID/roll number auto-generation, and printable PDF export.',
  array['HTML', 'CSS', 'JavaScript'],
  'Other Web Applications',
  '',
  'https://cmrcet-id.netlify.app/',
  '',
  array[
    'Dynamic ID card generation from user input',
    'Real-time preview while entering details',
    'Unique ID / Roll number auto-generation',
    'Download ID card as PDF',
    'Clean, printable design suitable for institutions'
  ],
  'published',
  6
),
(
  'sloka-viewer',
  'Sloka Viewer',
  'Dynamic web application displaying random slokas with language toggle and Text-to-Speech playback.',
  'Interactive web application displaying random slokas with a language toggle and built-in Text-to-Speech support.',
  array['HTML', 'CSS', 'JavaScript'],
  'Other Web Applications',
  '',
  'https://slokasphere.netlify.app/',
  '',
  array[
    'Random slokas',
    'Language toggle',
    'Text-to-Speech'
  ],
  'published',
  7
),
(
  'personal-portfolio-website',
  'Personal Portfolio Website',
  'Dark-themed personal portfolio website featuring smooth scroll, fade-in animations, and responsive design.',
  'Personal portfolio website built with HTML, CSS, and JavaScript featuring dark theme glassmorphism UI, smooth scroll, fade-in animations, and responsiveness across devices.',
  array['HTML', 'CSS', 'JavaScript'],
  'Frontend Development',
  '',
  'https://harshithkotla.github.io/portfolio/',
  '',
  array[
    'Dark theme with glassmorphism UI',
    'Smooth scroll & fade-in animations',
    'Responsive for all devices'
  ],
  'published',
  8
),
(
  'college-site',
  'College Site',
  'Informational college website showcasing events, updates, social media access, and contact details.',
  'Responsive college website providing complete college information, recent events and updates, social media access, and location & contact details.',
  array['HTML', 'CSS', 'JavaScript'],
  'Frontend Development',
  '',
  'https://sreedattha.netlify.app/',
  '',
  array[
    'Complete college information',
    'Recent events & updates',
    'Social media access',
    'Location & contact details'
  ],
  'published',
  9
)
on conflict (slug) do nothing;
