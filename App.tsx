import React, { useState, useEffect } from 'react';
import { ViewState, Note, Folder } from './types';
import { getFolders, getNotes, createNote, saveNote } from './services/storage';
import FolderList from './components/FolderList';
import NoteList from './components/NoteList';
import Editor from './components/Editor';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.FOLDERS);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  useEffect(() => {
    // Initial Load
    setFolders(getFolders());
    setNotes(getNotes());

    // Setup History API for Android Back Gesture
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state;
      if (state && state.view) {
        // Restore state from history
        if (state.view === ViewState.FOLDERS) {
           setView(ViewState.FOLDERS);
           setSelectedFolderId(null);
           setSelectedNote(null);
        } else if (state.view === ViewState.LIST) {
           setView(ViewState.LIST);
           setSelectedFolderId(state.folderId);
           setSelectedNote(null);
        } else if (state.view === ViewState.EDITOR) {
           setView(ViewState.EDITOR);
           setSelectedFolderId(state.folderId);
           setSelectedNote(state.note);
        }
      } else {
        // Default fallback
        setView(ViewState.FOLDERS);
        setSelectedFolderId(null);
        setSelectedNote(null);
      }
    };

    // Replace initial state
    window.history.replaceState({ view: ViewState.FOLDERS }, '');
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const refreshData = () => {
      setNotes(getNotes());
  };

  const handleSelectFolder = (folderId: string) => {
    setSelectedFolderId(folderId);
    setView(ViewState.LIST);
    // Push history for back navigation
    window.history.pushState({ view: ViewState.LIST, folderId }, '');
  };

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
    setView(ViewState.EDITOR);
    // Push history for back navigation
    window.history.pushState({ view: ViewState.EDITOR, folderId: selectedFolderId, note }, '');
  };

  const handleCreateNote = () => {
    const newNote = createNote(selectedFolderId || 'notes');
    setNotes(prev => [newNote, ...prev]);
    setSelectedNote(newNote);
    setView(ViewState.EDITOR);
    // Push history
    window.history.pushState({ view: ViewState.EDITOR, folderId: selectedFolderId, note: newNote }, '');
  };

  const handleSaveNote = (updatedNote: Note) => {
    saveNote(updatedNote);
    setNotes(prev => prev.map(n => n.id === updatedNote.id ? updatedNote : n));
    
    // Update current history state to reflect saved note content if we reload
    window.history.replaceState({ 
        view: ViewState.EDITOR, 
        folderId: selectedFolderId, 
        note: updatedNote 
    }, '');
  };

  const handleBack = () => {
      // Trigger browser back to sync with Android gesture
      window.history.back();
      // Data refresh happens on re-render, but we can force fetch if needed
      setTimeout(refreshData, 50); 
  };

  // Helper to get notes for current folder
  const currentFolderNotes = notes
    .filter(n => {
        if (!selectedFolderId) return false;
        if (selectedFolderId === 'all') return true;
        if (selectedFolderId === 'notes') return n.folderId === 'notes';
        if (selectedFolderId === 'recently_deleted') return false; 
        return n.folderId === selectedFolderId;
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);

  // Helper for counts
  const getCounts = () => {
      const counts: Record<string, number> = {};
      folders.forEach(f => {
          if (f.id === 'all') {
              counts[f.id] = notes.length;
          } else {
              counts[f.id] = notes.filter(n => n.folderId === f.id).length;
          }
      });
      return counts;
  };

  return (
    <div className="h-full w-full bg-black overflow-hidden relative">
      {/* Layer 1: Folders */}
      <div 
        className={`absolute inset-0 transition-transform duration-300 ease-in-out bg-gray-100 ${
            view !== ViewState.FOLDERS ? 'scale-95 opacity-90 brightness-90' : 'scale-100 opacity-100'
        }`}
      >
        <FolderList 
            folders={folders} 
            onSelectFolder={handleSelectFolder}
            noteCounts={getCounts()} 
        />
      </div>

      {/* Layer 2: Note List */}
      <div 
        className={`absolute inset-0 bg-white transition-transform duration-300 ease-out shadow-2xl ${
            view === ViewState.FOLDERS 
                ? 'translate-x-full' 
                : view === ViewState.EDITOR 
                    ? 'scale-95 brightness-95'
                    : 'translate-x-0'
        }`}
        style={{ pointerEvents: view === ViewState.FOLDERS ? 'none' : 'auto' }}
      >
        <NoteList 
            folder={folders.find(f => f.id === selectedFolderId)}
            notes={currentFolderNotes}
            onBack={handleBack}
            onSelectNote={handleSelectNote}
            onCreateNote={handleCreateNote}
        />
      </div>

      {/* Layer 3: Editor */}
      <div 
        className={`absolute inset-0 bg-white transition-transform duration-300 ease-out shadow-2xl ${
            view !== ViewState.EDITOR ? 'translate-x-full' : 'translate-x-0'
        }`}
      >
        {selectedNote && (
            <Editor 
                note={selectedNote} 
                onBack={handleBack}
                onSave={handleSaveNote}
            />
        )}
      </div>
    </div>
  );
};

export default App;