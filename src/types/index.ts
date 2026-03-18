// src/types/index.ts

export type UserRole = 'super_admin' | 'admin' | 'employee';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  orgId?: string;
  orgName?: string;
  department?: string;
  points?: number;
  badges?: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface DashboardStats {
  activeUsers: number;
  completionRate: number;
  overdueCount: number;
  onlineNow: number;
  totalCourses: number;
  certificatesIssued: number;
  totalEmployees: number;
  publishedCourses: number;
}

export interface LiveStats {
  onlineUsers: number;
  activeLessons: number;
  quizzesInProgress: number;
  recentCompletions: RecentCompletion[];
}

export interface RecentCompletion {
  id: string;
  employeeName: string;
  courseName: string;
  completedAt: string;
}

export type EmployeeStatus = 'active' | 'inactive';

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  status: EmployeeStatus;
  enrolled: number;
  completed: number;
  progress: number;
  joinedAt: string;
  lastActive?: string;
  points?: number;
}

export type CourseStatus = 'draft' | 'published' | 'archived';

export interface Course {
  id: string;
  title: string;
  category: string;
  status: CourseStatus;
  enrolled: number;
  completed: number;
  avgScore: number;
  duration: string;
  modules: number;
  lessons: number;
  description?: string;
  thumbnail?: string;
  createdAt: string;
  passingScore?: number;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  type: 'video' | 'document' | 'quiz';
  duration?: string;
  order: number;
}

export type QuestionType = 'mcq' | 'true_false' | 'multi_select';

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options: string[];
  correctAnswer: number | number[];
}

export interface Quiz {
  id: string;
  title: string;
  courseId: string;
  course: string;
  attempts: number;
  avgScore: number;
  passRate: number;
  timeLimit?: number;
  maxAttempts?: number;
  passingScore: number;
  questions: Question[];
}

export interface Enrollment {
  id: string;
  employeeId: string;
  employeeName: string;
  courseId: string;
  courseName: string;
  status: 'active' | 'completed' | 'overdue';
  progress: number;
  enrolledAt: string;
  deadline?: string;
  completedAt?: string;
}

export type AnnouncementPriority = 'normal' | 'high';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  date: string;
  targets: string;
  author: string;
}

export interface Certificate {
  id: string;
  employeeId: string;
  employeeName: string;
  courseId: string;
  courseName: string;
  issuedAt: string;
  verifyToken: string;
  score: number;
}

export type NotifType = 'completion' | 'alert' | 'enrollment' | 'achievement' | 'message';

export interface Notification {
  id: string;
  text: string;
  time: string;
  read: boolean;
  type: NotifType;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  points: number;
  badges: number;
  dept: string;
  completedCourses: number;
}

export interface CompletionReport {
  courseId: string;
  courseName: string;
  rate: number;
  enrolled: number;
  completed: number;
  avgScore: number;
}

export interface OverdueReport {
  employeeId: string;
  employee: string;
  course: string;
  daysOverdue: number;
  dept: string;
  deadline: string;
}

export interface EngagementReport {
  employeeId: string;
  employee: string;
  dept: string;
  loginCount: number;
  timeSpentHours: number;
  lastActive: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}
