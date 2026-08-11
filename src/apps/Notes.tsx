import React, { useState, useEffect } from 'react';
import { Check, Loader2, Plus, Save, Trash2, WifiOff } from 'lucide-react';
import { createDocument, deleteDocument, getCollection, initStudent, updateDocument } from '../lib/cosmosApi';
import { useNotificationStore } from '../stores/notificationStore';

interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
  isTemp?: boolean;
  isDirty?: boolean;
  isSaving?: boolean;
}

const STUDENT_ID_KEY = 'cosmos_notes_studentId';
const NOTES_COLLECTION = 'notes';

export const Notes: React.FC = () => {
  const [studentId, setStudentId] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState('');
  const pushNotification = useNotificationStore(state => state.push);

  useEffect(() => {
    let cancelled = false;

    const loadNotes = async (activeStudentId: string) => {
      const response = await getCollection<Omit<Note, 'id'>>(activeStudentId, NOTES_COLLECTION);
      const remoteNotes = response.documents.map(note => ({
        ...note,
        updatedAt: note.updatedAt ?? Date.now(),
        isTemp: false,
        isDirty: false,
        isSaving: false,
      }));
      if (!cancelled) {
        setNotes(remoteNotes);
        setActiveId(remoteNotes[0]?.id ?? '');
      }
    };

    const initialize = async () => {
      try {
        setLoading(true);
        setSyncError('');
        const savedStudentId = localStorage.getItem(STUDENT_ID_KEY);
        if (savedStudentId) {
          setStudentId(savedStudentId);
          await loadNotes(savedStudentId);
          return;
        }

        const initResponse = await initStudent();
        localStorage.setItem(STUDENT_ID_KEY, initResponse.studentId);
        setStudentId(initResponse.studentId);
        await loadNotes(initResponse.studentId);
      } catch (error) {
        if (!cancelled) {
          setSyncError(error instanceof Error ? error.message : 'Unable to sync notes');
          pushNotification({
            type: 'error',
            title: 'Notes sync failed',
            message: 'Cosmos could not reach the notes backend.',
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initialize();

    return () => {
      cancelled = true;
    };
  }, [pushNotification]);

  const activeNote = notes.find(n => n.id === activeId);

  const createNote = async () => {
    if (!studentId) return;
    const tempId = `temp-${Date.now()}`;
    const newNote: Note = {
      id: tempId,
      title: 'New Note',
      content: '',
      updatedAt: Date.now(),
      isTemp: true,
      isDirty: false,
    };

    setNotes(current => [newNote, ...current]);
    setActiveId(tempId);

    try {
      const response = await createDocument(studentId, NOTES_COLLECTION, {
        title: newNote.title,
        content: newNote.content,
        updatedAt: newNote.updatedAt,
      });
      setNotes(current => current.map(note =>
        note.id === tempId
          ? { ...note, id: response.documentId, isTemp: false }
          : note
      ));
      setActiveId(currentId => currentId === tempId ? response.documentId : currentId);
    } catch {
      setNotes(current => current.filter(note => note.id !== tempId));
      setActiveId(currentId => currentId === tempId ? notes[0]?.id ?? '' : currentId);
      pushNotification({
        type: 'error',
        title: 'Create failed',
        message: 'The backend did not create the note.',
      });
    }
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(current => current.map(n =>
      n.id === id ? { ...n, ...updates, updatedAt: Date.now(), isDirty: true } : n
    ));
  };

  const saveNote = async (id: string) => {
    const note = notes.find(n => n.id === id);
    if (!studentId || !note || note.isTemp || note.isSaving) return;

    setNotes(current => current.map(n => n.id === id ? { ...n, isSaving: true } : n));
    try {
      await updateDocument(studentId, NOTES_COLLECTION, id, {
        title: note.title,
        content: note.content,
        updatedAt: Date.now(),
      });
      setNotes(current => current.map(n =>
        n.id === id ? { ...n, isDirty: false, isSaving: false, updatedAt: Date.now() } : n
      ));
      pushNotification({
        type: 'success',
        title: 'Note saved',
        message: note.title || 'Untitled note',
      });
    } catch {
      setNotes(current => current.map(n => n.id === id ? { ...n, isSaving: false } : n));
      pushNotification({
        type: 'error',
        title: 'Save failed',
        message: 'The note is still edited locally.',
      });
    }
  };

  const deleteNote = (id: string) => {
    const note = notes.find(n => n.id === id);
    const next = notes.filter(n => n.id !== id);
    setNotes(next);
    if (activeId === id) setActiveId(next[0]?.id || '');

    if (!studentId || note?.isTemp) return;
    deleteDocument(studentId, NOTES_COLLECTION, id).catch(() => {
      pushNotification({
        type: 'warning',
        title: 'Delete failed',
        message: 'The note disappeared locally but may still exist remotely.',
      });
    });
  };

  return (
    <div className="flex h-full bg-black/50 text-white">
      {/* Sidebar */}
      <div className="w-64 bg-black/20 border-r border-white/10 flex flex-col">
        <div className="p-4 border-b border-white/10 flex justify-between items-center">
          <div>
            <h2 className="font-semibold text-white/90">Notes</h2>
            <div className="text-[10px] text-white/40">{studentId ? `ID ${studentId}` : 'Connecting...'}</div>
          </div>
          <button
            onClick={createNote}
            disabled={!studentId || loading}
            className="p-1 hover:bg-white/10 rounded disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Create note"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-auto p-2 flex flex-col gap-1">
          {loading && (
            <div className="flex items-center gap-2 p-3 text-xs text-white/40">
              <Loader2 size={14} className="animate-spin" />
              Loading notes
            </div>
          )}
          {syncError && !loading && (
            <div className="flex items-center gap-2 p-3 text-xs text-red-200 bg-red-500/10 border border-red-500/20 rounded-lg">
              <WifiOff size={14} />
              Backend unavailable
            </div>
          )}
          {notes.map(note => (
            <div 
              key={note.id}
              onClick={() => setActiveId(note.id)}
              className={`p-3 rounded-lg cursor-pointer flex justify-between items-start group ${activeId === note.id ? 'bg-blue-500/20 text-blue-100' : 'hover:bg-white/5 text-white/70'}`}
            >
              <div className="overflow-hidden">
                <div className="font-medium truncate flex items-center gap-1.5">
                  <span className="truncate">{note.title || 'Untitled'}</span>
                  {note.isTemp && <Loader2 size={11} className="animate-spin shrink-0 text-white/40" />}
                  {note.isDirty && !note.isTemp && <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0" />}
                </div>
                <div className="text-xs opacity-60 truncate mt-1">{note.content || 'No additional text'}</div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                className={`p-1 rounded hover:bg-red-500/50 text-red-300 opacity-0 group-hover:opacity-100 transition-opacity`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col bg-transparent">
        {activeNote ? (
          <>
            <div className="flex items-center gap-3 px-6 pt-5">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateNote(activeId, { title: e.target.value })}
                className="flex-1 min-w-0 bg-transparent border-none outline-none text-2xl font-bold text-white placeholder-white/30"
                placeholder="Note Title"
              />
              <button
                onClick={() => saveNote(activeNote.id)}
                disabled={activeNote.isTemp || activeNote.isSaving || !activeNote.isDirty}
                className="h-9 px-3 rounded-lg bg-blue-500/80 hover:bg-blue-500 text-white text-sm font-medium flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-blue-500/80"
              >
                {activeNote.isSaving ? <Loader2 size={15} className="animate-spin" /> : activeNote.isDirty ? <Save size={15} /> : <Check size={15} />}
                Save
              </button>
            </div>
            <textarea 
              value={activeNote.content}
              onChange={(e) => updateNote(activeId, { content: e.target.value })}
              className="flex-1 bg-transparent border-none outline-none px-6 pb-6 text-white/90 resize-none"
              placeholder="Start typing..."
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-white/30">
            Select or create a note
          </div>
        )}
      </div>
    </div>
  );
};
