'use client';

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';

interface ColorPaletteProps {
  selectedColor: string;
  onColorSelect: (color: string) => void;
  onDescriptionChange?: (description: string) => void;
}

const ColorPalette: React.FC<ColorPaletteProps> = ({ 
  selectedColor, 
  onColorSelect, 
  onDescriptionChange 
}) => {
  const [description, setDescription] = useState('');

  // Natural hair colors with their hex values and proper names
  const hairColors = [
    { color: '#000000', name: 'Black' },
    { color: '#2C1B18', name: 'Dark Brown' },
    { color: '#654321', name: 'Medium Brown' },
    { color: '#8B4513', name: 'Light Brown' },
    { color: '#A0522D', name: 'Chestnut Brown' },
    { color: '#CD853F', name: 'Light Chestnut Brown' },
    { color: '#A52A2A', name: 'Auburn' },
    { color: '#DC143C', name: 'Red' },
    { color: '#E4AFA0', name: 'Strawberry Blonde' },
    { color: '#FAF0BE', name: 'Blonde' },
    { color: '#808080', name: 'Gray' },
    { color: '#FFFFFF', name: 'White' }
  ];

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    onDescriptionChange?.(value);
  };
  
  return (
    <div className="space-y-6">
      {/* Hair Color Presets */}
      <div className="space-y-3">
        <label className="text-sm font-medium ">Select Hair Color</label>
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-6 gap-3 mt-[10px]">
          {hairColors.map(({ color, name }) => (
            <button
              key={name}
              onClick={() => onColorSelect(name)}
              className={`group relative w-12 h-12 rounded-lg border-2 transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${
                selectedColor === name 
                  ? 'ring-2 ring-primary scale-110 border-primary' 
                  : 'border-border hover:border-primary/50'
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Select ${name}`}
              title={name}
            >
              {selectedColor === name && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-white/90 shadow-sm border border-gray-300" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Hair Description Input */}
      <div className="space-y-3">
        <label className="text-sm font-medium">Describe Your Hair (Optional)</label>
        <Input
          type="text"
          value={description}
          onChange={(e) => handleDescriptionChange(e.target.value)}
          placeholder="e.g., shoulder-length, curly, with highlights..."
          className="w-full"
        />
        <p className="text-xs text-muted-foreground">
          Add specific details about your hair for more accurate transformation
        </p>
      </div>
    </div>
  );
};

export default ColorPalette;