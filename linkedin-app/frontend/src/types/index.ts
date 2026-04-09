export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  headline?: string;
  location?: string;
  summary?: string;
  profilePicture?: string;
  coverImage?: string;
  phone?: string;
  createdAt?: string;
  experiences?: Experience[];
  educations?: Education[];
  skills?: Skill[];
  connectionCount?: number;
  connectionStatus?: 'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'ACCEPTED';
}

export interface Experience {
  id: number;
  title: string;
  company: string;
  location?: string;
  employmentType?: string;
  startDate?: string;
  endDate?: string;
  currentlyWorking: boolean;
  description?: string;
  industry?: string;
  createdAt?: string;
}

export interface Education {
  id: number;
  school: string;
  degree?: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string;
  grade?: string;
  activities?: string;
  description?: string;
  createdAt?: string;
}

export interface Skill {
  id: number;
  name: string;
  endorsementCount?: string;
  createdAt?: string;
}

export interface UserSummary {
  id: number;
  firstName: string;
  lastName: string;
  headline?: string;
  profilePicture?: string;
}

export interface Post {
  id: number;
  author: UserSummary;
  content?: string;
  imageUrl?: string;
  postType: 'POST' | 'ARTICLE';
  title?: string;
  articleContent?: string;
  published: boolean;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  likedByCurrentUser: boolean;
  sharedByCurrentUser: boolean;
  comments?: Comment[];
  createdAt: string;
  updatedAt?: string;
}

export interface Comment {
  id: number;
  user: UserSummary;
  content: string;
  parentCommentId?: number;
  replies?: Comment[];
  createdAt: string;
  updatedAt?: string;
}

export interface Connection {
  id: number;
  user: User;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN' | 'NONE';
  createdAt?: string;
}

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  description?: string;
  employmentType?: string;
  experienceLevel?: string;
  industry?: string;
  salary?: string;
  applicationDeadline?: string;
  qualifications?: string;
  responsibilities?: string;
  status: string;
  postedBy?: UserSummary;
  savedByCurrentUser: boolean;
  appliedByCurrentUser: boolean;
  applicationCount: number;
  createdAt: string;
}

export interface JobApplication {
  id: number;
  job: Job;
  coverLetter?: string;
  status: string;
  appliedAt: string;
  updatedAt?: string;
}

export interface Notification {
  id: number;
  actor?: UserSummary;
  type: string;
  message: string;
  referenceId?: number;
  referenceType?: string;
  read: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: User;
  message: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  last: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}
