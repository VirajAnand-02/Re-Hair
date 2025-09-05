// Simple test script to test the transform-hair API with base64 images
// Run with: node test-api.js

const fs = require('fs');
const path = require('path');

// Function to encode image to base64
function encodeImageToBase64(imagePath) {
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const extension = path.extname(imagePath).toLowerCase();
    
    let mimeType = 'image/jpeg';
    if (extension === '.png') mimeType = 'image/png';
    else if (extension === '.webp') mimeType = 'image/webp';
    else if (extension === '.gif') mimeType = 'image/gif';
    
    return `data:${mimeType};base64,${base64Image}`;
  } catch (error) {
    console.error('Error encoding image:', error);
    return null;
  }
}

async function testTransformHairAPI() {
  // You can replace this with the path to any test image
  const imagePath = './test-image.jpg'; // Update this path
  
  if (!fs.existsSync(imagePath)) {
    console.error(`Image file not found: ${imagePath}`);
    console.log('Please place a test image file at the specified path or update the imagePath variable.');
    return;
  }

  const base64Image = encodeImageToBase64(imagePath);
  
  if (!base64Image) {
    console.error('Failed to encode image');
    return;
  }

  console.log('Base64 image encoded successfully');
  console.log('Image size:', base64Image.length, 'characters');

  const requestBody = {
    imageData: base64Image,
    selectedColor: 'blonde'
  };

  try {
    console.log('Making request to transform-hair API...');
    
    const response = await fetch('http://localhost:3000/api/transform-hair', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    const result = await response.json();
    
    console.log('Response status:', response.status);
    console.log('Response:', JSON.stringify(result, null, 2));

    if (result.success) {
      console.log('\n✅ Success! Hair transformation completed');
      console.log('Generated image URL:', result.transformedImageUrl);
      console.log('Message:', result.message);
    } else {
      console.log('\n❌ Error:', result.error);
      if (result.details) {
        console.log('Details:', result.details);
      }
    }

  } catch (error) {
    console.error('Error testing API:', error);
  }
}

testTransformHairAPI();
