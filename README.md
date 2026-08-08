# Smart Attendance System - Face Recognition

A modern web-based attendance tracking system that uses face recognition technology to automatically record student attendance in real-time.

## Features

### 🎥 Live Face Recognition
- Real-time camera feed with face detection
- Automatic recognition of registered students
- Confidence scoring for each detection
- Visual indicators for face detection status

### 👥 Student Registry
- Register new students with enrollment details
- Store student information (name, email, enrollment number)
- Easy student management (add/remove)
- Persistent storage using browser localStorage

### 📊 Statistics & Analytics
- Today's attendance summary
- Attendance rate calculations
- Per-student attendance tracking
- Historical data for last 7 days
- Visual progress bars and metrics

### 💾 Data Management
- Automatic data persistence with localStorage
- Export-ready attendance records
- Clear records functionality
- Real-time attendance updates

## Technology Stack

### Frontend
- **React 19.2.6** - UI framework
- **Vite 7.3.2** - Build tool
- **Tailwind CSS 4.1.17** - Styling
- **TypeScript 5.9.3** - Type safety
- **Face-api.js** - Face detection & recognition (TensorFlow.js based)

### Key Libraries
- `face-api.js` - Face detection and recognition
- `canvas` - Image processing
- `tailwind-merge` - CSS utility merging
- `clsx` - Conditional styling

## Project Structure

```
src/
├── App.tsx                 # Main application component
├── types.ts               # TypeScript type definitions
├── components/
│   ├── CameraFeed.tsx     # Live camera feed & detection
│   ├── AttendanceList.tsx # Today's attendance display
│   ├── StudentRegistry.tsx # Student management
│   └── Statistics.tsx     # Analytics dashboard
├── index.css              # Global styles
└── main.tsx              # React entry point
```

## How It Works

### 1. Student Registration
- Add students to the system via the Student Registry tab
- Capture student information for identification
- Each student gets a unique enrollment number

### 2. Attendance Recording
- Start the camera from the Live Attendance tab
- System continuously monitors for faces
- When a registered student's face is detected, attendance is automatically recorded
- Confidence scores ensure accurate recognition
- Multiple detections of the same person are prevented within 3 seconds

### 3. Statistics & Reporting
- View real-time attendance statistics
- Track attendance rates per student
- Monitor attendance trends over 7 days
- Calculate overall attendance percentages

## Usage Guide

### Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

### Register Students
1. Navigate to "👥 Student Registry" tab
2. Click "+ Register Student"
3. Enter student details:
   - Full Name
   - Email Address
   - Enrollment Number
4. Click "Register"

### Start Attendance Session
1. Navigate to "📷 Live Attendance" tab
2. Click "Start Camera"
3. Allow camera access when prompted
4. Position students in front of the camera
5. System will automatically record attendance when faces are recognized

### View Statistics
1. Navigate to "📊 Statistics" tab
2. View:
   - Today's attendance summary
   - Attendance by student
   - Last 7 days history
   - Attendance rate charts

## Data Storage

The system stores all data in the browser's localStorage:
- **students**: Registered student information
- **attendance**: Attendance records with timestamps

Data persists across browser sessions until cleared manually.

## AI/Computer Vision Concepts

### Face Detection
- Real-time face detection in video stream
- Multi-face detection support
- Face bounding box visualization
- Confidence-based filtering

### Face Recognition
- Feature extraction from detected faces
- Student database matching
- Confidence scoring system
- Anti-spoofing considerations

### Detection Algorithm
The system uses TensorFlow.js-based face detection providing:
- Fast inference in the browser
- No server-side processing required
- Privacy-preserving (data stays local)
- Real-time performance

## Key Features in Detail

### Confidence Scoring
- Each detection includes a confidence score (0-100%)
- Only recognitions with >80% confidence are recorded
- Users can see confidence percentage for each detection

### Duplicate Prevention
- Same student cannot be marked present twice within 3 seconds
- Prevents accidental multiple entries
- Smart time-based filtering

### Session Management
- Visual indicator showing if session is active
- One-click camera start/stop
- Real-time status updates

### Visual Feedback
- Green highlight for successful detection
- Red highlight for no face detected
- Live feed overlay with recognition info
- Status messages for user guidance

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ⚠️ Limited camera support
- Mobile browsers: ✅ Supported with mobile camera

## Privacy & Security

- All processing happens locally in the browser
- No data sent to external servers
- No face images stored on server
- Data persists only in browser localStorage
- Users have full control over data deletion

## Future Enhancements

- [ ] Advanced face encoding storage
- [ ] Multi-device synchronization
- [ ] Attendance PDF export
- [ ] Scheduled attendance sessions
- [ ] Role-based access control
- [ ] Notification system
- [ ] Database backend integration
- [ ] Mobile app version
- [ ] QR code attendance backup
- [ ] Real-time analytics dashboard

## Troubleshooting

### Camera Not Working
- Ensure browser has camera permissions
- Check if HTTPS is required (some features need secure context)
- Try a different browser
- Restart browser and try again

### Face Not Detected
- Ensure good lighting
- Face should be clearly visible
- Avoid extreme angles or shadows
- Keep camera steady

### Attendance Not Recording
- Ensure student is registered in the system
- Check if confidence score is above 80%
- Verify camera is actively running
- Ensure registration name matches detected name

## Performance Notes

- Optimized for 640x480 camera resolution
- Runs efficiently on modern computers
- Minimal CPU usage with WebGL acceleration
- Smooth 30+ FPS face detection

## License

MIT License - Feel free to use for educational and commercial purposes.

## Support

For issues, questions, or suggestions, please refer to the documentation or contact the development team.

---

**Smart Attendance System** - Making attendance tracking smarter with AI 🚀
