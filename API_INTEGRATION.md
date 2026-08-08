# Smart Attendance System - API Integration Guide

## Overview

This guide provides instructions for integrating the Smart Attendance System with backend APIs and external services.

## Data Structures

### Student Object
```typescript
interface Student {
  id: string;                    // Unique identifier (auto-generated)
  name: string;                  // Full name
  email: string;                 // Email address
  enrollmentNumber: string;      // Enrollment/Roll number
  faceData?: string;            // Base64 encoded face descriptor
  photo?: string;               // Base64 encoded photo
}
```

### Attendance Record Object
```typescript
interface AttendanceRecord {
  id: string;                    // Unique record ID
  studentId: string;            // Reference to Student ID
  studentName: string;          // Student name (for display)
  date: string;                 // ISO date format (YYYY-MM-DD)
  time: string;                 // Time of marking
  confidence: number;           // Detection confidence (0-1)
}
```

### Statistics Object
```typescript
interface DailyStats {
  date: string;                 // ISO date format
  totalPresent: number;         // Students present
  totalAbsent: number;          // Students absent
  attendanceRate: number;       // Percentage (0-100)
}
```

## API Endpoints Reference

### Students Management

#### 1. Get All Students
```http
GET /api/students
Content-Type: application/json

Response: 200 OK
[
  {
    "id": "1234567890",
    "name": "John Doe",
    "email": "john@example.com",
    "enrollmentNumber": "E12345",
    "photo": "data:image/jpeg;base64,..."
  }
]
```

#### 2. Register New Student
```http
POST /api/students
Content-Type: application/json

Body:
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "enrollmentNumber": "E12346",
  "photo": "data:image/jpeg;base64,..."
}

Response: 201 Created
{
  "id": "1234567891",
  "name": "Jane Smith",
  "email": "jane@example.com",
  "enrollmentNumber": "E12346"
}
```

#### 3. Update Student
```http
PUT /api/students/{id}
Content-Type: application/json

Body:
{
  "name": "Jane Smith",
  "email": "jane.smith@example.com",
  "enrollmentNumber": "E12346"
}

Response: 200 OK
{
  "id": "1234567891",
  "name": "Jane Smith",
  "email": "jane.smith@example.com",
  "enrollmentNumber": "E12346"
}
```

#### 4. Delete Student
```http
DELETE /api/students/{id}

Response: 204 No Content
```

### Attendance Management

#### 1. Get Today's Attendance
```http
GET /api/attendance/today
Content-Type: application/json

Response: 200 OK
[
  {
    "id": "rec123",
    "studentId": "1234567890",
    "studentName": "John Doe",
    "date": "2024-12-19",
    "time": "09:15:23",
    "confidence": 0.95
  }
]
```

#### 2. Get Attendance by Date Range
```http
GET /api/attendance?from=2024-12-01&to=2024-12-31
Content-Type: application/json

Response: 200 OK
[
  {
    "id": "rec123",
    "studentId": "1234567890",
    "studentName": "John Doe",
    "date": "2024-12-19",
    "time": "09:15:23",
    "confidence": 0.95
  }
]
```

#### 3. Get Student Attendance
```http
GET /api/attendance/student/{studentId}
Content-Type: application/json

Response: 200 OK
[
  {
    "id": "rec123",
    "studentId": "1234567890",
    "studentName": "John Doe",
    "date": "2024-12-19",
    "time": "09:15:23",
    "confidence": 0.95
  }
]
```

#### 4. Record Attendance
```http
POST /api/attendance
Content-Type: application/json

Body:
{
  "studentId": "1234567890",
  "studentName": "John Doe",
  "date": "2024-12-19",
  "time": "09:15:23",
  "confidence": 0.95
}

Response: 201 Created
{
  "id": "rec123",
  "studentId": "1234567890",
  "studentName": "John Doe",
  "date": "2024-12-19",
  "time": "09:15:23",
  "confidence": 0.95
}
```

#### 5. Delete Attendance Record
```http
DELETE /api/attendance/{id}

Response: 204 No Content
```

### Statistics

#### 1. Get Daily Statistics
```http
GET /api/statistics/daily?date=2024-12-19
Content-Type: application/json

Response: 200 OK
{
  "date": "2024-12-19",
  "totalPresent": 45,
  "totalAbsent": 5,
  "attendanceRate": 90
}
```

#### 2. Get Statistics Range
```http
GET /api/statistics/range?from=2024-12-01&to=2024-12-31
Content-Type: application/json

Response: 200 OK
[
  {
    "date": "2024-12-19",
    "totalPresent": 45,
    "totalAbsent": 5,
    "attendanceRate": 90
  }
]
```

#### 3. Get Student Statistics
```http
GET /api/statistics/student/{studentId}
Content-Type: application/json

Response: 200 OK
{
  "studentId": "1234567890",
  "name": "John Doe",
  "totalClasses": 50,
  "present": 48,
  "absent": 2,
  "attendanceRate": 96
}
```

## Integration Examples

### React Integration with Fetch

#### Sync Students with Backend

```typescript
// src/services/api.ts
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

export const studentService = {
  // Fetch all students
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/students`);
    if (!response.ok) throw new Error('Failed to fetch students');
    return response.json();
  },

  // Create student
  async create(student: Student) {
    const response = await fetch(`${API_BASE_URL}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(student)
    });
    if (!response.ok) throw new Error('Failed to create student');
    return response.json();
  },

  // Update student
  async update(id: string, student: Partial<Student>) {
    const response = await fetch(`${API_BASE_URL}/students/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(student)
    });
    if (!response.ok) throw new Error('Failed to update student');
    return response.json();
  },

  // Delete student
  async delete(id: string) {
    const response = await fetch(`${API_BASE_URL}/students/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete student');
  }
};
```

#### Sync Attendance with Backend

```typescript
export const attendanceService = {
  // Get today's attendance
  async getToday() {
    const response = await fetch(`${API_BASE_URL}/attendance/today`);
    if (!response.ok) throw new Error('Failed to fetch attendance');
    return response.json();
  },

  // Record attendance
  async record(record: AttendanceRecord) {
    const response = await fetch(`${API_BASE_URL}/attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    });
    if (!response.ok) throw new Error('Failed to record attendance');
    return response.json();
  },

  // Get attendance by date range
  async getRange(from: string, to: string) {
    const params = new URLSearchParams({ from, to });
    const response = await fetch(`${API_BASE_URL}/attendance?${params}`);
    if (!response.ok) throw new Error('Failed to fetch attendance');
    return response.json();
  }
};
```

#### Update App Component

```typescript
// src/App.tsx
import { useEffect } from 'react';
import { studentService, attendanceService } from './services/api';

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  // Load students from API
  useEffect(() => {
    studentService.getAll()
      .then(setStudents)
      .catch(err => console.error('Failed to load students:', err));
  }, []);

  // Load today's attendance
  useEffect(() => {
    attendanceService.getToday()
      .then(setAttendance)
      .catch(err => console.error('Failed to load attendance:', err));
  }, []);

  // Handle adding student
  const handleAddStudent = async (student: Student) => {
    try {
      const newStudent = await studentService.create(student);
      setStudents([...students, newStudent]);
    } catch (err) {
      alert('Failed to add student: ' + (err as Error).message);
    }
  };

  // Handle recording attendance
  const handleRecordAttendance = async (studentId: string, studentName: string) => {
    try {
      const record = await attendanceService.record({
        id: Date.now().toString(),
        studentId,
        studentName,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString(),
        confidence: 0.95
      });
      setAttendance([...attendance, record]);
    } catch (err) {
      console.error('Failed to record attendance:', err);
    }
  };

  // Rest of component...
}
```

### Axios Integration (Alternative)

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api'
});

export const studentService = {
  async getAll() {
    const { data } = await api.get('/students');
    return data;
  },

  async create(student: Student) {
    const { data } = await api.post('/students', student);
    return data;
  }
};
```

## Authentication

### JWT Token Implementation

```typescript
// src/services/auth.ts
export const authService = {
  setToken(token: string) {
    localStorage.setItem('auth_token', token);
  },

  getToken() {
    return localStorage.getItem('auth_token');
  },

  removeToken() {
    localStorage.removeItem('auth_token');
  }
};

// Add to API requests
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL
});

api.interceptors.request.use(config => {
  const token = authService.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## Error Handling

### Global Error Handler

```typescript
export const handleApiError = (error: Error) => {
  if (error instanceof AxiosError) {
    switch (error.response?.status) {
      case 401:
        // Handle unauthorized
        break;
      case 403:
        // Handle forbidden
        break;
      case 404:
        // Handle not found
        break;
      case 500:
        // Handle server error
        break;
    }
  }
  console.error('API Error:', error);
};
```

## Webhooks

### Receiving Attendance Webhooks

```typescript
// Backend sends webhook on attendance
// Handle in app:
useEffect(() => {
  const eventSource = new EventSource('/api/attendance/events');
  
  eventSource.onmessage = (event) => {
    const record = JSON.parse(event.data);
    setAttendance(prev => [...prev, record]);
  };

  return () => eventSource.close();
}, []);
```

## Environment Configuration

### .env file
```
REACT_APP_API_URL=http://localhost:3000/api
REACT_APP_ENABLE_SYNC=true
REACT_APP_SYNC_INTERVAL=5000
```

### .env.production
```
REACT_APP_API_URL=https://api.attendance.com/api
REACT_APP_ENABLE_SYNC=true
REACT_APP_SYNC_INTERVAL=30000
```

## Rate Limiting

Implement exponential backoff:

```typescript
const withRetry = async (fn: () => Promise<any>, maxRetries = 3) => {
  let retries = 0;
  while (retries < maxRetries) {
    try {
      return await fn();
    } catch (err) {
      retries++;
      if (retries >= maxRetries) throw err;
      await new Promise(resolve => 
        setTimeout(resolve, Math.pow(2, retries) * 1000)
      );
    }
  }
};

// Usage
await withRetry(() => studentService.getAll());
```

## Caching Strategy

### Local Cache with TTL

```typescript
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class Cache {
  private cache = new Map<string, CacheEntry<any>>();

  set<T>(key: string, data: T, ttl: number = 60000) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data as T;
  }
}
```

## Testing API Integration

### Mock API for Development

```typescript
// Mock server for testing
export const mockApi = {
  students: [
    { id: '1', name: 'John', email: 'john@example.com', enrollmentNumber: 'E001' }
  ],
  
  getStudents: () => Promise.resolve(mockApi.students),
  
  addStudent: (student: Student) => {
    const newStudent = { ...student, id: Date.now().toString() };
    mockApi.students.push(newStudent);
    return Promise.resolve(newStudent);
  }
};
```

## Deployment Considerations

### CORS Configuration
```typescript
// Backend should allow frontend origin
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

### API Versioning
```
/api/v1/students      // Version 1
/api/v2/students      // Version 2 (future)
```

---

For more details on integration, refer to the main README.md or SETUP_GUIDE.md
