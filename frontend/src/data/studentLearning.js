export const student = {
  name: "Alex Student",
  firstName: "Alex",
  initials: "AS",
  level: 4,
  xp: 1280,
  nextLevelXp: 1500,
  streak: 5,
  bestStreak: 8,
  learningMinutes: 390,
  weeklyGoal: 5,
  weeklyCompleted: 3,
  averageQuizScore: 86,
  bestQuizScore: 100,
};

export const courses = [
  {
    id: "password-account-safety",
    title: "Password & Account Safety",
    shortTitle: "Account Safety",
    description: "Build stronger login habits and know how to recover an account safely.",
    icon: "lock",
    color: "blue",
    progress: 100,
    mastery: 94,
    completedLessons: 4,
    quizScore: 92,
    lessons: [
      lesson("strong-passwords", "Strong passwords", "Create passwords that are difficult to guess and easy for you to manage.", 6, "complete"),
      lesson("password-managers", "Password managers", "See how a password manager stores unique passwords safely.", 7, "complete"),
      lesson("multi-factor-authentication", "Multi-factor authentication", "Add a second check that protects your account if a password leaks.", 6, "complete"),
      lesson("account-recovery", "Account recovery", "Recover access without giving personal details to the wrong person.", 8, "complete"),
    ],
  },
  {
    id: "phishing-social-engineering",
    title: "Phishing & Social Engineering",
    shortTitle: "Spotting Phishing",
    description: "Recognize suspicious messages, fake login pages, pressure tactics, and impersonation.",
    icon: "target",
    color: "violet",
    progress: 50,
    mastery: 78,
    completedLessons: 2,
    quizScore: 84,
    lessons: [
      lesson("suspicious-emails", "Suspicious emails", "Inspect the sender, request, links, and tone before you respond.", 7, "complete"),
      lesson("urgent-messages", "Urgent messages and scams", "Slow down when a message tries to create fear or urgency.", 6, "complete"),
      lesson("fake-login-pages", "Spot the fake login page", "Compare web addresses and page details before entering a password.", 8, "current"),
      lesson("impersonation-tactics", "Impersonation tactics", "Check identities when someone pretends to be a teacher, friend, or company.", 7, "locked"),
    ],
  },
  {
    id: "safe-browsing-downloads",
    title: "Safe Browsing & Downloads",
    shortTitle: "Safe Browsing",
    description: "Make safer choices around websites, downloads, browser warnings, and public Wi-Fi.",
    icon: "globe",
    color: "green",
    progress: 25,
    mastery: 68,
    completedLessons: 1,
    quizScore: 76,
    lessons: [
      lesson("trustworthy-websites", "Trustworthy websites", "Use several clues to decide whether a website deserves your trust.", 7, "complete"),
      lesson("unsafe-links", "Unsafe links", "Preview and inspect links before opening them.", 6, "available"),
      lesson("downloads-warnings", "Downloads and browser warnings", "Understand warnings and avoid risky files.", 8, "locked"),
      lesson("public-wifi", "Public Wi-Fi", "Protect accounts and private information on shared networks.", 6, "locked"),
    ],
  },
  {
    id: "privacy-digital-footprint",
    title: "Privacy & Digital Footprint",
    shortTitle: "Digital Privacy",
    description: "Control what you share, review app access, and understand what stays online.",
    icon: "fingerprint",
    color: "orange",
    progress: 0,
    mastery: 0,
    completedLessons: 0,
    quizScore: null,
    lessons: [
      lesson("personal-information", "Sharing personal information", "Decide what information is safe to share and with whom.", 7, "available"),
      lesson("app-permissions", "App permissions", "Review camera, microphone, contacts, and location access.", 6, "locked"),
      lesson("social-media-privacy", "Social media privacy", "Use privacy controls and think before posting.", 8, "locked"),
      lesson("location-photo-safety", "Location and photo safety", "Notice how photos and location data can reveal more than expected.", 7, "locked"),
    ],
  },
  {
    id: "incident-response",
    title: "Incident Response",
    shortTitle: "Incident Response",
    description: "Take calm, useful action after a suspicious click, message, or account problem.",
    icon: "shield-alert",
    color: "red",
    progress: 0,
    mastery: 0,
    completedLessons: 0,
    quizScore: null,
    lessons: [
      lesson("after-suspicious-click", "After a suspicious click", "Act quickly without panicking or hiding the mistake.", 7, "available"),
      lesson("reporting-problems", "Reporting problems", "Share the right details with a teacher, parent, or support person.", 6, "locked"),
      lesson("changing-passwords", "Changing passwords safely", "Secure affected accounts in the right order.", 7, "locked"),
      lesson("ask-for-help", "When and how to ask for help", "Know when a trusted adult or teacher should step in.", 6, "locked"),
    ],
  },
];

function lesson(id, title, description, minutes, status) {
  return { id, title, description, minutes, status, xp: 50 };
}

export const achievements = [
  { id: "first-step", title: "First Step", description: "Complete your first lesson.", icon: "footprints", unlocked: true, progress: 100, date: "Oct 18" },
  { id: "quick-learner", title: "Quick Learner", description: "Complete three lessons.", icon: "zap", unlocked: true, progress: 100, date: "Oct 21" },
  { id: "quiz-master", title: "Quiz Master", description: "Score 90% or higher on three quizzes.", icon: "brain", unlocked: true, progress: 100, date: "Nov 26" },
  { id: "security-streak", title: "Security Streak", description: "Learn five days in a row.", icon: "flame", unlocked: true, progress: 100, date: "Nov 30" },
  { id: "account-guardian", title: "Account Guardian", description: "Complete the Account Safety course.", icon: "shield-check", unlocked: true, progress: 60 },
  { id: "phishing-spotter", title: "Phishing Spotter", description: "Pass every phishing activity.", icon: "scan-search", unlocked: false, progress: 50 },
  { id: "safe-surfer", title: "Safe Surfer", description: "Complete the Safe Browsing course.", icon: "globe", unlocked: false, progress: 25 },
  { id: "cyber-ready", title: "Cyber Ready", description: "Finish the complete learning path.", icon: "trophy", unlocked: false, progress: 35 },
];

export const quizHistory = [
  { title: "Account recovery", course: "Account Safety", score: 90, date: "Nov 28", status: "Passed" },
  { title: "Urgent messages", course: "Spotting Phishing", score: 80, date: "Nov 25", status: "Passed" },
  { title: "Password managers", course: "Account Safety", score: 100, date: "Nov 22", status: "Passed" },
  { title: "Trustworthy websites", course: "Safe Browsing", score: 76, date: "Nov 18", status: "Review" },
];

export const weeklyActivity = [
  { day: "Mon", minutes: 18 },
  { day: "Tue", minutes: 32 },
  { day: "Wed", minutes: 12 },
  { day: "Thu", minutes: 45 },
  { day: "Fri", minutes: 25 },
  { day: "Sat", minutes: 0 },
  { day: "Sun", minutes: 0 },
];

export const currentCourse = courses[1];
export const currentLesson = currentCourse.lessons[2];

export function getCourse(courseId) {
  return courses.find((course) => course.id === courseId);
}

export function getLesson(courseId, lessonId) {
  return getCourse(courseId)?.lessons.find((lessonItem) => lessonItem.id === lessonId);
}

export function getQuiz(courseId, lessonId) {
  const course = getCourse(courseId);
  const selectedLesson = getLesson(courseId, lessonId);

  if (!course || !selectedLesson) return null;

  return {
    title: `${selectedLesson.title} check`,
    courseTitle: course.title,
    passingScore: 80,
    questions: [
      {
        id: "clue",
        prompt: "Which clue should make you pause before trusting a login page?",
        options: ["The page has a logo", "The web address is slightly misspelled", "The page uses familiar colors", "The page loads quickly"],
        answer: 1,
        explanation: "A slightly misspelled web address can lead to a copy of a real login page. Check the full address before entering account details.",
      },
      {
        id: "message",
        prompt: "A message says your account closes in ten minutes unless you sign in through its link. What is the safest first step?",
        options: ["Open the link quickly", "Reply with your password", "Open the official website yourself", "Forward it to friends"],
        answer: 2,
        explanation: "Open the service through a saved bookmark or by typing its known address. Urgency is often used to stop people from checking carefully.",
      },
      {
        id: "password",
        prompt: "True or false: A password manager should fill your password on any page that looks correct.",
        options: ["True", "False"],
        answer: 1,
        explanation: "Password managers match the website address. If it does not fill automatically, stop and check the address.",
      },
      {
        id: "clicked",
        prompt: "You entered a password on a suspicious page. What should you do next?",
        options: ["Hide the mistake", "Wait to see what happens", "Change the password through the real site and ask for help", "Delete your browser"],
        answer: 2,
        explanation: "Use the real site to change the password, enable multi-factor authentication if possible, and tell a trusted adult or teacher.",
      },
      {
        id: "secure",
        prompt: "Which detail is useful but not enough by itself to prove a page is safe?",
        options: ["A padlock icon", "The exact official domain", "A password manager match", "Opening the site from a trusted bookmark"],
        answer: 0,
        explanation: "A padlock means the connection is encrypted, but scammers can also use encrypted websites. The exact domain matters.",
      },
    ],
  };
}
