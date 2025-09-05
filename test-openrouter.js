// To run this code you need to install the following dependencies:
// npm install openai dotenv

const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

function saveBinaryFile(fileName, content) {
  fs.writeFile(fileName, content, (err) => {
    if (err) {
      console.error(`Error writing file ${fileName}:`, err);
      return;
    }
    console.log(`File ${fileName} saved to file system.`);
  });
}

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

async function main() {
  // Initialize OpenRouter client
  const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
  });

  // Path to your test image
  const imagePath = './test-image.jpg'; // Update this path to your actual image
  
  if (!fs.existsSync(imagePath)) {
    console.error(`Test image not found at ${imagePath}`);
    console.log('Please add a test image file as test-image.jpg in the project root, or update the imagePath variable.');
    return;
  }
  
  const base64Image = encodeImageToBase64(imagePath);
  
  if (!base64Image) {
    console.error('Failed to encode image');
    return;
  }

  console.log('Base64 image length:', base64Image.length);
  console.log('Base64 preview:', base64Image.substring(0, 100) + '...');

  const messages = [
    {
      role: 'user',
      content: [
        {
          type: 'text',
          text: 'Change the hair color in this image to blonde. Generate a new image with the transformed hair.'
        },
        {
          type: 'image_url',
          image_url: {
            url: base64Image
          }
        }
      ]
    }
  ];

  try {
    console.log('Making request to OpenRouter...');
    const response = await openai.chat.completions.create({
      model: 'google/gemini-2.5-flash-image-preview:free',
      messages: messages,
      modalities: ['image', 'text'],
      max_tokens: 2048
    });

    console.log('Response received:', JSON.stringify(response, null, 2));

    // Process the response
    if (response.choices && response.choices.length > 0) {
      const message = response.choices[0].message;
      
      // Check for generated images in the message
      if (message.images && message.images.length > 0) {
        console.log(`Found ${message.images.length} generated image(s)`);
        
        message.images.forEach((image, index) => {
          const imageUrl = image.image_url.url;
          if (imageUrl.startsWith('data:image/')) {
            const base64Data = imageUrl.split(',')[1];
            const buffer = Buffer.from(base64Data, 'base64');
            const filename = `generated_image_${index + 1}.png`;
            saveBinaryFile(filename, buffer);
            console.log(`Saved generated image as ${filename}`);
          }
        });
      } else {
        console.log('No images found in response');
      }
      
      // Display text content if any
      if (message.content) {
        console.log('Text response:', message.content);
      }
    }
  } catch (error) {
    console.error('Error generating content:', error);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

main();
