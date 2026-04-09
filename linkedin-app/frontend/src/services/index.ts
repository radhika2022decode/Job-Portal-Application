import api from './api';
import { AuthResponse, User, Post, Comment, Connection, Job, JobApplication, Notification, Page } from '../types';

// AUTH
export const authService = {
  register: (data: any) => api.post<AuthResponse>('/auth/register', data).then(r => r.data),
  login: (data: any) => api.post<AuthResponse>('/auth/login', data).then(r => r.data),
};

// USERS
export const userService = {
  getMe: () => api.get<User>('/users/me').then(r => r.data),
  getById: (id: number) => api.get<User>(`/users/${id}`).then(r => r.data),
  updateProfile: (data: any) => api.put<User>('/users/me', data).then(r => r.data),
  uploadProfilePicture: (file: File) => {
    const fd = new FormData(); fd.append('file', file);
    return api.post<User>('/users/me/profile-picture', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
  uploadCoverImage: (file: File) => {
    const fd = new FormData(); fd.append('file', file);
    return api.post<User>('/users/me/cover-image', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
  search: (keyword: string) => api.get<User[]>(`/users/search?keyword=${keyword}`).then(r => r.data),
  addExperience: (data: any) => api.post('/users/me/experience', data).then(r => r.data),
  updateExperience: (id: number, data: any) => api.put(`/users/me/experience/${id}`, data).then(r => r.data),
  deleteExperience: (id: number) => api.delete(`/users/me/experience/${id}`).then(r => r.data),
  addEducation: (data: any) => api.post('/users/me/education', data).then(r => r.data),
  updateEducation: (id: number, data: any) => api.put(`/users/me/education/${id}`, data).then(r => r.data),
  deleteEducation: (id: number) => api.delete(`/users/me/education/${id}`).then(r => r.data),
  addSkill: (data: any) => api.post('/users/me/skills', data).then(r => r.data),
  deleteSkill: (id: number) => api.delete(`/users/me/skills/${id}`).then(r => r.data),
};

// POSTS
export const postService = {
  create: (data: any) => api.post<Post>('/posts', data).then(r => r.data),
  getById: (id: number) => api.get<Post>(`/posts/${id}`).then(r => r.data),
  getFeed: (page = 0, size = 10) => api.get<Page<Post>>(`/posts/feed?page=${page}&size=${size}`).then(r => r.data),
  getAll: (page = 0, size = 10) => api.get<Page<Post>>(`/posts?page=${page}&size=${size}`).then(r => r.data),
  getUserPosts: (userId: number) => api.get<Post[]>(`/posts/user/${userId}`).then(r => r.data),
  update: (id: number, data: any) => api.put<Post>(`/posts/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/posts/${id}`).then(r => r.data),
  toggleLike: (id: number) => api.post<Post>(`/posts/${id}/like`).then(r => r.data),
  addComment: (postId: number, data: any) => api.post<Comment>(`/posts/${postId}/comments`, data).then(r => r.data),
  deleteComment: (commentId: number) => api.delete(`/posts/comments/${commentId}`).then(r => r.data),
  share: (postId: number, data?: any) => api.post<Post>(`/posts/${postId}/share`, data || {}).then(r => r.data),
};

// CONNECTIONS
export const connectionService = {
  send: (receiverId: number) => api.post<Connection>(`/connections/send/${receiverId}`).then(r => r.data),
  accept: (id: number) => api.put<Connection>(`/connections/${id}/accept`).then(r => r.data),
  reject: (id: number) => api.put(`/connections/${id}/reject`).then(r => r.data),
  withdraw: (id: number) => api.delete(`/connections/${id}/withdraw`).then(r => r.data),
  remove: (id: number) => api.delete(`/connections/${id}`).then(r => r.data),
  getMy: () => api.get<Connection[]>('/connections/my').then(r => r.data),
  getPending: () => api.get<Connection[]>('/connections/pending').then(r => r.data),
  getSuggestions: () => api.get<Connection[]>('/connections/suggestions').then(r => r.data),
};

// JOBS
export const jobService = {
  create: (data: any) => api.post<Job>('/jobs', data).then(r => r.data),
  getById: (id: number) => api.get<Job>(`/jobs/${id}`).then(r => r.data),
  getAll: (page = 0, size = 10) => api.get<Page<Job>>(`/jobs?page=${page}&size=${size}`).then(r => r.data),
  search: (keyword: string, page = 0, size = 10) => api.get<Page<Job>>(`/jobs/search?keyword=${keyword}&page=${page}&size=${size}`).then(r => r.data),
  update: (id: number, data: any) => api.put<Job>(`/jobs/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/jobs/${id}`).then(r => r.data),
  apply: (id: number, data?: any) => api.post<JobApplication>(`/jobs/${id}/apply`, data || {}).then(r => r.data),
  withdraw: (id: number) => api.put(`/jobs/${id}/withdraw`).then(r => r.data),
  save: (id: number) => api.post<Job>(`/jobs/${id}/save`).then(r => r.data),
  unsave: (id: number) => api.delete(`/jobs/${id}/save`).then(r => r.data),
  getSaved: () => api.get<Job[]>('/jobs/saved').then(r => r.data),
  getMyApplications: () => api.get<JobApplication[]>('/jobs/my-applications').then(r => r.data),
};

// NOTIFICATIONS
export const notificationService = {
  getAll: () => api.get<Notification[]>('/notifications').then(r => r.data),
  getUnreadCount: () => api.get<{ count: number }>('/notifications/unread-count').then(r => r.data),
  markRead: (id: number) => api.put(`/notifications/${id}/read`).then(r => r.data),
  markAllRead: () => api.put('/notifications/read-all').then(r => r.data),
};
