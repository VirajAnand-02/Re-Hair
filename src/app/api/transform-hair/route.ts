import { NextRequest, NextResponse } from 'next/server';

// Define the structure of the OpenRouter request body for image generation
interface OpenRouterRequestBody {
  model: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: Array<{
      type: 'text' | 'image_url';
      text?: string;
      image_url?: { url: string };
    }> | string;
  }>;
  modalities: string[];
  max_tokens?: number;
}

// Function to extract base64 image data from OpenRouter response
function extractImageFromResponse(content: string): string | null {
  // Look for base64 data in different formats
  const base64Patterns = [
    /data:image\/[a-zA-Z]*;base64,([A-Za-z0-9+/=]+)/,
    /!\[.*?\]\(data:image\/[a-zA-Z]*;base64,([A-Za-z0-9+/=]+)\)/,
    /```\s*([A-Za-z0-9+/=]{100,})\s*```/,
    /([A-Za-z0-9+/=]{500,})/
  ];

  for (const pattern of base64Patterns) {
    const match = content.match(pattern);
    if (match) {
      return match[1] || match[0];
    }
  }

  // If it starts with data:image, return as is
  if (content.startsWith('data:image/')) {
    return content;
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const { imageData, selectedColor, hairDescription } = await request.json();
    
    if (!imageData || !selectedColor) {
      return NextResponse.json({ error: 'Missing image data or selected color' }, { status: 400 });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      console.error('OpenRouter API key not configured');
      return NextResponse.json({ error: 'OpenRouter API key not configured' }, { status: 500 });
    }

    // Ensure the imageData is in the correct format for OpenRouter
    let formattedImageData = imageData;
    if (!imageData.startsWith('data:image/')) {
      formattedImageData = `data:image/jpeg;base64,${imageData}`;
    }

    // Create the prompt for hair recoloring with image generation
    let prompt = `Change the hair color in this image to ${selectedColor}. Generate a new image showing the person with the transformed hair color.`;
    
    if (hairDescription && hairDescription.trim()) {
      prompt += ` Additional hair details: ${hairDescription.trim()}.`;
    }

    // Prepare the request body for OpenRouter with image generation
    const requestBody: OpenRouterRequestBody = {
      model: "google/gemini-2.5-flash-image-preview:free",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt
            },
            {
              type: "image_url",
              image_url: {
                "url": formattedImageData
              }
            }
          ]
        }
      ],
      modalities: ["image", "text"],
      max_tokens: 2048,
    };

    // Make request to OpenRouter
    console.log('Making request to OpenRouter...');
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://re-hair.vercel.app",
        "X-Title": "Re:Hair - AI Hair Color Transformation"
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`OpenRouter API error ${response.status}:`, errorText);
      return NextResponse.json({ 
        error: `OpenRouter API request failed with status ${response.status}`, 
        details: errorText 
      }, { status: response.status });
    }

    const responseData = await response.json();
    console.log("OpenRouter Response received");

    // Extract the generated content and images
    const message = responseData.choices?.[0]?.message;
    if (!message) {
      console.error('No message returned by OpenRouter');
      return NextResponse.json({ error: 'No message returned by OpenRouter' }, { status: 500 });
    }

    const generatedContent = message.content || '';
    const generatedImages = message.images || [];
    
    console.log("Generated images count:", generatedImages.length);

    let transformedImageUrl = null;
    const responseText = generatedContent;

    // Process generated images first (preferred method for image generation models)
    if (generatedImages.length > 0) {
      try {
        const firstImage = generatedImages[0];
        const imageUrl = firstImage.image_url?.url;
        
        if (imageUrl && imageUrl.startsWith('data:image/')) {
          console.log('Generated image found from OpenRouter model');
          
          // Use the image data directly from OpenRouter model for display
          transformedImageUrl = imageUrl;
          console.log('Using generated image directly from model for display');
        }
      } catch (imageError) {
        console.error('Error processing generated image:', imageError);
      }
    }

    // Fallback: try to extract image from text content if no images array
    if (!transformedImageUrl && generatedContent) {
      const extractedImageData = extractImageFromResponse(generatedContent);
      
      if (extractedImageData) {
        try {
          // Handle different formats of extracted data
          let imageDataUrl = extractedImageData;
          if (!extractedImageData.startsWith('data:image/')) {
            imageDataUrl = `data:image/png;base64,${extractedImageData}`;
          }

          console.log('Extracted image found from OpenRouter text content');
          
          // Use the extracted image data directly for display
          transformedImageUrl = imageDataUrl;
          console.log('Using extracted image directly from model for display');
        } catch (imageError) {
          console.error('Error processing extracted image:', imageError);
        }
      }
    }

    // If no image was extracted, use original as fallback
    if (!transformedImageUrl) {
      console.log('No image extracted from response, using original as fallback');
      
      // Use the original image data directly as fallback for display
      transformedImageUrl = imageData;
      console.log('Using original image as fallback for display');
    }

    const isBase64 = transformedImageUrl && transformedImageUrl.startsWith('data:image/');
    const isFallback = !generatedImages.length && !extractImageFromResponse(generatedContent);

    return NextResponse.json({ 
      success: true, 
      transformedImageUrl: transformedImageUrl,
      analysis: responseText,
      message: transformedImageUrl 
        ? (isFallback 
          ? 'Hair transformation completed (analysis provided, but no new image generated).'
          : 'Hair transformation completed successfully with image generation!')
        : 'Hair transformation analysis completed (no image generated)',
      provider: 'OpenRouter',
      model: 'google/gemini-2.5-flash-image-preview:free',
      hasGeneratedImage: !isFallback
    });
    
  } catch (error) {
    console.error('Error transforming hair with OpenRouter:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return NextResponse.json({ 
      error: 'Failed to transform hair with OpenRouter', 
      details: errorMessage 
    }, { status: 500 });
  }
}
