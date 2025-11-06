import React, { useState, useRef } from 'react';

const DragHandleIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
);

const RemoveIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

interface PlaylistProps {
    playlist: File[];
    currentIndex: number;
    onPlayIndex: (index: number) => void;
    onRemoveIndex: (index: number) => void;
    onReorder: (startIndex: number, endIndex: number) => void;
    onAddFiles: (files: FileList) => void;
}

const Playlist: React.FC<PlaylistProps> = ({ playlist, currentIndex, onPlayIndex, onRemoveIndex, onReorder, onAddFiles }) => {
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const dragOverIndex = useRef<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragStart = (e: React.DragEvent<HTMLLIElement>, index: number) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragEnter = (index: number) => {
        dragOverIndex.current = index;
    };
    
    const handleDragEnd = () => {
        if (draggedIndex !== null && dragOverIndex.current !== null && draggedIndex !== dragOverIndex.current) {
            onReorder(draggedIndex, dragOverIndex.current);
        }
        setDraggedIndex(null);
        dragOverIndex.current = null;
    };
    

    const handleAddClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            onAddFiles(e.target.files);
            e.target.value = '';
        }
    };

    return (
        <div className="bg-gray-800/50 rounded-2xl p-4 h-full flex flex-col ring-1 ring-white/10 min-h-[50vh] lg:min-h-0">
            <div className="flex justify-between items-center mb-4 flex-shrink-0">
                <h2 className="text-xl font-bold">Up Next</h2>
                <button 
                    onClick={handleAddClick}
                    className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                    title="Add more files"
                >
                    Add Files
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple className="hidden" accept="audio/*,video/*" />
            </div>
            {playlist.length === 0 ? (
                <div className="flex-grow flex items-center justify-center text-gray-500">
                    Your queue is empty.
                </div>
            ) : (
                <ul onDragEnd={handleDragEnd} className="overflow-y-auto flex-grow pr-1">
                    {playlist.map((file, index) => (
                        <li
                            key={index + file.name}
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragEnter={() => handleDragEnter(index)}
                            className={`flex items-center p-2 rounded-lg cursor-grab group transition-all duration-200 mb-2 ${currentIndex === index ? 'bg-indigo-600/50' : 'hover:bg-gray-700/50'} ${draggedIndex === index ? 'opacity-50 ring-2 ring-indigo-500' : ''}`}
                        >
                            <span className="text-gray-500 group-hover:text-gray-300">
                                <DragHandleIcon />
                            </span>
                            <div className="flex-grow ml-3 mr-2 min-w-0" onClick={() => onPlayIndex(index)}>
                                <p className="font-semibold truncate text-sm">{file.name}</p>
                                <p className="text-xs text-gray-400">{(file.size / (1024*1024)).toFixed(2)} MB</p>
                            </div>
                            <button 
                                onClick={() => onRemoveIndex(index)} 
                                className="text-gray-500 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                title="Remove from queue"
                            >
                                <RemoveIcon/>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default Playlist;
