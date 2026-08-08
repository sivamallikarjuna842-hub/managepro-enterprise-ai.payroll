// ============================================
// Enterprise AI Face Recognition Platform
// Shared Library - Types, Interfaces, Utilities
// ============================================

// ============ ENUMS ============

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  SECURITY_ADMIN = 'security_admin',
  PRINCIPAL = 'principal',
  HR = 'hr',
  FACULTY = 'faculty',
  EMPLOYEE = 'employee',
  STUDENT = 'student',
  VISITOR = 'visitor',
}

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  LATE = 'late',
  EARLY_EXIT = 'early_exit',
  ON_LEAVE = 'on_leave',
  HOLIDAY = 'holiday',
}

export enum RecognitionStatus {
  RECOGNIZED = 'recognized',
  UNKNOWN = 'unknown',
  SPOOF_DETECTED = 'spoof_detected',
  LOW_CONFIDENCE = 'low_confidence',
  ERROR = 'error',
}

export enum SpoofLevel {
  NONE = 'none',
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export enum AlertSeverity {
  INFO = 'info',
  WARNING = 'warning',
  CRITICAL = 'critical',
  EMERGENCY = 'emergency',
}

export enum AlertType {
  UNKNOWN_PERSON = 'unknown_person',
  BLACKLISTED_PERSON = 'blacklisted_person',
  SPOOF_ATTEMPT = 'spoof_attempt',
  UNAUTHORIZED_ENTRY = 'unauthorized_entry',
  MULTIPLE_FAILED_ATTEMPTS = 'multiple_failed_attempts',
  CAMERA_OFFLINE = 'camera_offline',
  DOOR_FORCED = 'door_forced',
  TAILGATING = 'tailgating',
}

export enum NotificationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  WHATSAPP = 'whatsapp',
  TELEGRAM = 'telegram',
}

export enum CameraStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  ERROR = 'error',
  MAINTENANCE = 'maintenance',
}

export enum AccessLevel {
  PUBLIC = 'public',
  RESTRICTED = 'restricted',
  CONFIDENTIAL = 'confidential',
  SECRET = 'secret',
  TOP_SECRET = 'top_secret',
}

// ============ INTERFACES ============

export interface IUser {
  _id?: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phone?: string;
  department?: string;
  designation?: string;
  employeeId?: string;
  isActive: boolean;
  isVerified: boolean;
  mfaEnabled: boolean;
  mfaSecret?: string;
  profileImage?: string;
  lastLogin?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IFace {
  _id?: string;
  userId: string;
  userRole: UserRole;
  embeddings: number[][];
  images: IFaceImage[];
  quality: number;
  isActive: boolean;
  isApproved: boolean;
  approvedBy?: string;
  spoofScore: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IFaceImage {
  url: string;
  angle: string;
  quality: number;
  lighting: number;
  blurScore: number;
  metadata: Record<string, any>;
}

export interface IRecognition {
  _id?: string;
  userId?: string;
  userRole?: UserRole;
  userName?: string;
  confidence: number;
  similarity: number;
  status: RecognitionStatus;
  spoofLevel: SpoofLevel;
  imageUrl: string;
  cameraId: string;
  cameraName: string;
  location: string;
  timestamp: Date;
  processingTime: number;
  metadata: Record<string, any>;
}

export interface IAttendance {
  _id?: string;
  userId: string;
  userRole: UserRole;
  userName: string;
  date: string;
  checkIn?: Date;
  checkOut?: Date;
  status: AttendanceStatus;
  confidence: number;
  recognitionId?: string;
  cameraId?: string;
  location?: string;
  shift?: string;
  workingHours?: number;
  overtime?: number;
  isLate: boolean;
  isEarlyExit: boolean;
  gpsLocation?: {
    lat: number;
    lng: number;
  };
  qrVerified: boolean;
  correctionRequested: boolean;
  correctionReason?: string;
  approvedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICamera {
  _id?: string;
  name: string;
  location: string;
  building: string;
  floor: string;
  department: string;
  streamUrl: string;
  type: 'usb' | 'ip' | 'rtsp' | 'cctv';
  status: CameraStatus;
  fps: number;
  bandwidth: number;
  resolution: string;
  isRecording: boolean;
  lastOnline?: Date;
  lastOffline?: Date;
  healthScore: number;
  metadata: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAlert {
  _id?: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  description: string;
  userId?: string;
  userName?: string;
  cameraId?: string;
  cameraName?: string;
  location: string;
  imageUrl?: string;
  isResolved: boolean;
  resolvedBy?: string;
  resolvedAt?: Date;
  metadata: Record<string, any>;
  createdAt?: Date;
}

export interface INotification {
  _id?: string;
  userId: string;
  channel: NotificationChannel;
  title: string;
  message: string;
  isRead: boolean;
  isSent: boolean;
  sentAt?: Date;
  readAt?: Date;
  metadata: Record<string, any>;
  createdAt?: Date;
}

export interface IAuditLog {
  _id?: string;
  action: string;
  entity: string;
  entityId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  ipAddress: string;
  userAgent: string;
  changes: Record<string, any>;
  metadata: Record<string, any>;
  timestamp: Date;
}

export interface IAnalytics {
  _id?: string;
  date: string;
  type: string;
  metrics: Record<string, number>;
  breakdown: Record<string, any>;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  createdAt?: Date;
}

// ============ API RESPONSE ============

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
  requestId?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface JWTPayload {
  userId: string;
  role: UserRole;
  email: string;
  sessionId: string;
}

// ============ SOCKET EVENTS ============

export const SOCKET_EVENTS = {
  FACE_DETECTED: 'face:detected',
  FACE_RECOGNIZED: 'face:recognized',
  ATTENDANCE_MARKED: 'attendance:marked',
  UNKNOWN_FACE: 'face:unknown',
  SPOOF_DETECTED: 'spoof:detected',
  CAMERA_ONLINE: 'camera:online',
  CAMERA_OFFLINE: 'camera:offline',
  ATTENDANCE_UPDATED: 'attendance:updated',
  ALERT_TRIGGERED: 'alert:triggered',
  ACCESS_GRANTED: 'access:granted',
  ACCESS_DENIED: 'access:denied',
} as const;