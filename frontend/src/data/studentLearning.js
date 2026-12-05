import { lessonSteps } from "./lessonSteps";

export const student = {
  name: "Alex Student",
  firstName: "Alex",
  initials: "AS",
  level: 4,
  xp: 1280,
  nextLevelXp: 1500,
  streak: 5,
  bestStreak: 8,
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
      lesson("strong-passwords", "Strong passwords", "Create passwords that are difficult to guess and easy for you to manage.", "complete"),
      lesson("password-managers", "Password managers", "See how a password manager stores unique passwords safely.", "complete"),
      lesson("multi-factor-authentication", "Multi-factor authentication", "Add a second check that protects your account if a password leaks.", "complete"),
      lesson("account-recovery", "Account recovery", "Recover access without giving personal details to the wrong person.", "complete"),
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
      lesson("suspicious-emails", "Suspicious emails", "Inspect the sender, request, links, and tone before you respond.", "complete"),
      lesson("urgent-messages", "Urgent messages and scams", "Slow down when a message tries to create fear or urgency.", "complete"),
      lesson("fake-login-pages", "Spot the fake login page", "Compare web addresses and page details before entering a password.", "current"),
      lesson("impersonation-tactics", "Impersonation tactics", "Check identities when someone pretends to be a teacher, friend, or company.", "locked"),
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
      lesson("trustworthy-websites", "Trustworthy websites", "Use several clues to decide whether a website deserves your trust.", "complete"),
      lesson("unsafe-links", "Unsafe links", "Preview and inspect links before opening them.", "available"),
      lesson("downloads-warnings", "Downloads and browser warnings", "Understand warnings and avoid risky files.", "locked"),
      lesson("public-wifi", "Public Wi-Fi", "Protect accounts and private information on shared networks.", "locked"),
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
      lesson("personal-information", "Sharing personal information", "Decide what information is safe to share and with whom.", "available"),
      lesson("app-permissions", "App permissions", "Review camera, microphone, contacts, and location access.", "locked"),
      lesson("social-media-privacy", "Social media privacy", "Use privacy controls and think before posting.", "locked"),
      lesson("location-photo-safety", "Location and photo safety", "Notice how photos and location data can reveal more than expected.", "locked"),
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
      lesson("after-suspicious-click", "After a suspicious click", "Act quickly without panicking or hiding the mistake.", "available"),
      lesson("reporting-problems", "Reporting problems", "Share the right details with a teacher, parent, or support person.", "locked"),
      lesson("changing-passwords", "Changing passwords safely", "Secure affected accounts in the right order.", "locked"),
      lesson("ask-for-help", "When and how to ask for help", "Know when a trusted adult or teacher should step in.", "locked"),
    ],
  },
];

function lesson(id, title, description, status) {
  return { id, title, description, status, xp: 50, quizzes: [{ id: "knowledge-check", title: `${title} check`, passingScore: 80 }] };
}

// Each achievement card is a level. Levels own courses, courses own lessons,
// and lessons own the quizzes required for completion.
export const levels = [
  { id: "foundations", title: "Level 1: Foundations", description: "Build safe account habits and learn to spot phishing.", icon: "shield-check", courseIds: ["password-account-safety", "phishing-social-engineering"] },
  { id: "digital-safety", title: "Level 2: Digital Safety", description: "Practice safer browsing and protect your privacy.", icon: "globe", courseIds: ["safe-browsing-downloads", "privacy-digital-footprint"] },
  { id: "cyber-ready", title: "Level 3: Cyber Ready", description: "Learn what to do when something goes wrong.", icon: "trophy", courseIds: ["incident-response"] },
];


export function getCourse(courseId) {
  return courses.find((course) => course.id === courseId);
}

export function getLesson(courseId, lessonId) {
  return getCourse(courseId)?.lessons.find((lessonItem) => lessonItem.id === lessonId);
}

export function getQuiz(courseId, lessonId, quizId = "knowledge-check") {
  const course = getCourse(courseId);
  const selectedLesson = getLesson(courseId, lessonId);

  const quiz = selectedLesson?.quizzes.find((item) => item.id === quizId);
  if (!course || !quiz) return null;

  const content = lessonSteps[lessonId];
  if (!content) return null;
  const lessonIndex = course.lessons.findIndex((item) => item.id === lessonId);
  const otherLessons = course.lessons.filter((item) => item.id !== lessonId);
  const ideas = otherLessons.map((item) => lessonSteps[item.id].idea);
  const cues = otherLessons.map((item) => lessonSteps[item.id].cue);
  const examples = otherLessons.map((item) => lessonSteps[item.id].example);
  const outcomes = otherLessons.map((item) => lessonSteps[item.id].feedback);
  const placeAnswer = (answer, alternatives, offset) => {
    const options = [answer, ...alternatives.slice(0, 3)];
    const position = (lessonIndex + offset) % options.length;
    options.splice(0, 1);
    options.splice(position, 0, answer);
    return { options, answer: position };
  };

  return {
    ...quiz,
    courseTitle: course.title,
    questions: [
      {
        id: "decision",
        prompt: content.question,
        options: content.options,
        answer: content.answer,
        explanation: content.feedback,
      },
      {
        id: "key-idea",
        prompt: `Which key idea belongs to “${selectedLesson.title}”?`,
        ...placeAnswer(content.idea, ideas, 1),
        explanation: content.example,
      },
      {
        id: "reminder",
        prompt: `Which reminder helps with “${selectedLesson.title}”?`,
        ...placeAnswer(content.cue, cues, 2),
        explanation: content.cue,
      },
      {
        id: "example",
        prompt: `Which example was used in “${selectedLesson.title}”?`,
        ...placeAnswer(content.example, examples, 3),
        explanation: content.example,
      },
      {
        id: "outcome",
        prompt: `What does the “${selectedLesson.title}” lesson help you understand?`,
        ...placeAnswer(content.feedback, outcomes, 0),
        explanation: content.feedback,
      },
    ],
  };
}
