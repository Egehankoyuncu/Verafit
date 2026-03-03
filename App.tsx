import React, { useState, useCallback } from 'react';
import { AppState, UploadedImage, GenerationResult } from './types';
import { UploadZone } from './components/UploadZone';
import { Button } from './components/Button';
import { ResultModal } from './components/ResultModal';
import { APP_NAME } from './constants';
import { generateTryOnImage } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [personImage, setPersonImage] = useState<UploadedImage | null>(null);
  const [garmentImage, setGarmentImage] = useState<UploadedImage | null>(null);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!personImage || !garmentImage) return;

    setState(AppState.PROCESSING);
    setErrorMsg(null);
    const startTime = Date.now();

    try {
        // --- REAL API CALL TO GEMINI ---
        const generatedImageBase64 = await generateTryOnImage(personImage.base64, garmentImage.base64);
        
        setResult({
            imageUrl: generatedImageBase64,
            metadata: {
                processingTimeMs: Date.now() - startTime,
                model: 'gemini-2.5-flash-image',
                resolution: '1024x1024',
                usageId: `req_${Math.random().toString(36).substr(2, 9)}`
            }
        });

        setState(AppState.COMPLETE);

    } catch (err: any) {
        console.error(err);
        setErrorMsg(err.message || "An unexpected error occurred during processing.");
        setState(AppState.ERROR);
    }
  }, [personImage, garmentImage]);

  const reset = () => {
    setPersonImage(null);
    setGarmentImage(null);
    setState(AppState.IDLE);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-white/20">
      
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-black/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <span className="text-lg font-medium tracking-tight text-white">{APP_NAME}</span>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 pt-32 pb-20 flex flex-col items-center">
        
        {/* Hero Section */}
        <div className="text-center max-w-2xl mb-16 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h2 className="text-5xl md:text-7xl font-semibold tracking-tighter text-white">
                Redefine Your Style.
            </h2>
            <p className="text-gray-400 text-xl md:text-2xl font-light leading-relaxed">
                Instantly see how any garment looks on you with our advanced AI.
            </p>
        </div>

        {/* Action Area */}
        <div className="w-full bg-zinc-900/50 border border-white/10 rounded-3xl p-8 md:p-12 backdrop-blur-sm shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                <UploadZone 
                    label="Person"
                    image={personImage}
                    onImageSelect={setPersonImage}
                    onRemove={() => setPersonImage(null)}
                    disabled={state === AppState.PROCESSING}
                    icon={
                        <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    }
                />
                <UploadZone 
                    label="Garment"
                    image={garmentImage}
                    onImageSelect={setGarmentImage}
                    onRemove={() => setGarmentImage(null)}
                    disabled={state === AppState.PROCESSING}
                    icon={
                        <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                    }
                />
            </div>

            {errorMsg && (
                <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3 justify-center">
                     <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                     </svg>
                    {errorMsg}
                </div>
            )}

            <div className="flex justify-center">
                <Button 
                    onClick={handleGenerate} 
                    disabled={!personImage || !garmentImage}
                    isLoading={state === AppState.PROCESSING}
                    className="w-full md:w-auto min-w-[240px] h-14 text-lg rounded-full"
                >
                    {state === AppState.PROCESSING ? 'Processing...' : 'Generate Try-On'}
                </Button>
            </div>
        </div>
      </main>

      {/* Result Modal */}
      {result && (
        <ResultModal 
            result={result} 
            onClose={reset} 
        />
      )}
    </div>
  );
};

export default App;
