import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import QuantumWorkflow from '../components/QuantumWorkflow';
import { Camera, RotateCw, Image, Upload, AlertCircle, HelpCircle, Zap, CheckCircle } from 'lucide-react';

const CameraScan = () => {
  const navigate = useNavigate();

  // Settings & options
  const [selectedCrop, setSelectedCrop] = useState('auto-detect');
  const [facingMode, setFacingMode] = useState('environment'); // 'environment' (rear) or 'user' (front)

  const cropOptions = [
    { id: 'auto-detect', name: 'Auto-Detect All Plants', icon: '🔍' },
    { id: 'apple', name: 'Apple', icon: '🍏' },
    { id: 'blueberry', name: 'Blueberry', icon: '🫐' },
    { id: 'cherry', name: 'Cherry', icon: '🍒' },
    { id: 'coconut', name: 'Coconut', icon: '🥥' },
    { id: 'corn', name: 'Corn / Maize', icon: '🌽' },
    { id: 'grape', name: 'Grape', icon: '🍇' },
    { id: 'jackfruit', name: 'Jackfruit', icon: '🍈' },
    { id: 'orange', name: 'Orange', icon: '🍊' },
    { id: 'peach', name: 'Peach', icon: '🍑' },
    { id: 'pepper', name: 'Pepper Bell', icon: '🫑' },
    { id: 'potato', name: 'Potato', icon: '🥔' },
    { id: 'raspberry', name: 'Raspberry', icon: '🫐' },
    { id: 'soybean', name: 'Soybean', icon: '🫘' },
    { id: 'squash', name: 'Squash', icon: '🎃' },
    { id: 'strawberry', name: 'Strawberry', icon: '🍓' },
    { id: 'sugarcane', name: 'Sugarcane', icon: '🌾' },
    { id: 'tomato', name: 'Tomato', icon: '🍅' },
    { id: 'watermelon', name: 'Watermelon', icon: '🍉' }
  ];
  const [flashOn, setFlashOn] = useState(false); // UI indicator

  // Camera capture states
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [stream, setStream] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null); // base64 / blob URL for preview
  const [imageBlob, setImageBlob] = useState(null); // actual binary blob for backend
  const [permissionError, setPermissionError] = useState(false);

  // Analyzing workflow states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  // DOM Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Initialize and start direct HTML5 live camera stream
  const startCamera = async () => {
    setCameraLoading(true);
    setPermissionError(false);
    setCapturedImage(null);
    setImageBlob(null);
    
    // Stop any existing tracks
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    try {
      const constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      setCameraActive(true);
      
      // Bind stream to video element
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('[Camera] Access denied or not found:', err.message);
      setPermissionError(true);
      setCameraActive(false);
    } finally {
      // Small simulated delay for initialization animation transition
      setTimeout(() => {
        setCameraLoading(false);
      }, 400);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  const switchCamera = () => {
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  };

  // Re-start camera inline when switching camera facing mode
  useEffect(() => {
    if (cameraActive) {
      startCamera();
    }
  }, [facingMode]);

  // Bind the media stream to the video element whenever it mounts in the DOM
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, cameraActive, cameraLoading]);

  // Capture frame from the active video stream inline
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      // Sync canvas resolution with current video streams
      const width = video.videoWidth || 640;
      const height = video.videoHeight || 480;
      canvas.width = width;
      canvas.height = height;

      // Draw the current frame onto the hidden canvas
      ctx.drawImage(video, 0, 0, width, height);

      // Pre-scale frame down to 224x224 to feed to the AI model
      const scaledCanvas = document.createElement('canvas');
      scaledCanvas.width = 224;
      scaledCanvas.height = 224;
      const scaledCtx = scaledCanvas.getContext('2d');
      scaledCtx.drawImage(canvas, 0, 0, 224, 224);

      // Extract base64 URL for immediate UI representation
      const previewUrl = scaledCanvas.toDataURL('image/jpeg', 0.85);
      setCapturedImage(previewUrl);

      // Save binary blob for multipart/form-data upload
      scaledCanvas.toBlob((blob) => {
        setImageBlob(blob);
      }, 'image/jpeg', 0.85);

      // Stop camera stream tracks to conserve power/resources
      stopCamera();
    }
  };

  const handleGalleryUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result);
      };
      reader.readAsDataURL(file);

      // Scale uploaded image for the backend
      const img = new window.Image();
      img.onload = () => {
        const scaledCanvas = document.createElement('canvas');
        scaledCanvas.width = 224;
        scaledCanvas.height = 224;
        const scaledCtx = scaledCanvas.getContext('2d');
        scaledCtx.drawImage(img, 0, 0, 224, 224);
        scaledCanvas.toBlob((blob) => {
          setImageBlob(blob);
        }, 'image/jpeg', 0.85);
      };
      img.src = URL.createObjectURL(file);
      
      stopCamera();
      setPermissionError(false);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setImageBlob(null);
    startCamera();
  };

  // Dispatch upload and simulation pipeline
  const handleAnalyze = async () => {
    if (!imageBlob) return;

    setIsAnalyzing(true);
    setActiveStep(1);

    const advanceStep = (step, delay) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          setActiveStep(step);
          resolve();
        }, delay);
      });
    };

    try {
      // Run pipeline simulation steps
      await advanceStep(2, 600);
      await advanceStep(3, 800); 
      await advanceStep(4, 700); 
      await advanceStep(5, 500); 
      await advanceStep(6, 400); 
      await advanceStep(7, 400); 

      // Prepare forms payload
      const formData = new FormData();
      formData.append('image', imageBlob, 'leaf_scan.jpg');
      formData.append('crop', selectedCrop.toLowerCase());

      console.log(`[CameraScan] Uploading matrix payload...`);
      const res = await API.post('/api/scans/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (res.data.success) {
        navigate('/result', { state: { scanData: res.data.data } });
      }
    } catch (err) {
      console.error('[Scan] Analysis failed:', err.message);
      setIsAnalyzing(false);
      setActiveStep(0);
      alert(err.response?.data?.error || 'Analysis service failed. Make sure AI service is running.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-100">Crop Health Scanner</h2>
        <p className="text-xs text-slate-400 mt-1 font-medium">Diagnose plant infections instantly using live media</p>
      </div>

      {/* Crop / Plant Selection Dropdown */}
      <div className="glass-card p-5 rounded-2xl bg-gray-800/40 border border-gray-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-200">Select Plant Dataset Target</h3>
          <p className="text-[11px] text-slate-400 mt-1">Specify which crop you are scanning to optimize analysis accuracy.</p>
        </div>
        <div className="relative">
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="w-full md:w-64 bg-gray-900 border border-emerald-500/30 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-400 transition-all font-medium appearance-none cursor-pointer"
          >
            {cropOptions.map((crop) => (
              <option key={crop.id} value={crop.id} className="bg-gray-900 text-slate-200">
                {crop.icon} {crop.name}
              </option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-400 text-xs">▼</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Camera / Upload panel */}
        <div className="md:col-span-2 flex flex-col gap-4">

          {/* Embedded Camera View Finder Card */}
          <div className="relative aspect-video rounded-3xl border-2 border-emerald-400 shadow-[0_0_25px_rgba(52,211,153,0.25)] bg-[var(--bg-card)] overflow-hidden flex items-center justify-center">
            
            {/* 1. Processing workflow overlay state */}
            {isAnalyzing && (
              <div className="absolute inset-0 bg-[var(--bg-secondary)]/95 flex flex-col items-center justify-center p-6 z-30">
                <div className="w-full max-w-sm">
                  <QuantumWorkflow activeStep={activeStep} isAnalyzing={isAnalyzing} />
                </div>
              </div>
            )}

            {/* 2. Loading State */}
            {cameraLoading && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 rounded-full border-2 border-t-emerald-400 border-r-emerald-400 border-b-transparent border-l-transparent animate-spin"></div>
                <span className="text-xs font-mono text-emerald-400 animate-pulse uppercase tracking-widest text-center">Starting video stream...</span>
              </div>
            )}

            {/* 3. Permission Error State */}
            {permissionError && !cameraLoading && (
              <div className="max-w-md text-center p-6 flex flex-col items-center gap-4 text-rose-300">
                <AlertCircle className="w-10 h-10 text-rose-500 animate-bounce" />
                <div>
                  <h4 className="text-xs font-bold font-mono tracking-widest uppercase">Camera Stream Denied</h4>
                  <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                    We were unable to secure camera permissions from your browser. Please allow crop camera usage or upload your plant leaf photo using the gallery pipeline below instead.
                  </p>
                </div>
                <div className="flex gap-3 mt-2">
                  <button
                    onClick={startCamera}
                    className="px-5 py-2 text-xs font-semibold rounded-xl text-black bg-rose-400 hover:bg-rose-500 transition-all font-mono"
                  >
                    RETRY CAMERA
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-5 py-2 text-xs font-semibold rounded-xl border border-rose-500/20 bg-rose-950/10 text-rose-300 hover:bg-rose-900/10 transition-all"
                  >
                    CHOOSE FROM GALLERY
                  </button>
                </div>
              </div>
            )}

            {/* 4. Photo preview state (occupies 80% space inside rounded container) */}
            {capturedImage && !cameraLoading && (
              <div className="w-[80%] h-[80%] relative rounded-2xl overflow-hidden border border-cyan-500/30 bg-[#000000]">
                <img
                  src={capturedImage}
                  alt="Captured crop leaf preview"
                  className="w-full h-full object-cover"
                />
                
                {/* Visual guidelines border */}
                <div className="absolute inset-4 border border-dashed border-cyan-400/30 rounded-xl pointer-events-none flex items-center justify-center">
                  <span className="text-[9px] font-mono text-cyan-400/80 bg-slate-950/80 px-2 py-0.5 rounded">IMAGE READY</span>
                </div>
              </div>
            )}

            {/* 5. Live camera viewfinder (occupies 80% space inside rounded container) */}
            {cameraActive && !capturedImage && !cameraLoading && !permissionError && (
              <div className="w-[80%] h-[80%] relative rounded-2xl overflow-hidden border border-emerald-500/35 bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  webkit-playsinline="true"
                  muted
                  disablePictureInPicture
                  className="w-full h-full object-cover"
                />
                
                {/* Flash UI overlay simulation */}
                {flashOn && (
                  <div className="absolute inset-0 bg-white/20 pointer-events-none animate-pulse"></div>
                )}

                {/* Viewfinder Target grid */}
                <div className="absolute inset-4 border border-dashed border-emerald-400/35 rounded-lg pointer-events-none flex items-center justify-center">
                  <div className="w-4 h-4 border-t border-l border-emerald-400 absolute top-0 left-0"></div>
                  <div className="w-4 h-4 border-t border-r border-emerald-400 absolute top-0 right-0"></div>
                  <div className="w-4 h-4 border-b border-l border-emerald-400 absolute bottom-0 left-0"></div>
                  <div className="w-4 h-4 border-b border-r border-emerald-400 absolute bottom-0 right-0"></div>
                  
                  {/* Scanner moving light simulation */}
                  <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-scan-beam"></div>
                  
                  <span className="text-[8px] font-mono text-emerald-400 bg-slate-950/80 px-2 py-0.5 rounded tracking-widest uppercase">Align leaf inside target</span>
                </div>
              </div>
            )}

            {/* 6. Idle State */}
            {!cameraActive && !capturedImage && !cameraLoading && !permissionError && (
              <div className="flex flex-col items-center gap-4 text-center p-6 text-slate-500">
                <div className="w-12 h-12 rounded-2xl bg-emerald-950/10 border border-emerald-500/10 flex items-center justify-center text-emerald-400/85">
                  <Camera className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-300">Camera Engine Offline</h4>
                  <p className="text-xs text-slate-500 max-w-xs mt-1">Initialize direct camera access or select a saved crop leaf photo from files.</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={startCamera}
                    className="px-5 py-2.5 text-xs font-semibold rounded-xl text-black bg-emerald-400 hover:bg-emerald-500 transition-all font-mono shadow-glow"
                  >
                    INITIALIZE CAMERA
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-5 py-2.5 text-xs font-semibold rounded-xl border border-emerald-500/20 bg-emerald-950/10 text-emerald-400 hover:bg-emerald-900/10 transition-all"
                  >
                    CHOOSE FILE
                  </button>
                </div>
              </div>
            )}
            
            {/* Flash control inside viewport */}
            {cameraActive && !capturedImage && !cameraLoading && (
              <button
                onClick={() => setFlashOn(!flashOn)}
                className={`absolute top-4 right-4 p-2 rounded-lg border transition-all ${
                  flashOn 
                    ? 'bg-amber-500/10 border-amber-500/35 text-amber-400 shadow-glow' 
                    : 'bg-black/60 border-slate-700/20 text-slate-400'
                }`}
                title="Toggle Viewfinder Flash Guideline"
              >
                <Zap className="w-4 h-4" />
              </button>
            )}

          </div>

          {/* Action Control buttons below Preview Card */}
          {(cameraActive || capturedImage) && !cameraLoading && (
            <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
              
              {/* Switch Camera Button */}
              {cameraActive && !capturedImage && (
                <button
                  onClick={switchCamera}
                  className="px-5 py-2.5 rounded-xl border border-emerald-500/15 bg-emerald-950/5 text-slate-300 hover:text-slate-100 hover:bg-emerald-900/10 text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  <RotateCw className="w-4 h-4" />
                  Switch Camera
                </button>
              )}

              {/* Capture Button */}
              {cameraActive && !capturedImage && (
                <button
                  onClick={capturePhoto}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500 shadow-glow flex items-center gap-1.5 transition-all"
                >
                  <Camera className="w-4 h-4" />
                  Capture Photo
                </button>
              )}

              {/* Cancel Camera Stream */}
              {cameraActive && !capturedImage && (
                <button
                  onClick={stopCamera}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold border border-rose-500/20 bg-rose-950/5 text-rose-400 hover:bg-rose-900/10 transition-all"
                >
                  Cancel
                </button>
              )}

              {/* Retake Button */}
              {capturedImage && !isAnalyzing && (
                <button
                  onClick={handleRetake}
                  className="px-5 py-2.5 rounded-xl border border-rose-500/20 bg-rose-950/5 text-rose-400 hover:bg-rose-900/10 text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  <RotateCw className="w-4 h-4" />
                  Retake Photo
                </button>
              )}

              {/* Analyze Button */}
              {capturedImage && !isAnalyzing && (
                <button
                  onClick={handleAnalyze}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500 shadow-glow flex items-center gap-1.5 transition-all animate-pulse"
                >
                  <CheckCircle className="w-4 h-4" />
                  Analyze Leaf
                </button>
              )}

            </div>
          )}

        </div>

        {/* Info panel */}
        <div className="md:col-span-1 flex flex-col gap-4">

          {/* Guidelines box */}
          <div className="glass-card rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-emerald-500/10 pb-3">
              <HelpCircle className="w-4.5 h-4.5 text-emerald-400" />
              <h4 className="text-sm font-bold text-slate-200">Analysis Guidelines</h4>
            </div>
            <ul className="flex flex-col gap-3 text-xs text-slate-400 list-disc pl-4 leading-relaxed">
              <li>Align only a <strong>single leaf</strong> inside the camera target box.</li>
              <li>Ensure the symptoms (spots, lesions, rot) are clearly visible under <strong>bright illumination</strong>.</li>
              <li>Wipe off mud or water droplets from the leaf surface before capturing.</li>
              <li>Avoid multiple background leaves, soil structures, or human hands in frame.</li>
            </ul>
          </div>

        </div>

      </div>

      {/* Hidden inputs */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleGalleryUpload}
      />
      <canvas ref={canvasRef} className="hidden" />

    </div>
  );
};

export default CameraScan;
