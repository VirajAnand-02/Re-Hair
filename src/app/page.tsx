'use client'; 

import { useState, useRef } from 'react';
import ImageInput from "@/components/ImageInput";
import ColorPalette from "@/components/ColorPalette";
import RecolorCanvas from "@/components/RecolorCanvas";
import { Header } from "@/components/header";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Palette, Upload, Loader2 } from 'lucide-react';

export default function Home() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>('Blonde');
  const [hairDescription, setHairDescription] = useState<string>('');
  const [recoloredImage, setRecoloredImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisText, setAnalysisText] = useState<string | null>(null);
  
  // Ref for the results section to scroll to
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleRecolor = async () => {
    if (!originalImage) {
      alert("Please select an image first!");
      return;
    }
    
    if (!selectedColor) {
      alert("Please select a color first!");
      return;
    }

    console.log("Recoloring with:", { originalImage: originalImage.substring(0, 50) + "...", selectedColor });
    setIsLoading(true);
    setRecoloredImage(null);
    
    // Scroll to results section
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start',
        inline: 'nearest'
      });
    }, 100);
    
    try {
      const response = await fetch('/api/transform-hair', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageData: originalImage,
          selectedColor: selectedColor,
          hairDescription: hairDescription
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        console.log('API Response:', {
          transformedImageUrl: result.transformedImageUrl,
          hasGeneratedImage: result.hasGeneratedImage,
          message: result.message
        });
        
        setRecoloredImage(result.transformedImageUrl);
        setAnalysisText(result.analysis);
        console.log('Hair transformation successful:', result.transformedImageUrl);
        console.log('Provider:', result.provider, 'Model:', result.model);
        
        console.log('Setting recoloredImage state to:', result.transformedImageUrl);
        
        // Show different messages based on the result
        if (result.message?.includes('fallback') || result.message?.includes('analysis provided')) {
          alert(`${result.message}\n\nThe AI provided analysis but may not have generated a new image. Check the result below.`);
        } else if (result.provider === 'OpenRouter') {
          console.log('✅ Successfully transformed with OpenRouter!');
        }
        
        if (result.analysis) {
          console.log('AI Response:', result.analysis);
        }
      } else {
        console.error('Hair transformation failed:', result.error);
        alert(`Transformation failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Error during hair transformation:', error);
      alert('An error occurred during transformation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen dot-grid-subtle">
      <Header />
      
      <main className="container mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        {/* Hero Section */}
        <div className="flex flex-col items-center text-center space-y-6 mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary/10 to-primary/20 mb-4 shadow-lg">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                Re:Hair
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl leading-relaxed">
              Transform your hair color with AI-powered technology. Upload your photo, choose your perfect shade, and see the magic happen instantly.
            </p>
          </div>
          
          {/* Quick Stats */}
          <div className="flex items-center justify-center gap-8 mt-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span>AI-Powered</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              <span>Instant Results</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-500"></div>
              <span>High Quality</span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Upload Section */}
          <Card className="dot-grid-card border-2 hover:border-primary/20 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload Your Photo
              </CardTitle>
              <CardDescription>
                Choose a clear photo where your hair is visible for the best results.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ImageInput onImageSelect={setOriginalImage} />
            </CardContent>
          </Card>

          {/* Color Selection */}
          <Card className="dot-grid-card border-2 hover:border-primary/20 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Choose Your Color
              </CardTitle>
              <CardDescription>
                Pick from our curated palette or select any custom color.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ColorPalette 
                selectedColor={selectedColor} 
                onColorSelect={setSelectedColor}
                onDescriptionChange={setHairDescription}
              />
            </CardContent>
          </Card>
        </div>

        {/* Action Button */}
        <div className="flex justify-center mb-12">
          <div className="relative">
            {/* Glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-lg blur opacity-75"></div>
            <Button
              size="lg"
              className="relative px-12 py-6 text-lg font-semibold shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary"
              onClick={handleRecolor}
              disabled={isLoading || !originalImage}
            >
              <Sparkles className="w-5 h-5 mr-3" />
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  Recoloring Your Hair...
                </>
              ) : (
                'Transform My Hair'
              )}
            </Button>
          </div>
        </div>

        {/* Results Section */}
        <Card ref={resultsRef} className="dot-grid-card border-2">
          <CardHeader>
            <CardTitle className="text-center">Your Transformation</CardTitle>
            <CardDescription className="text-center">
              See your new look side by side with the original
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RecolorCanvas 
              originalImage={originalImage} 
              recoloredImage={recoloredImage}
              isLoading={isLoading}
              analysis={analysisText}
            />
          </CardContent>
        </Card>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold">AI-Powered</h3>
            <p className="text-sm text-muted-foreground">
              Advanced AI technology for realistic hair color transformations
            </p>
          </div>
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
              <Palette className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold">Unlimited Colors</h3>
            <p className="text-sm text-muted-foreground">
              Choose from thousands of hair colors or create your own custom shade
            </p>
          </div>
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold">Instant Results</h3>
            <p className="text-sm text-muted-foreground">
              See your transformation in seconds with high-quality results
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}