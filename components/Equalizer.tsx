import React from 'react';

interface EqualizerProps {
    bands: number[];
    gains: number[];
    onGainChange: (bandIndex: number, gain: number) => void;
    onReset: () => void;
}

const formatFrequency = (freq: number): string => {
    if (freq >= 1000) {
        return (freq / 1000).toFixed(freq < 10000 ? 1 : 0) + 'k';
    }
    return String(freq);
}

const Equalizer: React.FC<EqualizerProps> = ({ bands, gains, onGainChange, onReset }) => {
    return (
        <div className="absolute bottom-full w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="bg-black/70 backdrop-blur-md rounded-lg p-4 flex justify-center items-center gap-4 sm:gap-6 max-w-sm mx-auto shadow-2xl ring-1 ring-white/10">
                <div className="flex justify-center items-end gap-4 sm:gap-6 h-32">
                    {bands.map((freq, i) => (
                        <div key={freq} className="flex flex-col items-center">
                            <input 
                                type="range" 
                                min="-20" 
                                max="20" 
                                step="1" 
                                value={gains[i]} 
                                onChange={(e) => onGainChange(i, parseFloat(e.target.value))}
                                className="w-2 h-24 appearance-none cursor-pointer [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-gray-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-500"
                                // Fix: Corrected non-standard 'bt-lr' to 'vertical-lr' for CSS writingMode property to resolve TypeScript error.
                                style={{ writingMode: 'vertical-lr' }}
                                aria-label={`${formatFrequency(freq)} Hz band`}
                            />
                            <span className="text-xs text-gray-400 mt-2 font-mono">{formatFrequency(freq)}</span>
                        </div>
                    ))}
                </div>
                 <button 
                    onClick={onReset}
                    className="self-start text-xs font-semibold text-gray-400 hover:text-white transition-colors border border-gray-600 rounded-full px-3 py-1"
                >
                    Reset
                </button>
            </div>
        </div>
    );
};

export default Equalizer;