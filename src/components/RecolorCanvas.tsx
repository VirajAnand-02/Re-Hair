import React, { useState } from 'react';
import Image from 'next/image';
import { AspectRatio } from '@radix-ui/react-aspect-ratio';
import { Loader2 } from 'lucide-react';

interface RecolorCanvasProps {
    originalImage: string | null;
    recoloredImage: string | null;
    isLoading: boolean;
    analysis?: string | null;
}

const SafeImage = ({ src, alt, className, ...props }: { 
  src: string; 
  alt: string; 
  className?: string; 
  fill?: boolean;
  unoptimized?: boolean;
}) => {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleError = () => {
    console.error('Image failed to load:', src);
    setImageError(true);
    setIsLoading(false);
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  if (imageError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-muted/50 rounded">
        <p className="text-sm text-muted-foreground">Failed to load image</p>
      </div>
    );
  }

  return (
    <>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/30">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}
      <Image
        src={src}
        alt={alt}
        className={className}
        onError={handleError}
        onLoad={handleLoad}
        {...props}
      />
    </>
  );
};

const ImageDisplay = ({ 
  src, 
  alt, 
  placeholder, 
  isLoading = false 
}: { 
  src: string | null; 
  alt: string; 
  placeholder: string;
  isLoading?: boolean;
}) => {
  const isBase64 = src?.startsWith('data:image/');
  const isLocalPath = src?.startsWith('/results/');
  const isValidUrl = src && !isBase64 && !isLocalPath ? (() => {
    try {
      new URL(src);
      return true;
    } catch {
      return false;
    }
  })() : false;

  // Debug logging for After card specifically
  if (alt === "After") {
    console.log('After card ImageDisplay:', {
      src: src ? `${src.substring(0, 100)}...` : null,
      isBase64,
      isLocalPath,
      isValidUrl,
      isLoading,
      hasValidSrc: !!(src && (isBase64 || isLocalPath || isValidUrl))
    });
  }

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-center">{alt}</h3>
      <div className="rounded-lg border bg-muted/30 overflow-hidden">
        <AspectRatio ratio={4 / 3} className="flex items-center justify-center relative">
          {isLoading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Processing your transformation...</p>
            </div>
          ) : src && (isBase64 || isLocalPath || isValidUrl) ? (
            isBase64 ? (
              // Use regular img tag for base64 data URLs (Next.js Image doesn't support base64)
              // eslint-disable-next-line @next/next/no-img-element
              <img 
                src={src} 
                alt={alt} 
                className="w-full h-full object-contain"
                style={{ maxWidth: '100%', maxHeight: '100%' }}
                onError={(e) => {
                  console.error(`${alt} base64 image failed to load`);
                  e.currentTarget.style.display = 'none';
                }}
                onLoad={() => {
                  if (alt === "After") console.log('After base64 image loaded successfully');
                }}
              />
            ) : isLocalPath ? (
              // Use Next.js Image for local paths with proper configuration
              <Image
                src={src}
                alt={alt}
                fill
                className="object-contain"
                onError={() => {
                  console.error(`${alt} local image failed to load:`, src);
                }}
                onLoad={() => {
                  if (alt === "After") console.log('After local image loaded successfully:', src);
                }}
              />
            ) : (
              // Use Safe Next.js Image wrapper for external URLs
              <SafeImage 
                src={src} 
                alt={alt} 
                fill
                className="object-contain"
                unoptimized={src.includes('139.84.154.247')} // Disable optimization for external server
              />
            )
          ) : (
            <div className="text-center p-6">
              <p className="text-sm text-muted-foreground">{placeholder}</p>
              {alt === "After" && src && (
                <p className="text-xs text-red-500 mt-2">
                  Debug: src=&quot;{src?.substring(0, 50)}...&quot; isBase64={isBase64} isLocalPath={isLocalPath} isValidUrl={isValidUrl}
                </p>
              )}
            </div>
          )}
        </AspectRatio>
      </div>
    </div>
  );
};

const RecolorCanvas: React.FC<RecolorCanvasProps> = ({ originalImage, recoloredImage, isLoading, analysis }) => {
  // Debug logging
  console.log('RecolorCanvas props:', {
    originalImage: originalImage ? `${originalImage.substring(0, 50)}...` : null,
    recoloredImage: recoloredImage ? `${recoloredImage.substring(0, 50)}...` : null,
    isLoading,
    hasAnalysis: !!analysis
  });

  return (
    <div className="space-y-6">
      {/* Show before/after only if we have an original image */}
      {originalImage ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ImageDisplay 
            src={originalImage} 
            alt="Before" 
            placeholder="Upload an image to see the original"
          />
          <ImageDisplay 
            src={recoloredImage} 
            alt="After" 
            placeholder="Click 'Transform My Hair' to see the result"
            isLoading={isLoading}
          />
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="max-w-md mx-auto space-y-3">
            <div className="w-24 h-24 mx-auto rounded-full bg-muted flex items-center justify-center">
              <Image 
                src="/placeholder-image.svg" 
                alt="Upload placeholder" 
                width={48} 
                height={48}
                className="opacity-50"
              />
            </div>
            <h3 className="text-lg font-semibold">Ready to Transform Your Hair?</h3>
            <p className="text-muted-foreground">
              Upload a photo and choose a color to see your transformation results here.
            </p>
          </div>
        </div>
      )}
      
      {/* Analysis Section */}
      {analysis && (
        <div className="mt-6 p-4 rounded-lg bg-muted/50 border">
          <h4 className="font-semibold mb-2 flex items-center gap-2">
            <span className="text-sm">🎨</span>
            AI Analysis & Recommendations
          </h4>
          <div className="text-sm text-muted-foreground whitespace-pre-wrap">
            {analysis}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecolorCanvas;