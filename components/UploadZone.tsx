import React, { useRef } from 'react';
import { ALLOWED_TYPES, MAX_FILE_SIZE_MB } from '../constants';
import { UploadedImage } from '../types';

interface UploadZoneProps {
  label: string;
  image: UploadedImage | null;
  onImageSelect: (img: UploadedImage) => void;
  onRemove: () => void;
  icon: React.ReactNode;
  disabled?: boolean;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ 
  label, 
  image, 
  onImageSelect, 
  onRemove,
  icon,
  disabled
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      alert("Invalid file type. Please upload JPG, PNG, or WebP.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      alert(`File too large. Max size is ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      onImageSelect({
        file,
        previewUrl: URL.createObjectURL(file),
        base64
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-4 w-full group/zone">
      <div className="flex justify-between items-center px-1">
        <label className="text-sm font-medium text-gray-400 uppercase tracking-wide">{label}</label>
        {image && (
          <button 
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="text-xs text-red-400 hover:text-red-300 transition-colors bg-red-500/10 px-2 py-1 rounded-full"
          >
            Remove
          </button>
        )}
      </div>

      <div 
        className={`
          relative cursor-pointer rounded-2xl h-96 w-full transition-all duration-500 overflow-hidden
          ${image ? 'bg-black border border-white/10' : 'bg-zinc-800/30 border border-white/5 hover:bg-zinc-800/50 hover:border-white/20'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          className="hidden" 
          accept={ALLOWED_TYPES.join(',')}
          onChange={handleFileChange}
          disabled={disabled}
        />

        {image ? (
          <div className="w-full h-full relative group">
            <img 
                src={image.previewUrl} 
                alt={label} 
                className="w-full h-full object-contain p-4 transition-transform duration-700 group-hover:scale-105" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                <span className="text-white text-sm font-medium bg-black/50 backdrop-blur px-3 py-1 rounded-full border border-white/10">Change Image</span>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 gap-6 transition-all duration-300 group-hover/zone:text-gray-300">
            <div className="p-5 rounded-full bg-zinc-800/50 border border-white/5 shadow-inner group-hover/zone:scale-110 group-hover/zone:bg-zinc-700 transition-all duration-500">
              {icon}
            </div>
            <div className="text-center space-y-1">
                <p className="text-sm font-medium text-gray-300">Click to upload</p>
                <p className="text-xs text-gray-600">JPG, PNG, WebP up to {MAX_FILE_SIZE_MB}MB</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
