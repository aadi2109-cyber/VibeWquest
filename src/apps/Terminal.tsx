import React, { useState, useRef, useEffect } from 'react';

interface TerminalEntry {
  type: 'input' | 'output';
  content: string;
}

export const Terminal: React.FC = () => {
  const [history, setHistory] = useState<TerminalEntry[]>([
    { type: 'output', content: 'Cosmos OS Terminal [Version 1.0.0]' },
    { type: 'output', content: 'Type "help" to see available commands.' },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    let output = '';
    const args = trimmed.toLowerCase().split(' ');

    switch (args[0]) {
      case 'help':
        output = 'Available commands: help, clear, about, whoami, version, projects, skills, neofetch\nQuest IT: quest it tech, quest it content, quest it design, quest it events';
        break;
      case 'clear':
        setHistory([]);
        return;
      case 'about':
        output = 'Cosmos OS is a browser-based desktop operating system mockup built with React.';
        break;
      case 'whoami':
        output = 'guest';
        break;
      case 'version':
        output = 'Cosmos OS v1.0.0 (Web)';
        break;
      case 'projects':
        output = '- Cosmos OS\n- Project 2\n- Project 3';
        break;
      case 'skills':
        output = 'React, TypeScript, Tailwind CSS, Framer Motion, Zustand';
        break;
      case 'neofetch':
        output = `
       .           user@cosmos
      / \\          -----------
     /   \\         OS: Cosmos OS
    /_____\\        Host: Browser
                   Kernel: Web
                   Uptime: 0 mins
                   Shell: Cosmos Term
                   WM: CosmosWM
`;
        break;
      case 'quest':
        if (args[1] === 'it') {
          if (args[2] === 'tech') output = 'Quest IT Tech Team: ...';
          else if (args[2] === 'content') output = 'Quest IT Content Team: ...';
          else if (args[2] === 'design') output = 'Quest IT Design Team: ...';
          else if (args[2] === 'events') output = 'Quest IT Events Team: ...';
          else output = 'Unknown quest it command. Try tech, content, design, events.';
        } else {
          output = 'Unknown command. Type "help".';
        }
        break;
      default:
        output = `Command not found: ${args[0]}`;
    }

    setHistory(prev => [
      ...prev, 
      { type: 'input', content: trimmed },
      { type: 'output', content: output }
    ]);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleCommand(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-black/90 text-[#0f0] p-4 font-mono text-sm overflow-auto">
      {history.map((entry, idx) => (
        <div key={idx} className="mb-1 whitespace-pre-wrap">
          {entry.type === 'input' ? (
            <span><span className="text-blue-400">user@cosmos</span>:<span className="text-blue-200">~</span>$ {entry.content}</span>
          ) : (
            <span>{entry.content}</span>
          )}
        </div>
      ))}
      <form onSubmit={onSubmit} className="flex">
        <span className="mr-2"><span className="text-blue-400">user@cosmos</span>:<span className="text-blue-200">~</span>$</span>
        <input 
          autoFocus
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-transparent border-none outline-none text-[#0f0] caret-[#0f0]"
        />
      </form>
      <div ref={endRef} />
    </div>
  );
};
