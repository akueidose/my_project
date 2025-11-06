import React, { useState, useEffect, useCallback } from 'react';
import FileSelector from './components/FileSelector';
import MediaPlayer from './components/MediaPlayer';
import Playlist from './components/Playlist';

function App() {
  const [playlist, setPlaylist] = useState<File[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);

  const currentFile = currentIndex >= 0 && currentIndex < playlist.length ? playlist[currentIndex] : null;
  const fileUrl = currentFile ? URL.createObjectURL(currentFile) : null;
  const fileType = currentFile?.type.startsWith('audio/') ? 'audio' : currentFile?.type.startsWith('video/') ? 'video' : null;

  useEffect(() => {
    // This effect handles the cleanup of object URLs to prevent memory leaks.
    const currentUrl = fileUrl;
    return () => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [fileUrl]);
  
  const handleFilesChange = useCallback((files: FileList) => {
    const newFiles = Array.from(files);
    setPlaylist(prev => {
        const updatedPlaylist = [...prev, ...newFiles];
        // If nothing was playing, start playing the first newly added file.
        if (currentIndex === -1 && updatedPlaylist.length > 0) {
            setCurrentIndex(0);
        }
        return updatedPlaylist;
    });
  }, [currentIndex]);
  
  const handlePlayIndex = useCallback((index: number) => {
    if (index >= 0 && index < playlist.length) {
      setCurrentIndex(index);
    }
  }, [playlist.length]);

  const handleRemoveIndex = useCallback((index: number) => {
    setPlaylist(prev => {
      const newPlaylist = prev.filter((_, i) => i !== index);
      
      if (index < currentIndex) {
        setCurrentIndex(c => c - 1);
      } else if (index === currentIndex) {
        if (newPlaylist.length === 0) {
            setCurrentIndex(-1);
        } else if (currentIndex >= newPlaylist.length) {
            setCurrentIndex(newPlaylist.length - 1);
        }
      }
      return newPlaylist;
    });
  }, [currentIndex]);

  const handleReorderPlaylist = useCallback((startIndex: number, endIndex: number) => {
    setPlaylist(prev => {
        const result = Array.from(prev);
        const [removed] = result.splice(startIndex, 1);
        result.splice(endIndex, 0, removed);

        if (currentIndex === startIndex) {
            setCurrentIndex(endIndex);
        } else if (startIndex < currentIndex && endIndex >= currentIndex) {
            setCurrentIndex(c => c - 1);
        } else if (startIndex > currentIndex && endIndex <= currentIndex) {
            setCurrentIndex(c => c + 1);
        }
        return result;
    });
  }, [currentIndex]);
  
  const handlePlayNext = useCallback(() => {
    if (currentIndex < playlist.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentIndex, playlist.length]);

  const handlePlayPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  }, [currentIndex]);


  return (
    <div className="bg-gray-900 text-white min-h-screen flex flex-col items-center justify-center font-sans p-4">
      <div className="w-full max-w-7xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            Harmonia Player
          </h1>
          <p className="text-gray-400 mt-2">Create your playlist and enjoy seamless playback.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-gray-800/50 rounded-2xl shadow-2xl shadow-indigo-500/10 overflow-hidden ring-1 ring-white/10 flex items-center justify-center">
            {fileUrl && fileType && currentFile ? (
              <MediaPlayer 
                key={currentFile.name + currentIndex}
                fileUrl={fileUrl} 
                fileType={fileType} 
                currentFile={currentFile}
                onTrackEnd={handlePlayNext}
                onNext={handlePlayNext}
                onPrevious={handlePlayPrevious}
                hasNext={currentIndex < playlist.length - 1}
                hasPrevious={currentIndex > 0}
                onAddFiles={handleFilesChange}
              />
            ) : (
              <FileSelector onFileSelect={handleFilesChange} />
            )}
          </div>
          <div className="lg:col-span-1">
            <Playlist
              playlist={playlist}
              currentIndex={currentIndex}
              onPlayIndex={handlePlayIndex}
              onRemoveIndex={handleRemoveIndex}
              onReorder={handleReorderPlaylist}
              onAddFiles={handleFilesChange}
            />
          </div>
        </main>

        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>Powered by React & Tailwind CSS</p>
        </footer>
      </div>
    </div>
  );
}

export default App;