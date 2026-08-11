import React, { useState } from 'react';
import { Folder, File, Home, Image as ImageIcon, Download, ChevronRight, HardDrive } from 'lucide-react';

const fileSystem: any = {
  Home: {
    type: 'dir',
    children: {
      Documents: {
        type: 'dir',
        children: {
          'Readme.txt': { type: 'file' },
          'Secret.txt': { type: 'file' }
        }
      },
      Pictures: { type: 'dir', children: { 'wallpaper.jpg': { type: 'file' } } },
      Downloads: { type: 'dir', children: {} }
    }
  }
};

export const FileExplorer: React.FC = () => {
  const [path, setPath] = useState<string[]>(['Home']);

  // Navigate deeper
  const navigateTo = (folder: string) => {
    setPath([...path, folder]);
  };

  // Navigate to specific breadcrumb
  const jumpTo = (index: number) => {
    setPath(path.slice(0, index + 1));
  };

  // Get current directory content
  let currentDir = fileSystem;
  for (const p of path) {
    if (currentDir[p] && currentDir[p].type === 'dir') {
      currentDir = currentDir[p].children;
    } else {
      currentDir = {};
    }
  }

  const entries = Object.entries(currentDir || {});

  return (
    <div className="flex h-full bg-black/50 text-white">
      {/* Sidebar */}
      <div className="w-48 bg-black/20 border-r border-white/10 flex flex-col p-2 gap-1">
        <div className="px-2 py-1 text-xs font-semibold text-white/50 uppercase tracking-wider mb-1">Favorites</div>
        <button onClick={() => setPath(['Home'])} className="flex items-center gap-2 px-2 py-1.5 rounded bg-white/10 hover:bg-white/20 text-sm transition-colors">
          <Home size={16} className="text-blue-400" /> Home
        </button>
        <button onClick={() => setPath(['Home', 'Pictures'])} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/10 text-sm transition-colors text-white/80">
          <ImageIcon size={16} className="text-pink-400" /> Pictures
        </button>
        <button onClick={() => setPath(['Home', 'Downloads'])} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/10 text-sm transition-colors text-white/80">
          <Download size={16} className="text-green-400" /> Downloads
        </button>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar / Breadcrumbs */}
        <div className="h-12 border-b border-white/10 flex items-center px-4 bg-black/20">
          <div className="flex items-center gap-1 text-sm">
            <HardDrive size={16} className="text-white/50" />
            <ChevronRight size={16} className="text-white/30" />
            {path.map((p, i) => (
              <React.Fragment key={p}>
                <button 
                  onClick={() => jumpTo(i)}
                  className="hover:bg-white/10 px-2 py-1 rounded transition-colors"
                >
                  {p}
                </button>
                {i < path.length - 1 && <ChevronRight size={16} className="text-white/30" />}
              </React.Fragment>
            ))}
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 p-4 grid grid-cols-4 gap-4 content-start overflow-auto">
          {entries.length === 0 && (
            <div className="col-span-4 text-center text-white/30 mt-10">Folder is empty</div>
          )}
          {entries.map(([name, node]: [string, any]) => {
            const isDir = node.type === 'dir';
            return (
              <div 
                key={name}
                onDoubleClick={() => isDir && navigateTo(name)}
                className="flex flex-col items-center p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors text-center gap-2"
              >
                {isDir ? (
                  <Folder size={48} className="text-blue-400 fill-blue-400/20" />
                ) : (
                  <File size={48} className="text-white/50" />
                )}
                <span className="text-xs truncate w-full" title={name}>{name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
