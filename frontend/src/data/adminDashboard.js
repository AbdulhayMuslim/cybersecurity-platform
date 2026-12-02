export const adminCourses = [
  { id: "account-safety", title: "Account Safety", category: "Fundamentals", lessons: 4, students: 842, completion: 78, status: "Published", updated: "Today" },
  { id: "phishing-social-engineering", title: "Phishing & Social Engineering", category: "Threat awareness", lessons: 6, students: 691, completion: 64, status: "Published", updated: "Yesterday" },
  { id: "safe-browsing", title: "Safe Browsing", category: "Web security", lessons: 4, students: 534, completion: 52, status: "Published", updated: "3 days ago" },
  { id: "device-security", title: "Device Security", category: "Endpoint safety", lessons: 5, students: 0, completion: 0, status: "Draft", updated: "4 days ago" },
  { id: "privacy-basics", title: "Privacy Basics", category: "Privacy", lessons: 3, students: 0, completion: 0, status: "Review", updated: "1 week ago" },
];

export const adminLessons = [
  { title: "Build a Strong Password", course: "Account Safety", type: "Interactive", duration: "8 min", status: "Published" },
  { title: "Turn On Two-Factor Authentication", course: "Account Safety", type: "Guide", duration: "6 min", status: "Published" },
  { title: "Spot the Fake Login Page", course: "Phishing & Social Engineering", type: "Scenario", duration: "10 min", status: "Published" },
  { title: "Check Links Before You Click", course: "Phishing & Social Engineering", type: "Interactive", duration: "7 min", status: "Review" },
  { title: "Keep Your Devices Updated", course: "Device Security", type: "Guide", duration: "5 min", status: "Draft" },
];

export const adminQuizzes = [
  { title: "Account Safety Check", course: "Account Safety", questions: 8, attempts: 727, average: 86, status: "Published" },
  { title: "Phishing Spotter", course: "Phishing & Social Engineering", questions: 10, attempts: 608, average: 79, status: "Published" },
  { title: "Safe Browsing Review", course: "Safe Browsing", questions: 7, attempts: 422, average: 83, status: "Published" },
  { title: "Device Security Review", course: "Device Security", questions: 6, attempts: 0, average: 0, status: "Draft" },
];

export const adminStudents = [
  { name: "Alex Student", email: "alex@example.com", courses: 3, progress: 58, lastActive: "2 min ago", status: "Active" },
  { name: "Mina Rahimi", email: "mina@example.com", courses: 4, progress: 82, lastActive: "1 hour ago", status: "Active" },
  { name: "Omid Ahmadi", email: "omid@example.com", courses: 2, progress: 35, lastActive: "Yesterday", status: "Active" },
  { name: "Sara Karimi", email: "sara@example.com", courses: 1, progress: 12, lastActive: "8 days ago", status: "Inactive" },
  { name: "Farid Azizi", email: "farid@example.com", courses: 4, progress: 100, lastActive: "Today", status: "Active" },
];

export const adminAchievements = [
  { title: "Account Guardian", requirement: "Complete Account Safety", unlocked: 624, status: "Active" },
  { title: "Phishing Spotter", requirement: "Score 90% on Phishing Spotter", unlocked: 318, status: "Active" },
  { title: "Quick Learner", requirement: "Complete 3 lessons in one day", unlocked: 207, status: "Active" },
  { title: "Perfect Score", requirement: "Score 100% on any quiz", unlocked: 145, status: "Active" },
  { title: "Security Champion", requirement: "Complete every course", unlocked: 0, status: "Draft" },
];
