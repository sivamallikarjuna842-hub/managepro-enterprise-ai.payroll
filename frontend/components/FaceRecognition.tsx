import { useState, useEffect, useRef } from 'react';
import { getDemoStudents } from '../utils/api';

interface FaceRecognitionProps {
  mode: string;
  darkMode: boolean;
}

export default function FaceRecognition({ mode, darkMode }: FaceRecognitionProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [detectedFaces, setDetectedFaces] = useState<any[]>([]);
  const [confidence, setConfidence] = useState(0);
  const [livenessCheck, setLivenessCheck] = useState<'idle' | 'checking' | 'passed' | 'failed'>('idle');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number>(0);

  const students = getDemoStudents();
  const enrolledStudents = students.filter((s) => s.faceRegistered);

  const modeConfig = {
    'face-enrollment': {
      title: 'AI Face Enrollment',
      icon: '🤖',
      description: 'Register student faces for AI-powered attendance recognition',
      color: 'from-violet-600 to-purple-600',
    },
    'face-attendance': {
      title: 'Face Recognition Attendance',
      icon: '📷',
      description: 'Automatic attendance marking using AI face recognition',
      color: 'from-blue-600 to-cyan-600',
    },
    'live-camera': {
      title: 'Live Camera Attendance',
      icon: '🎥',
      description: 'Real-time multi-face detection and attendance recording',
      color: 'from-emerald-600 to-teal-600',
    },
  };

  const config = modeConfig[mode as keyof typeof modeConfig] || modeConfig['face-attendance'];

  // Simulate face detection
  useEffect(() => {
    if (scanning) {
      const interval = setInterval(() => {
        const randomStudent = enrolledStudents[Math.floor(Math.random() * enrolledStudents.length)];
        if (randomStudent && !detectedFaces.find((f) => f.id === randomStudent.id)) {
          const conf = 0.85 + Math.random() * 0.14;
          setDetectedFaces((prev) => [...prev, { ...randomStudent, confidence: conf, time: new Date().toLocaleTimeString() }]);
          setConfidence(conf);
        }
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [scanning, detectedFaces, enrolledStudents]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch (err) {
      // Camera not available - simulate
      setCameraActive(true);
      console.log('Camera not available, using simulation mode');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setScanning(false);
    setDetectedFaces([]);
    setLivenessCheck('idle');
  };

  const startScanning = () => {
    setScanning(true);
    setDetectedFaces([]);
    // Simulate liveness check
    setLivenessCheck('checking');
    setTimeout(() => {
      setLivenessCheck('passed');
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const cameraStats = [
    { label: 'Camera Status', value: cameraActive ? '🟢 Active' : '⚪ Inactive', color: cameraActive ? 'text-green-400' : 'text-slate-400' },
    { label: 'Faces Detected', value: detectedFaces.length, color: 'text-blue-400' },
    { label: 'Avg Confidence', value: `${(confidence * 100).toFixed(1)}%`, color: 'text-cyan-400' },
    { label: 'Liveness Check', value: livenessCheck === 'passed' ? '✓ Passed' : livenessCheck === 'checking' ? '⏳ Checking' : '⚪ Idle', color: livenessCheck === 'passed' ? 'text-green-400' : 'text-slate-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className={`relative overflow-hidden rounded-2xl p-6 shadow-xl bg-gradient-to-r ${config.color}`}>
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-10 -right-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            {config.icon} {config.title}
          </h2>
          <p className="text-white/80 mt-1">{config.description}</p>
        </div>
      </div>

      {/* AI Feature Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: '🎯', title: 'Real-Time Detection', desc: 'Multi-face detection', color: 'from-blue-500 to-cyan-500' },
          { icon: '✅', title: 'Liveness Detection', desc: 'Anti-spoof protection', color: 'from-green-500 to-emerald-500' },
          { icon: '📊', title: 'Confidence Score', desc: 'AI accuracy metrics', color: 'from-violet-500 to-purple-500' },
          { icon: '🚨', title: 'Unknown Alerts', desc: 'Security notifications', color: 'from-red-500 to-rose-500' },
        ].map((feature) => (
          <div key={feature.title} className={`p-4 rounded-2xl backdrop-blur-xl border ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-lg shadow-lg mb-2`}>
              {feature.icon}
            </div>
            <h3 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{feature.title}</h3>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{feature.desc}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Camera Feed */}
        <div className="lg:col-span-2">
          <div className={`rounded-2xl backdrop-blur-xl border overflow-hidden ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
            {/* Camera Viewport */}
            <div className="relative aspect-video bg-slate-950">
              {cameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {/* AI Overlay */}
                  <div className="absolute inset-0 pointer-events-none">
                    {/* Scanning line */}
                    {scanning && (
                      <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-scan" style={{ top: '50%', boxShadow: '0 0 20px rgba(34, 211, 238, 0.8)' }} />
                    )}
                    {/* Face detection boxes */}
                    {scanning && detectedFaces.map((face, i) => (
                      <div
                        key={face.id}
                        className="absolute border-2 border-green-400 rounded-lg"
                        style={{
                          left: `${20 + i * 25}%`,
                          top: `${20 + (i % 2) * 30}%`,
                          width: '15%',
                          height: '30%',
                          boxShadow: '0 0 15px rgba(34, 197, 94, 0.5)',
                        }}
                      >
                        <div className="absolute -top-7 left-0 px-2 py-0.5 bg-green-500 text-white text-xs rounded font-medium whitespace-nowrap">
                          {face.name} ({(face.confidence * 100).toFixed(0)}%)
                        </div>
                      </div>
                    ))}
                    {/* Corner brackets */}
                    <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-cyan-400/60"></div>
                    <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-cyan-400/60"></div>
                    <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-cyan-400/60"></div>
                    <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-cyan-400/60"></div>
                  </div>
                  {/* Status overlay */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm">
                    <div className={`w-2 h-2 rounded-full ${scanning ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
                    <span className="text-white text-xs font-medium">{scanning ? 'RECOGNIZING...' : 'LIVE'}</span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full">
                  <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                    <svg className="w-10 h-10 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-slate-400 text-sm">Camera is off</p>
                  <p className="text-slate-500 text-xs mt-1">Click "Start Camera" to begin</p>
                </div>
              )}
            </div>

            {/* Camera Controls */}
            <div className="p-4 flex items-center justify-between gap-3">
              {!cameraActive ? (
                <button
                  onClick={startCamera}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg"
                >
                  📹 Start Camera
                </button>
              ) : (
                <>
                  {!scanning ? (
                    <button
                      onClick={startScanning}
                      className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-medium rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg"
                    >
                      🤖 Start Face Recognition
                    </button>
                  ) : (
                    <button
                      onClick={() => setScanning(false)}
                      className="flex-1 px-4 py-2.5 bg-red-500/20 text-red-400 font-medium rounded-xl hover:bg-red-500/30 transition-all border border-red-500/30"
                    >
                      ⏹ Stop Scanning
                    </button>
                  )}
                  <button
                    onClick={stopCamera}
                    className="px-4 py-2.5 bg-slate-500/20 text-slate-400 font-medium rounded-xl hover:bg-slate-500/30 transition-all border border-slate-500/30"
                  >
                    Turn Off
                  </button>
                </>
              )}
            </div>

            {/* Camera Stats */}
            <div className={`grid grid-cols-4 gap-2 p-4 border-t ${darkMode ? 'border-white/10' : 'border-slate-200'}`}>
              {cameraStats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
                  <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Liveness Detection Status */}
          {livenessCheck !== 'idle' && (
            <div className={`mt-4 p-4 rounded-2xl border ${
              livenessCheck === 'passed' ? (darkMode ? 'bg-green-500/10 border-green-500/30' : 'bg-green-50 border-green-200') :
              livenessCheck === 'checking' ? (darkMode ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200') :
              (darkMode ? 'bg-red-500/10 border-red-500/30' : 'bg-red-50 border-red-200')
            }`}>
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  {livenessCheck === 'passed' ? '✅' : livenessCheck === 'checking' ? '⏳' : '❌'}
                </span>
                <div>
                  <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    Liveness Detection: {livenessCheck === 'passed' ? 'Verified' : livenessCheck === 'checking' ? 'Checking...' : 'Failed'}
                  </p>
                  <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {livenessCheck === 'passed' ? 'Real person confirmed. Anti-spoof protection active.' :
                     livenessCheck === 'checking' ? 'Analyzing facial movements and depth...' :
                     'Possible spoofing detected. Access denied.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Detected Faces / Attendance List */}
        <div className={`rounded-2xl backdrop-blur-xl border ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
          <div className={`p-4 border-b ${darkMode ? 'border-white/10' : 'border-slate-200'}`}>
            <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Recognized Faces</h3>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{detectedFaces.length} attendance marked</p>
          </div>
          <div className="p-4 max-h-[400px] overflow-y-auto space-y-2">
            {detectedFaces.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-4xl mb-2">🔍</p>
                <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>No faces detected yet</p>
                <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Start scanning to mark attendance</p>
              </div>
            ) : (
              detectedFaces.map((face) => (
                <div key={face.id} className={`flex items-center gap-3 p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-semibold">
                    {face.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>{face.name}</p>
                    <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{face.time}</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-bold ${face.confidence > 0.9 ? 'text-green-400' : face.confidence > 0.8 ? 'text-amber-400' : 'text-red-400'}`}>
                      {(face.confidence * 100).toFixed(0)}%
                    </div>
                    <div className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>confidence</div>
                  </div>
                </div>
              ))
            )}
          </div>
          {detectedFaces.length > 0 && (
            <div className={`p-4 border-t ${darkMode ? 'border-white/10' : 'border-slate-200'}`}>
              <button className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-medium rounded-xl hover:from-blue-600 hover:to-cyan-600">
                💾 Save Attendance ({detectedFaces.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Enrolled Students */}
      <div className={`rounded-2xl backdrop-blur-xl border ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
        <div className={`p-4 border-b ${darkMode ? 'border-white/10' : 'border-slate-200'} flex items-center justify-between`}>
          <div>
            <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Face Enrollment Status</h3>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{enrolledStudents.length} of {students.length} students enrolled</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-32 h-2 rounded-full bg-slate-700 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500" style={{ width: `${(enrolledStudents.length / students.length) * 100}%` }}></div>
            </div>
            <span className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{Math.round((enrolledStudents.length / students.length) * 100)}%</span>
          </div>
        </div>
        <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          {students.map((student) => (
            <div key={student.id} className={`flex items-center gap-2 p-2 rounded-xl ${student.faceRegistered ? (darkMode ? 'bg-green-500/10' : 'bg-green-50') : (darkMode ? 'bg-red-500/10' : 'bg-red-50')}`}>
              <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${student.faceRegistered ? 'from-green-500 to-emerald-600' : 'from-red-500 to-rose-600'} flex items-center justify-center text-white text-sm font-semibold`}>
                {student.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>{student.name}</p>
                <p className={`text-xs ${student.faceRegistered ? 'text-green-400' : 'text-red-400'}`}>
                  {student.faceRegistered ? '✓ Enrolled' : '✗ Pending'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Camera Health Monitoring */}
      <div className={`rounded-2xl backdrop-blur-xl border p-5 ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
        <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>📹 Camera Health Monitoring</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Gate 1 - Main Entrance', status: 'online', latency: '24ms' },
            { label: 'Gate 2 - Side Entrance', status: 'online', latency: '31ms' },
            { label: 'Library Hall', status: 'online', latency: '18ms' },
            { label: 'Lab Block - Block C', status: 'offline', latency: 'N/A' },
          ].map((cam) => (
            <div key={cam.label} className={`p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg">📷</span>
                <span className={`w-2 h-2 rounded-full ${cam.status === 'online' ? 'bg-green-500' : 'bg-red-500'} ${cam.status === 'online' ? 'animate-pulse' : ''}`}></span>
              </div>
              <p className={`text-xs font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{cam.label}</p>
              <p className={`text-xs ${cam.status === 'online' ? 'text-green-400' : 'text-red-400'}`}>
                {cam.status === 'online' ? `Online • ${cam.latency}` : 'Offline'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}