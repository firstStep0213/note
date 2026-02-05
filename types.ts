export interface Note {
  id: string;
  folderId: string;
  title: string;
  content: string;
  updatedAt: number; // Timestamp
  pinned: boolean;
}

export interface Folder {
  id: string;
  name: string;
  icon: string; // Lucide icon name or emoji
  type: 'system' | 'user';
}

export enum ViewState {
  FOLDERS = 'FOLDERS',
  LIST = 'LIST',
  EDITOR = 'EDITOR'
}

export type AIAction = 'summarize' | 'fix_grammar' | 'continue' | 'shorter';