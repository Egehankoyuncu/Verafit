import React from 'react';
import { GenerationResult } from '../types';
import { Button } from './Button';

interface ResultModalProps {
  result: GenerationResult | null;
  onClose: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({ result, onClose }) => {
  if (!result) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-zinc-900 border border-white/10 rounded-3xl max-w-5xl w-full flex flex-col md:flex-row overflow-hidden shadow-2xl">
        
        {/* Image Area */}
        <div className="flex-1 bg-black flex items-center justify-center p-8 relative group">
          <img 
            src={result.imageUrl} 
            alt="Virtual Try-On Result" 
            className="max-h-[70vh] w-auto object-contain rounded-lg shadow-2xl z-10"
          />
        </div>

        {/* Sidebar */}
        <div className="w-full md:w-96 bg-zinc-900 p-8 flex flex-col border-l border-white/5">
          <div className="mb-8">
            <h2 className="text-3xl font-semibold text-white mb-3 tracking-tight">It Fits perfectly.</h2>
            <p className="text-gray-400 text-base leading-relaxed">
                Your virtual try-on is ready.
            </p>
          </div>

          <div className="mt-auto flex flex-col gap-4">
            <a 
                href={result.imageUrl} 
                download={`verafit-tryon-${Date.now()}.png`}
                className="w-full"
            >
                <Button onClick={() => {}} variant="secondary" className="w-full h-12 rounded-full text-base">
                    Download Photo
                </Button>
            </a>
            <Button onClick={onClose} variant="primary" className="w-full h-12 rounded-full text-base">
                Try Another
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
