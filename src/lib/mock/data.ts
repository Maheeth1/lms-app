// src/lib/mock/data.ts
import type {
  User, DashboardStats, LiveStats, Employee, Course, Quiz,
  Announcement, Notification, LeaderboardEntry, Certificate,
  CompletionReport, OverdueReport, EngagementReport, Enrollment
} from '@/types';

export const MOCK_USER: User = {
  id: 'u1',
  name: 'Arjun Sharma',
  email: 'arjun@techcorp.in',
  role: 'admin',
  orgId: 'org1',
  orgName: 'TechCorp India',
  department: 'Engineering',
  points: 3400,
  badges: 9,
};

export const MOCK_STATS: DashboardStats = {
  activeUsers: 284,
  completionRate: 73,
  overdueCount: 12,
  onlineNow: 47,
  totalCourses: 38,
  certificatesIssued: 156,
  totalEmployees: 310,
  publishedCourses: 34,
};

export const MOCK_LIVE: LiveStats = {
  onlineUsers: 47,
  activeLessons: 23,
  quizzesInProgress: 8,
  recentCompletions: [
    { id: 'rc1', employeeName: 'Priya Mehta', courseName: 'Data Privacy & GDPR', completedAt: '2 min ago' },
    { id: 'rc2', employeeName: 'Rahul Verma', courseName: 'Leadership Essentials', completedAt: '8 min ago' },
    { id: 'rc3', employeeName: 'Divya Nair', courseName: 'AWS Cloud Fundamentals', completedAt: '15 min ago' },
  ],
};

export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'e1', name: 'Priya Mehta', email: 'priya@techcorp.in', department: 'Engineering', status: 'active', enrolled: 4, completed: 2, progress: 68, joinedAt: '2024-01-15', lastActive: '2 hours ago', points: 2380 },
  { id: 'e2', name: 'Rahul Verma', email: 'rahul@techcorp.in', department: 'Sales', status: 'active', enrolled: 3, completed: 3, progress: 100, joinedAt: '2024-02-20', lastActive: '30 min ago', points: 2610 },
  { id: 'e3', name: 'Sneha Patel', email: 'sneha@techcorp.in', department: 'HR', status: 'active', enrolled: 5, completed: 1, progress: 34, joinedAt: '2024-03-05', lastActive: '1 day ago', points: 1420 },
  { id: 'e4', name: 'Kiran Rao', email: 'kiran@techcorp.in', department: 'Engineering', status: 'inactive', enrolled: 2, completed: 0, progress: 12, joinedAt: '2023-11-10', lastActive: '7 days ago', points: 340 },
  { id: 'e5', name: 'Divya Nair', email: 'divya@techcorp.in', department: 'Marketing', status: 'active', enrolled: 6, completed: 4, progress: 85, joinedAt: '2024-01-08', lastActive: '15 min ago', points: 2840 },
  { id: 'e6', name: 'Arun Kumar', email: 'arun@techcorp.in', department: 'Finance', status: 'active', enrolled: 3, completed: 2, progress: 71, joinedAt: '2024-04-01', lastActive: '3 hours ago', points: 1950 },
  { id: 'e7', name: 'Meera Iyer', email: 'meera@techcorp.in', department: 'Operations', status: 'active', enrolled: 4, completed: 3, progress: 88, joinedAt: '2023-12-20', lastActive: '1 hour ago', points: 2100 },
  { id: 'e8', name: 'Vikram Singh', email: 'vikram@techcorp.in', department: 'Engineering', status: 'active', enrolled: 5, completed: 2, progress: 52, joinedAt: '2024-05-15', lastActive: '4 hours ago', points: 1670 },
];

export const MOCK_COURSES: Course[] = [
  { id: 'c1', title: 'React Advanced Patterns', category: 'Tech', status: 'published', enrolled: 48, completed: 31, avgScore: 82, duration: '6h 30m', modules: 5, lessons: 24, description: 'Master advanced React patterns including HOCs, render props, compound components, and custom hooks.', createdAt: '2026-01-10', passingScore: 70 },
  { id: 'c2', title: 'Leadership Essentials', category: 'Soft Skills', status: 'published', enrolled: 92, completed: 67, avgScore: 78, duration: '4h 15m', modules: 4, lessons: 18, description: 'Core leadership skills for new and aspiring managers.', createdAt: '2026-01-15', passingScore: 65 },
  { id: 'c3', title: 'Data Privacy & GDPR', category: 'Compliance', status: 'published', enrolled: 284, completed: 198, avgScore: 91, duration: '2h 45m', modules: 3, lessons: 12, description: 'Mandatory compliance training covering GDPR and data privacy best practices.', createdAt: '2026-01-05', passingScore: 80 },
  { id: 'c4', title: 'AWS Cloud Fundamentals', category: 'Tech', status: 'draft', enrolled: 0, completed: 0, avgScore: 0, duration: '8h 00m', modules: 7, lessons: 32, description: 'Introduction to AWS services, architecture, and cloud computing concepts.', createdAt: '2026-03-01', passingScore: 75 },
  { id: 'c5', title: 'Sales Negotiation Mastery', category: 'Sales', status: 'published', enrolled: 34, completed: 18, avgScore: 74, duration: '3h 20m', modules: 4, lessons: 16, description: 'Advanced negotiation techniques for enterprise sales.', createdAt: '2026-02-10', passingScore: 65 },
  { id: 'c6', title: 'Financial Modelling Basics', category: 'Finance', status: 'published', enrolled: 22, completed: 12, avgScore: 69, duration: '5h 00m', modules: 5, lessons: 20, description: 'Build financial models using Excel for business analysis.', createdAt: '2026-02-20', passingScore: 70 },
];

export const MOCK_QUIZZES: Quiz[] = [
  { id: 'q1', title: 'React Hooks Quiz', courseId: 'c1', course: 'React Advanced Patterns', attempts: 45, avgScore: 79, passRate: 84, timeLimit: 20, maxAttempts: 3, passingScore: 70, questions: [] },
  { id: 'q2', title: 'Leadership Styles Assessment', courseId: 'c2', course: 'Leadership Essentials', attempts: 88, avgScore: 81, passRate: 91, timeLimit: 30, maxAttempts: 2, passingScore: 65, questions: [] },
  { id: 'q3', title: 'GDPR Final Exam', courseId: 'c3', course: 'Data Privacy & GDPR', attempts: 201, avgScore: 93, passRate: 97, timeLimit: 45, maxAttempts: 3, passingScore: 80, questions: [] },
  { id: 'q4', title: 'Sales Objection Handling Quiz', courseId: 'c5', course: 'Sales Negotiation Mastery', attempts: 31, avgScore: 72, passRate: 78, timeLimit: 25, maxAttempts: 3, passingScore: 65, questions: [] },
  { id: 'q5', title: 'Financial Ratios Assessment', courseId: 'c6', course: 'Financial Modelling Basics', attempts: 18, avgScore: 66, passRate: 61, timeLimit: 35, maxAttempts: 3, passingScore: 70, questions: [] },
];

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  { id: 'a1', title: 'Q1 Training Completion Drive', content: 'All employees must complete mandatory compliance courses by March 31st. Incomplete courses will be escalated to department heads.', priority: 'high', date: '2026-03-15', targets: 'All Employees', author: 'Arjun Sharma' },
  { id: 'a2', title: 'New Course: AWS Cloud Fundamentals', content: "We've added AWS Cloud Fundamentals to our course catalog. Engineering team members are encouraged to enrol.", priority: 'normal', date: '2026-03-10', targets: 'Engineering', author: 'Arjun Sharma' },
  { id: 'a3', title: 'Platform Maintenance: March 20', content: 'The LMS will be unavailable from 2:00 AM to 4:00 AM IST on March 20th for scheduled maintenance.', priority: 'high', date: '2026-03-08', targets: 'All Employees', author: 'System Admin' },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', text: 'Priya Mehta completed React Advanced Patterns', time: '5 min ago', read: false, type: 'completion' },
  { id: 'n2', text: '3 employees have overdue courses — action needed', time: '1 hr ago', read: false, type: 'alert' },
  { id: 'n3', text: 'New enrollment request from Kiran Rao', time: '2 hr ago', read: false, type: 'enrollment' },
  { id: 'n4', text: 'GDPR Final Exam pass rate hit 97%', time: '3 hr ago', read: true, type: 'achievement' },
  { id: 'n5', text: 'Divya Nair earned the "Fast Learner" badge', time: '5 hr ago', read: true, type: 'achievement' },
  { id: 'n6', text: 'New message from Rahul Verma', time: '1 day ago', read: true, type: 'message' },
];

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, userId: 'e5', name: 'Divya Nair', points: 2840, badges: 8, dept: 'Marketing', completedCourses: 4 },
  { rank: 2, userId: 'e2', name: 'Rahul Verma', points: 2610, badges: 6, dept: 'Sales', completedCourses: 3 },
  { rank: 3, userId: 'e1', name: 'Priya Mehta', points: 2380, badges: 5, dept: 'Engineering', completedCourses: 2 },
  { rank: 4, userId: 'e7', name: 'Meera Iyer', points: 2100, badges: 4, dept: 'Operations', completedCourses: 3 },
  { rank: 5, userId: 'e6', name: 'Arun Kumar', points: 1950, badges: 4, dept: 'Finance', completedCourses: 2 },
  { rank: 6, userId: 'e8', name: 'Vikram Singh', points: 1670, badges: 3, dept: 'Engineering', completedCourses: 2 },
  { rank: 7, userId: 'e3', name: 'Sneha Patel', points: 1420, badges: 3, dept: 'HR', completedCourses: 1 },
  { rank: 8, userId: 'e4', name: 'Kiran Rao', points: 340, badges: 1, dept: 'Engineering', completedCourses: 0 },
];

export const MOCK_CERTIFICATES: Certificate[] = [
  { id: 'cert1', employeeId: 'e2', employeeName: 'Rahul Verma', courseId: 'c3', courseName: 'Data Privacy & GDPR', issuedAt: '2026-03-01', verifyToken: 'tok_abc123', score: 94 },
  { id: 'cert2', employeeId: 'e5', employeeName: 'Divya Nair', courseId: 'c2', courseName: 'Leadership Essentials', issuedAt: '2026-02-20', verifyToken: 'tok_def456', score: 88 },
  { id: 'cert3', employeeId: 'e1', employeeName: 'Priya Mehta', courseId: 'c3', courseName: 'Data Privacy & GDPR', issuedAt: '2026-02-14', verifyToken: 'tok_ghi789', score: 91 },
];

export const MOCK_COMPLETION_REPORT: CompletionReport[] = [
  { courseId: 'c3', courseName: 'Data Privacy & GDPR', rate: 70, enrolled: 284, completed: 198, avgScore: 91 },
  { courseId: 'c2', courseName: 'Leadership Essentials', rate: 73, enrolled: 92, completed: 67, avgScore: 78 },
  { courseId: 'c1', courseName: 'React Advanced Patterns', rate: 65, enrolled: 48, completed: 31, avgScore: 82 },
  { courseId: 'c5', courseName: 'Sales Negotiation Mastery', rate: 53, enrolled: 34, completed: 18, avgScore: 74 },
  { courseId: 'c6', courseName: 'Financial Modelling Basics', rate: 55, enrolled: 22, completed: 12, avgScore: 69 },
  { courseId: 'c4', courseName: 'AWS Cloud Fundamentals', rate: 0, enrolled: 0, completed: 0, avgScore: 0 },
];

export const MOCK_OVERDUE_REPORT: OverdueReport[] = [
  { employeeId: 'e4', employee: 'Kiran Rao', course: 'Data Privacy & GDPR', daysOverdue: 12, dept: 'Engineering', deadline: '2026-03-06' },
  { employeeId: 'e3', employee: 'Sneha Patel', course: 'Leadership Essentials', daysOverdue: 5, dept: 'HR', deadline: '2026-03-13' },
  { employeeId: 'e6', employee: 'Arun Kumar', course: 'Sales Negotiation Mastery', daysOverdue: 3, dept: 'Finance', deadline: '2026-03-15' },
];

export const MOCK_ENGAGEMENT_REPORT: EngagementReport[] = [
  { employeeId: 'e5', employee: 'Divya Nair', dept: 'Marketing', loginCount: 42, timeSpentHours: 28.5, lastActive: '15 min ago' },
  { employeeId: 'e2', employee: 'Rahul Verma', dept: 'Sales', loginCount: 38, timeSpentHours: 22.0, lastActive: '30 min ago' },
  { employeeId: 'e1', employee: 'Priya Mehta', dept: 'Engineering', loginCount: 35, timeSpentHours: 20.5, lastActive: '2 hr ago' },
  { employeeId: 'e7', employee: 'Meera Iyer', dept: 'Operations', loginCount: 30, timeSpentHours: 18.0, lastActive: '1 hr ago' },
  { employeeId: 'e6', employee: 'Arun Kumar', dept: 'Finance', loginCount: 25, timeSpentHours: 14.0, lastActive: '3 hr ago' },
  { employeeId: 'e8', employee: 'Vikram Singh', dept: 'Engineering', loginCount: 22, timeSpentHours: 12.5, lastActive: '4 hr ago' },
];

export const MOCK_ENROLLMENTS: Enrollment[] = [
  { id: 'en1', employeeId: 'e1', employeeName: 'Priya Mehta', courseId: 'c1', courseName: 'React Advanced Patterns', status: 'active', progress: 68, enrolledAt: '2026-02-01', deadline: '2026-04-01' },
  { id: 'en2', employeeId: 'e2', employeeName: 'Rahul Verma', courseId: 'c3', courseName: 'Data Privacy & GDPR', status: 'completed', progress: 100, enrolledAt: '2026-01-15', completedAt: '2026-03-01' },
  { id: 'en3', employeeId: 'e4', employeeName: 'Kiran Rao', courseId: 'c3', courseName: 'Data Privacy & GDPR', status: 'overdue', progress: 15, enrolledAt: '2026-01-20', deadline: '2026-03-06' },
];
