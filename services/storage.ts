import { Note, Folder } from '../types';
import { v4 as uuidv4 } from 'uuid';

const NOTES_KEY = 'inotes_data_notes';
const FOLDERS_KEY = 'inotes_data_folders';

// Initial Data
const INITIAL_FOLDERS: Folder[] = [
  { id: 'all', name: 'All iCloud', icon: 'cloud', type: 'system' },
  { id: 'notes', name: 'Notes', icon: 'folder', type: 'system' },
  { id: 'recently_deleted', name: 'Recently Deleted', icon: 'trash', type: 'system' },
];

const INITIAL_NOTES: Note[] = [
  {
    id: 'welcome-note',
    folderId: 'notes',
    title: 'Welcome to iNotes',
    content: 'This is a demo of an Apple-style notes app.\n\nTry using the AI features by tapping the magic wand icon in the editor!\n\nIt works great on your Xiaomi 15.',
    updatedAt: Date.now(),
    pinned: true,
  }
];

export const getFolders = (): Folder[] => {
  const stored = localStorage.getItem(FOLDERS_KEY);
  if (!stored) {
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(INITIAL_FOLDERS));
    return INITIAL_FOLDERS;
  }
  return JSON.parse(stored);
};

export const getNotes = (): Note[] => {
  const stored = localStorage.getItem(NOTES_KEY);
  if (!stored) {
    localStorage.setItem(NOTES_KEY, JSON.stringify(INITIAL_NOTES));
    return INITIAL_NOTES;
  }
  return JSON.parse(stored);
};

export const saveNote = (note: Note): void => {
  const notes = getNotes();
  const index = notes.findIndex(n => n.id === note.id);
  if (index >= 0) {
    notes[index] = note;
  } else {
    notes.push(note);
  }
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
};

export const deleteNote = (noteId: string): void => {
  let notes = getNotes();
  // In a real app, move to "recently deleted" first. For now, hard delete.
  notes = notes.filter(n => n.id !== noteId);
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
};

export const createNote = (folderId: string = 'notes'): Note => {
  const newNote: Note = {
    id: uuidv4(),
    folderId,
    title: '',
    content: '',
    updatedAt: Date.now(),
    pinned: false,
  };
  saveNote(newNote);
  return newNote;
};
