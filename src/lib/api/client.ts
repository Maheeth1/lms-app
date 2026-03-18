// src/lib/api/client.ts
// ─────────────────────────────────────────────────────────────────────────────
// API CLIENT — MOCK MODE
// To connect to your real backend:
//   1. Set BASE_URL = 'http://your-backend.com/api/v1'
//   2. Set MOCK_MODE = false
//   3. All calls will go to real endpoints with JWT auth
// ─────────────────────────────────────────────────────────────────────────────

import type {
  ApiResponse, User, DashboardStats, LiveStats,
  Employee, Course, Quiz, Announcement, Notification,
  LeaderboardEntry, Certificate, CompletionReport,
  OverdueReport, EngagementReport, Enrollment,
  PaginationParams,
} from '@/types';

import {
  MOCK_USER, MOCK_STATS, MOCK_LIVE, MOCK_EMPLOYEES,
  MOCK_COURSES, MOCK_QUIZZES, MOCK_ANNOUNCEMENTS, MOCK_NOTIFICATIONS,
  MOCK_LEADERBOARD, MOCK_CERTIFICATES, MOCK_COMPLETION_REPORT,
  MOCK_OVERDUE_REPORT, MOCK_ENGAGEMENT_REPORT, MOCK_ENROLLMENTS,
} from '@/lib/mock/data';

// ── CONFIG ────────────────────────────────────────────────────────────────────
export const BASE_URL = '/api/v1';   // ← change this to real backend URL
const MOCK_MODE = true;              // ← set false to use real API
const MOCK_DELAY_MS = 400;

// ── INTERNALS ─────────────────────────────────────────────────────────────────
const delay = (ms = MOCK_DELAY_MS) =>
  new Promise<void>((r) => setTimeout(r, ms));

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('lms_token');
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<ApiResponse<T>> {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ── AUTH APIs ─────────────────────────────────────────────────────────────────
export const authApi = {
  login: async (email: string, password: string) => {
    if (MOCK_MODE) {
      await delay();
      if (password.length < 3) throw new Error('Invalid credentials');
      const token = 'mock_jwt_' + Math.random().toString(36).slice(2);
      return { success: true, data: { token, user: MOCK_USER } };
    }
    return request<{ token: string; user: User }>('POST', '/auth/login', { email, password });
  },

  logout: async () => {
    if (MOCK_MODE) { await delay(200); return { success: true, data: null }; }
    return request('POST', '/auth/logout');
  },

  getMe: async () => {
    if (MOCK_MODE) { await delay(200); return { success: true, data: MOCK_USER }; }
    return request<User>('GET', '/auth/me');
  },

  forgotPassword: async (email: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: null, message: 'OTP sent to ' + email }; }
    return request('POST', '/auth/forgot-password', { email });
  },

  resetPassword: async (otp: string, newPassword: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: null }; }
    return request('POST', '/auth/reset-password', { otp, newPassword });
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: null }; }
    return request('PUT', '/auth/change-password', { currentPassword, newPassword });
  },
};

// ── DASHBOARD APIs ────────────────────────────────────────────────────────────
export const dashboardApi = {
  getStats: async () => {
    if (MOCK_MODE) { await delay(); return { success: true, data: MOCK_STATS }; }
    return request<DashboardStats>('GET', '/admin/dashboard/stats');
  },

  getLive: async () => {
    if (MOCK_MODE) {
      await delay(200);
      // Simulate slight variation on each poll
      return {
        success: true,
        data: {
          ...MOCK_LIVE,
          onlineUsers: MOCK_LIVE.onlineUsers + Math.floor(Math.random() * 5 - 2),
          activeLessons: MOCK_LIVE.activeLessons + Math.floor(Math.random() * 3 - 1),
          quizzesInProgress: MOCK_LIVE.quizzesInProgress + Math.floor(Math.random() * 2 - 1),
        } as LiveStats,
      };
    }
    return request<LiveStats>('GET', '/admin/dashboard/live');
  },
};

// ── EMPLOYEE APIs ─────────────────────────────────────────────────────────────
let _employees = [...MOCK_EMPLOYEES];

export const employeeApi = {
  list: async (params?: PaginationParams) => {
    if (MOCK_MODE) {
      await delay();
      let data = [..._employees];
      if (params?.search) {
        const q = params.search.toLowerCase();
        data = data.filter(e =>
          e.name.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q)
        );
      }
      if (params?.status) data = data.filter(e => e.status === params.status);
      return { success: true, data, meta: { total: data.length, page: 1, limit: 50 } };
    }
    return request<Employee[]>('GET', `/admin/employees`);
  },

  getById: async (id: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: _employees.find(e => e.id === id)! }; }
    return request<Employee>('GET', `/admin/employees/${id}`);
  },

  create: async (data: Partial<Employee>) => {
    if (MOCK_MODE) {
      await delay();
      const emp: Employee = { id: `e_${Date.now()}`, status: 'active', enrolled: 0, completed: 0, progress: 0, joinedAt: new Date().toISOString().slice(0, 10), points: 0, ...data } as Employee;
      _employees.push(emp);
      return { success: true, data: emp };
    }
    return request<Employee>('POST', '/admin/employees', data);
  },

  update: async (id: string, data: Partial<Employee>) => {
    if (MOCK_MODE) {
      await delay();
      _employees = _employees.map(e => e.id === id ? { ...e, ...data } : e);
      return { success: true, data: _employees.find(e => e.id === id)! };
    }
    return request<Employee>('PUT', `/admin/employees/${id}`, data);
  },

  delete: async (id: string) => {
    if (MOCK_MODE) {
      await delay();
      _employees = _employees.filter(e => e.id !== id);
      return { success: true, data: null };
    }
    return request('DELETE', `/admin/employees/${id}`);
  },

  toggleStatus: async (id: string, status: 'active' | 'inactive') => {
    if (MOCK_MODE) {
      await delay();
      _employees = _employees.map(e => e.id === id ? { ...e, status } : e);
      return { success: true, data: null };
    }
    return request('PUT', `/admin/employees/${id}/status`, { status });
  },

  getCourses: async (id: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: MOCK_ENROLLMENTS.filter(e => e.employeeId === id) }; }
    return request<Enrollment[]>('GET', `/admin/employees/${id}/courses`);
  },

  getCertificates: async (id: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: MOCK_CERTIFICATES.filter(c => c.employeeId === id) }; }
    return request<Certificate[]>('GET', `/admin/employees/${id}/certificates`);
  },
};

// ── COURSE APIs ────────────────────────────────────────────────────────────────
let _courses = [...MOCK_COURSES];

export const courseApi = {
  list: async (params?: PaginationParams) => {
    if (MOCK_MODE) {
      await delay();
      let data = [..._courses];
      if (params?.search) {
        const q = params.search.toLowerCase();
        data = data.filter(c => c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
      }
      if (params?.status) data = data.filter(c => c.status === params.status);
      return { success: true, data, meta: { total: data.length, page: 1, limit: 50 } };
    }
    return request<Course[]>('GET', '/admin/courses');
  },

  getById: async (id: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: _courses.find(c => c.id === id)! }; }
    return request<Course>('GET', `/admin/courses/${id}`);
  },

  create: async (data: Partial<Course>) => {
    if (MOCK_MODE) {
      await delay();
      const course: Course = { id: `c_${Date.now()}`, status: 'draft', enrolled: 0, completed: 0, avgScore: 0, modules: 0, lessons: 0, createdAt: new Date().toISOString().slice(0, 10), passingScore: 70, ...data } as Course;
      _courses.push(course);
      return { success: true, data: course };
    }
    return request<Course>('POST', '/admin/courses', data);
  },

  update: async (id: string, data: Partial<Course>) => {
    if (MOCK_MODE) {
      await delay();
      _courses = _courses.map(c => c.id === id ? { ...c, ...data } : c);
      return { success: true, data: _courses.find(c => c.id === id)! };
    }
    return request<Course>('PUT', `/admin/courses/${id}`, data);
  },

  delete: async (id: string) => {
    if (MOCK_MODE) {
      await delay();
      _courses = _courses.filter(c => c.id !== id);
      return { success: true, data: null };
    }
    return request('DELETE', `/admin/courses/${id}`);
  },

  publish: async (id: string) => {
    if (MOCK_MODE) {
      await delay();
      _courses = _courses.map(c => c.id === id ? { ...c, status: 'published' as const } : c);
      return { success: true, data: null };
    }
    return request('PUT', `/admin/courses/${id}/publish`);
  },

  unpublish: async (id: string) => {
    if (MOCK_MODE) {
      await delay();
      _courses = _courses.map(c => c.id === id ? { ...c, status: 'draft' as const } : c);
      return { success: true, data: null };
    }
    return request('PUT', `/admin/courses/${id}/unpublish`);
  },

  getStats: async (id: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: { completionRate: 65, avgScore: 82, timeSpentHours: 240 } }; }
    return request('GET', `/admin/courses/${id}/stats`);
  },
};

// ── QUIZ APIs ─────────────────────────────────────────────────────────────────
let _quizzes = [...MOCK_QUIZZES];

export const quizApi = {
  list: async () => {
    if (MOCK_MODE) { await delay(); return { success: true, data: _quizzes }; }
    return request<Quiz[]>('GET', '/admin/quizzes');
  },

  getById: async (id: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: _quizzes.find(q => q.id === id)! }; }
    return request<Quiz>('GET', `/admin/quizzes/${id}`);
  },

  create: async (data: Partial<Quiz>) => {
    if (MOCK_MODE) {
      await delay();
      const quiz: Quiz = { id: `q_${Date.now()}`, attempts: 0, avgScore: 0, passRate: 0, questions: [], passingScore: 70, courseId: '', course: '', ...data } as Quiz;
      _quizzes.push(quiz);
      return { success: true, data: quiz };
    }
    return request<Quiz>('POST', '/admin/quizzes', data);
  },

  delete: async (id: string) => {
    if (MOCK_MODE) {
      await delay();
      _quizzes = _quizzes.filter(q => q.id !== id);
      return { success: true, data: null };
    }
    return request('DELETE', `/admin/quizzes/${id}`);
  },

  getResults: async (id: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: [] }; }
    return request('GET', `/admin/quizzes/${id}/results`);
  },
};

// ── ENROLLMENT APIs ────────────────────────────────────────────────────────────
export const enrollmentApi = {
  list: async () => {
    if (MOCK_MODE) { await delay(); return { success: true, data: MOCK_ENROLLMENTS }; }
    return request<Enrollment[]>('GET', '/admin/enrollments');
  },

  enroll: async (employeeId: string, courseId: string, deadline?: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: null }; }
    return request('POST', '/admin/enrollments', { employeeId, courseId, deadline });
  },

  bulkEnroll: async (employeeIds: string[], courseIds: string[]) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: null }; }
    return request('POST', '/admin/enrollments/bulk', { employeeIds, courseIds });
  },

  remove: async (id: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: null }; }
    return request('DELETE', `/admin/enrollments/${id}`);
  },

  extendDeadline: async (id: string, newDeadline: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: null }; }
    return request('PUT', `/admin/enrollments/${id}/extend-deadline`, { deadline: newDeadline });
  },
};

// ── ANNOUNCEMENT APIs ──────────────────────────────────────────────────────────
let _announcements = [...MOCK_ANNOUNCEMENTS];

export const announcementApi = {
  list: async () => {
    if (MOCK_MODE) { await delay(); return { success: true, data: _announcements }; }
    return request<Announcement[]>('GET', '/admin/announcements');
  },

  create: async (data: Partial<Announcement>) => {
    if (MOCK_MODE) {
      await delay();
      const ann: Announcement = { id: `a_${Date.now()}`, date: new Date().toISOString().slice(0, 10), author: 'Arjun Sharma', ...data } as Announcement;
      _announcements = [ann, ..._announcements];
      return { success: true, data: ann };
    }
    return request<Announcement>('POST', '/admin/announcements', data);
  },

  update: async (id: string, data: Partial<Announcement>) => {
    if (MOCK_MODE) {
      await delay();
      _announcements = _announcements.map(a => a.id === id ? { ...a, ...data } : a);
      return { success: true, data: _announcements.find(a => a.id === id)! };
    }
    return request<Announcement>('PUT', `/admin/announcements/${id}`, data);
  },

  delete: async (id: string) => {
    if (MOCK_MODE) {
      await delay();
      _announcements = _announcements.filter(a => a.id !== id);
      return { success: true, data: null };
    }
    return request('DELETE', `/admin/announcements/${id}`);
  },
};

// ── REPORT APIs ────────────────────────────────────────────────────────────────
export const reportApi = {
  getCompletion: async () => {
    if (MOCK_MODE) { await delay(); return { success: true, data: MOCK_COMPLETION_REPORT }; }
    return request<CompletionReport[]>('GET', '/admin/reports/completion');
  },

  getOverdue: async () => {
    if (MOCK_MODE) { await delay(); return { success: true, data: MOCK_OVERDUE_REPORT }; }
    return request<OverdueReport[]>('GET', '/admin/reports/overdue');
  },

  getEngagement: async () => {
    if (MOCK_MODE) { await delay(); return { success: true, data: MOCK_ENGAGEMENT_REPORT }; }
    return request<EngagementReport[]>('GET', '/admin/reports/engagement');
  },

  export: async (type: 'csv' | 'pdf', reportType: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: { url: '#' } }; }
    return request('POST', '/admin/reports/export', { type, reportType });
  },
};

// ── NOTIFICATION APIs ──────────────────────────────────────────────────────────
let _notifications = [...MOCK_NOTIFICATIONS];

export const notificationApi = {
  list: async () => {
    if (MOCK_MODE) { await delay(150); return { success: true, data: _notifications }; }
    return request<Notification[]>('GET', '/notifications');
  },

  markRead: async (id: string) => {
    if (MOCK_MODE) {
      _notifications = _notifications.map(n => n.id === id ? { ...n, read: true } : n);
      return { success: true, data: null };
    }
    return request('PUT', `/notifications/${id}/read`);
  },

  markAllRead: async () => {
    if (MOCK_MODE) {
      _notifications = _notifications.map(n => ({ ...n, read: true }));
      return { success: true, data: null };
    }
    return request('PUT', '/notifications/read-all');
  },
};

// ── LEADERBOARD APIs ───────────────────────────────────────────────────────────
export const leaderboardApi = {
  list: async () => {
    if (MOCK_MODE) { await delay(); return { success: true, data: MOCK_LEADERBOARD }; }
    return request<LeaderboardEntry[]>('GET', '/employee/leaderboard');
  },
};

// ── CERTIFICATE APIs ───────────────────────────────────────────────────────────
export const certificateApi = {
  list: async () => {
    if (MOCK_MODE) { await delay(); return { success: true, data: MOCK_CERTIFICATES }; }
    return request<Certificate[]>('GET', '/admin/certificates');
  },

  issue: async (employeeId: string, courseId: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: null }; }
    return request('POST', '/admin/certificates/issue', { employeeId, courseId });
  },

  revoke: async (id: string) => {
    if (MOCK_MODE) { await delay(); return { success: true, data: null }; }
    return request('DELETE', `/admin/certificates/${id}`);
  },
};
