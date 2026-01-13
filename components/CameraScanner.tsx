
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, RefreshCw } from 'lucide-react';

interface CameraScannerProps {
  onCapture: (base64: string) => void;
  isProcessing: boolean;
}

const CameraScanner: React.FC<CameraScannerProps> = ({ onCapture, isProcessing }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError(null);
    } catch (err) {
      console.error("Camera access error:", err);
      setError("Camera access is needed to help Ariyan learn!");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
      }
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto overflow-hidden rounded-[2.5rem] bg-black shadow-2xl border-8 border-white">
      {error ? (
        <div className="flex flex-col items-center justify-center h-64 bg-red-50 p-6 text-center">
          <p className="text-red-500 font-bold mb-4">{error}</p>
          <button 
            onClick={startCamera}
            className="px-4 py-2 bg-blue-500 text-white rounded-full flex items-center gap-2"
          >
            <RefreshCw size={18} /> Retry
          </button>
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full aspect-[3/4] object-cover scale-x-[-1]"
          />
          <canvas ref={canvasRef} className="hidden" />
          
          <div className="absolute inset-0 border-[12px] border-white/20 pointer-events-none rounded-[2rem]"></div>
          
          <button
            onClick={captureFrame}
            disabled={isProcessing}
            className={`absolute bottom-6 left-1/2 -translate-x-1/2 p-5 rounded-full shadow-lg transition-all transform active:scale-95 ${
              isProcessing 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-pink-500 to-yellow-500 hover:from-pink-600 hover:to-yellow-600'
            }`}
          >
            {isProcessing ? (
              <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <Camera size={40} color="white" />
            )}
          </button>

          {isProcessing && (
            <div className="absolute inset-0 bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <p className="bg-white/90 px-6 py-3 rounded-full font-bold text-blue-600 shadow-lg animate-pulse">
                Ami dekhchi... 👀
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CameraScanner;
