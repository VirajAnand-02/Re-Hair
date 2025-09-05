import React from 'react';

const ImageUploader = () => {
  return (
    <div className="p-4 border rounded-lg shadow-md bg-gray-50">
      <h2 className="text-lg font-semibold mb-2">Upload Your Image</h2>
      <input type="file" className="block w-full text-sm text-gray-500
        file:mr-4 file:py-2 file:px-4
        file:rounded-full file:border-0
        file:text-sm file:font-semibold
        file:bg-violet-50 file:text-violet-700
        hover:file:bg-violet-100"
      />
    </div>
  );
};

export default ImageUploader;