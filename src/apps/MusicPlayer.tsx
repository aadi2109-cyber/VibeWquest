import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Shuffle, Repeat, Upload } from 'lucide-react';

interface Track {
  name: string;
  url: string;
}

export const MusicPlayer: React.FC = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [currentTrack, setCurrentTrack] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newTracks = Array.from(e.target.files).map(file => ({
        name: file.name,
        url: URL.createObjectURL(file)
      }));
      setTracks([...tracks, ...newTracks]);
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.play();
      else audioRef.current.pause();
    }
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime / (audioRef.current.duration || 1));
    }
  };

  const handleEnded = () => {
    if (isRepeat) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else if (isShuffle) {
      setCurrentTrack(Math.floor(Math.random() * tracks.length));
    } else if (currentTrack < tracks.length - 1) {
      setCurrentTrack(currentTrack + 1);
    } else {
      setIsPlaying(false);
    }
  };

  return (
    <div className="flex h-full bg-black/60 text-white p-6 gap-6">
      <audio 
        ref={audioRef} 
        src={tracks[currentTrack]?.url} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      
      {/* Left side: CD & Controls */}
      <div className="w-64 flex flex-col items-center gap-6">
        <div className={`w-48 h-48 rounded-full border-4 border-white/10 bg-gradient-to-tr from-gray-800 to-gray-600 flex items-center justify-center ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }}>
          <div className="w-12 h-12 rounded-full bg-black" />
        </div>
        
        <div className="text-center w-full">
          <h3 className="font-medium truncate">{tracks[currentTrack]?.name || 'No Track Selected'}</h3>
          <p className="text-sm text-white/50">Local Audio</p>
        </div>

        <div className="w-full flex items-center gap-2">
          <span className="text-xs text-white/50">{Math.floor((audioRef.current?.currentTime || 0) / 60)}:{(Math.floor(audioRef.current?.currentTime || 0) % 60).toString().padStart(2, '0')}</span>
          <div 
            className="flex-1 h-1 bg-white/20 rounded-full cursor-pointer relative"
            onClick={(e) => {
              if (audioRef.current) {
                const rect = e.currentTarget.getBoundingClientRect();
                const pos = (e.clientX - rect.left) / rect.width;
                audioRef.current.currentTime = pos * audioRef.current.duration;
              }
            }}
          >
            <div className="absolute top-0 left-0 h-full bg-blue-500 rounded-full" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => setIsShuffle(!isShuffle)} className={`${isShuffle ? 'text-blue-400' : 'text-white/50'} hover:text-white`}>
            <Shuffle size={16} />
          </button>
          <button onClick={() => setCurrentTrack(Math.max(0, currentTrack - 1))} className="text-white hover:text-blue-400">
            <SkipBack size={24} />
          </button>
          <button onClick={() => setIsPlaying(!isPlaying)} className="w-12 h-12 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-transform">
            {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
          </button>
          <button onClick={() => setCurrentTrack(Math.min(tracks.length - 1, currentTrack + 1))} className="text-white hover:text-blue-400">
            <SkipForward size={24} />
          </button>
          <button onClick={() => setIsRepeat(!isRepeat)} className={`${isRepeat ? 'text-blue-400' : 'text-white/50'} hover:text-white`}>
            <Repeat size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2 w-full mt-2">
          <Volume2 size={16} className="text-white/50" />
          <input 
            type="range" 
            min="0" max="1" step="0.01" 
            value={volume} 
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="flex-1" 
          />
        </div>
      </div>

      {/* Right side: Playlist */}
      <div className="flex-1 flex flex-col bg-white/5 rounded-xl border border-white/10 p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold">Playlist</h2>
          <label className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded cursor-pointer text-sm">
            <Upload size={14} /> Upload Audio
            <input type="file" accept="audio/*,video/mp4" multiple className="hidden" onChange={handleUpload} />
          </label>
        </div>
        <div className="flex-1 overflow-auto flex flex-col gap-1">
          {tracks.length === 0 ? (
            <div className="text-white/30 text-center mt-10">Upload MP3/MP4 files to play</div>
          ) : (
            tracks.map((track, idx) => (
              <div 
                key={idx}
                onClick={() => {
                  setCurrentTrack(idx);
                  setIsPlaying(true);
                }}
                className={`p-2 rounded cursor-pointer flex items-center gap-3 ${idx === currentTrack ? 'bg-blue-500/20 text-blue-300' : 'hover:bg-white/10 text-white/80'}`}
              >
                <div className="w-6 text-center text-xs opacity-50">{idx + 1}</div>
                <div className="truncate">{track.name}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
