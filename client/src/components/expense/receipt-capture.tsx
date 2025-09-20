import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, X, Upload } from "lucide-react";

interface ReceiptCaptureProps {
  onCapture: (file: File) => void;
  onCancel: () => void;
}

export default function ReceiptCapture({ onCapture, onCancel }: ReceiptCaptureProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsCapturing(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCapturing(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (context) {
        context.drawImage(video, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], 'receipt.jpg', { type: 'image/jpeg' });
            onCapture(file);
            stopCamera();
          }
        }, 'image/jpeg', 0.8);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onCapture(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="flex justify-between items-center p-4 bg-black/50">
        <h2 className="text-white text-lg font-semibold" data-testid="title-receipt-capture">Capture Receipt</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            stopCamera();
            onCancel();
          }}
          className="text-white hover:bg-white/20"
          data-testid="button-cancel-capture"
        >
          <X className="w-6 h-6" />
        </Button>
      </div>

      <div className="flex-1 relative">
        {isCapturing ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
              data-testid="video-camera"
            />
            <canvas ref={canvasRef} className="hidden" />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-8 text-white">
            <Camera className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-center mb-8" data-testid="text-camera-instructions">
              Take a photo of your receipt or upload from gallery
            </p>
            <div className="space-y-4 w-full max-w-xs">
              <Button
                onClick={startCamera}
                className="w-full"
                data-testid="button-start-camera"
              >
                <Camera className="w-4 h-4 mr-2" />
                Start Camera
              </Button>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
                data-testid="button-upload-file"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload from Gallery
              </Button>
            </div>
          </div>
        )}
      </div>

      {isCapturing && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <Button
            onClick={capturePhoto}
            size="lg"
            className="w-16 h-16 rounded-full bg-white hover:bg-gray-200 text-black"
            data-testid="button-capture-photo"
          >
            <Camera className="w-6 h-6" />
          </Button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
        data-testid="input-file-upload"
      />
    </div>
  );
}
