'use client';

import React, { useRef, useCallback, useState } from 'react';
import Webcam from 'react-webcam';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Camera, RotateCcw, Download, Loader2, Upload, X } from 'lucide-react';

interface ImageInputProps {
  onImageSelect: (imageSrc: string) => void;
}

const ImageInput: React.FC<ImageInputProps> = ({ onImageSelect }) => {
  const [facingMode, setFacingMode] = React.useState<'user' | 'environment'>('user');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const webcamRef = useRef<Webcam>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Video constraints for consistent aspect ratio
  const videoConstraints = {
    facingMode,
    width: { ideal: 1280, min: 640 },
    height: { ideal: 720, min: 480 },
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const processFile = async (file: File) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const result = reader.result as string;
      setUploadedImage(result);
      onImageSelect(result);

      // Reset webcam capture state when file is uploaded
      setCapturedImage(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);

    const files = event.dataTransfer.files;
    if (files.length > 0) {
      await processFile(files[0]);
    }
  };

  const handleUploadAreaClick = () => {
    fileInputRef.current?.click();
  };

  const retakeUpload = () => {
    setUploadedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const capture = useCallback(async () => {
    setIsCapturing(true);
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
      onImageSelect(imageSrc);

      // Reset upload state when capturing
      setUploadedImage(null);
    }
    setIsCapturing(false);
  }, [webcamRef, onImageSelect]);

  const retakePhoto = () => {
    setCapturedImage(null);
    setUploadedImage(null);
    // Don't clear the onImageSelect yet - let them decide to capture again
  };

  const handleSwitchCamera = () => {
    setFacingMode(prevState => (prevState === 'user' ? 'environment' : 'user'));
  };

  const downloadImage = () => {
    if (capturedImage) {
      const link = document.createElement('a');
      link.href = capturedImage;
      link.download = `rehair_photo_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Prevent default drag behaviors on the document
  React.useEffect(() => {
    const preventDefault = (e: DragEvent) => {
      e.preventDefault();
    };

    document.addEventListener('dragover', preventDefault);
    document.addEventListener('drop', preventDefault);

    return () => {
      document.removeEventListener('dragover', preventDefault);
      document.removeEventListener('drop', preventDefault);
    };
  }, []);

  return (
    <Tabs defaultValue="upload" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="upload">Upload File</TabsTrigger>
        <TabsTrigger value="webcam">Take Photo</TabsTrigger>
      </TabsList>

      <TabsContent value="upload" className="mt-6">
        {!uploadedImage ? (
          <div className="space-y-4">
            {/* Drag and Drop Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200 ${isDragOver
                  ? 'border-primary bg-primary/10 scale-[1.02]'
                  : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
                }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleUploadAreaClick}
            >
              <div className="space-y-3">
                <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center transition-colors ${isDragOver ? 'bg-primary/20' : 'bg-primary/10'
                  }`}>
                  <Upload className={`w-6 h-6 transition-colors ${isDragOver ? 'text-primary' : 'text-primary'
                    }`} />
                </div>
                <div>
                  <p className="font-medium">
                    {isDragOver ? '📁 Drop your image here' : '📷 Drag & drop your image here'}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    or click to browse files
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  Supports JPG, PNG, GIF up to 10MB
                </p>
              </div>
            </div>

            {/* Hidden File Input */}
            <Input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        ) : (
          // Preview uploaded image
          <div className="space-y-4">
            <div className="w-full overflow-hidden rounded-lg border">
              <Image
                src={uploadedImage}
                alt="Uploaded image"
                width={800}
                height={600}
                className="w-full h-auto"
              />
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 justify-center">
              <Button onClick={retakeUpload} variant="outline" size="sm">
                <X className="w-4 h-4 mr-2" />
                Remove Image
              </Button>
              <Button
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = uploadedImage;
                  link.download = `rehair_upload_${Date.now()}.jpg`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                variant="outline"
                size="sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>


          </div>
        )}
      </TabsContent>

      <TabsContent value="webcam" className="mt-6">
        <div className="space-y-4">
          {!capturedImage ? (
            // Webcam view when no photo is captured
            <>
              <div className="w-full overflow-hidden rounded-lg border bg-muted">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  videoConstraints={videoConstraints}
                  className="w-full h-auto"
                />
              </div>
              <div className="flex gap-2 justify-center">
                <Button
                  onClick={capture}
                  size="sm"
                  disabled={isCapturing}
                  className="min-w-32"
                >
                  {isCapturing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Capturing...
                    </>
                  ) : (
                    <>
                      <Camera className="w-4 h-4 mr-2" />
                      Capture Photo
                    </>
                  )}
                </Button>
                <Button onClick={handleSwitchCamera} variant="outline" size="sm">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Switch Camera
                </Button>
              </div>
            </>
          ) : (
            // Preview view when photo is captured
            <div className="space-y-4">
              <div className="w-full overflow-hidden rounded-lg border">
                <Image
                  src={capturedImage}
                  alt="Captured photo"
                  width={800}
                  height={600}
                  className="w-full h-auto"
                />
              </div>

              {/* Status indicator */}
              <div className="text-center">
                <div className="text-sm text-muted-foreground">
                  Photo captured
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 justify-center">
                <Button onClick={retakePhoto} variant="outline" size="sm">
                  <Camera className="w-4 h-4 mr-2" />
                  Retake Photo
                </Button>
                <Button onClick={downloadImage} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>


            </div>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
};

export default ImageInput;