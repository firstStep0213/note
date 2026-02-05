import React from 'react';
import { Note, Folder } from '../types';
import { ChevronLeft, SquarePen, Search } from 'lucide-react';
import { format } from 'date-fns';

interface NoteListProps {
  folder: Folder | undefined;
  notes: Note[];
  onBack: () => void;
  onSelectNote: (note: Note) => void;
  onCreateNote: () => void;
}

const NoteList: React.FC<NoteListProps> = ({ folder, notes, onBack, onSelectNote, onCreateNote }) => {
  
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    if (date.toDateString() === now.toDateString()) {
        return format(date, 'h:mm a');
    }
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    }
    return format(date, 'M/d/yy');
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* iOS Navigation Bar */}
      <div className="flex items-center justify-between px-2 pt-safe-top pb-2 bg-white z-10">
        <button 
            onClick={onBack}
            className="flex items-center text-yellow-500 px-1 py-2 hover:opacity-50 transition-opacity active:opacity-30"
        >
          <ChevronLeft className="w-8 h-8 -ml-1 stroke-[2.5]" />
          <span className="font-normal text-[17px] -ml-1">Folders</span>
        </button>
        
        <button className="w-8 h-8 rounded-full flex items-center justify-center mr-2 text-yellow-500">
            <span className="text-[24px] pb-3 leading-none font-bold">...</span>
        </button>
      </div>

      {/* Large Title Header */}
      <div className="px-4 pb-2">
        <h1 className="text-[34px] font-bold text-black tracking-tight leading-tight">{folder?.name || 'Notes'}</h1>
        
        <div className="mt-2 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-9 pr-3 py-[7px] border-none rounded-[10px] bg-[#E3E3E8] text-black placeholder-gray-500 focus:outline-none focus:bg-[#D1D1D6] transition-colors text-[17px]"
            placeholder="Search"
          />
        </div>
      </div>

      {/* Note List */}
      <div className="flex-1 overflow-y-auto mt-2 no-scrollbar">
         {notes.length === 0 && (
             <div className="text-center py-20 px-10">
                 <p className="text-[17px] text-[#8E8E93] font-normal">No notes</p>
             </div>
         )}
         
         <div className="pl-5"> {/* Left padding for separator inset */}
             {notes.map((note) => (
               <div 
                  key={note.id}
                  onClick={() => onSelectNote(note)}
                  className="py-3 pr-4 border-b border-[#C6C6C8] cursor-pointer active:bg-gray-100 transition-colors"
               >
                 <h3 className="font-bold text-black text-[17px] mb-0.5 leading-snug truncate">
                     {note.title || 'New Note'}
                 </h3>
                 <div className="flex items-start text-[15px] leading-snug">
                   <span className="text-[#8E8E93] whitespace-nowrap mr-2 font-normal">
                      {formatDate(note.updatedAt)}
                   </span>
                   <p className="text-[#8E8E93] truncate flex-1 font-normal opacity-90">
                      {note.content.replace(/\n/g, ' ') || 'No additional text'}
                   </p>
                 </div>
               </div>
             ))}
         </div>
      </div>

      {/* Toolbar */}
      <div className="px-4 py-3 border-t border-[#BDBDBF] bg-[#F9F9F9]/95 backdrop-blur flex justify-between items-center sticky bottom-0 pb-safe-bottom z-20">
         <div className="w-8"></div> {/* Spacer to center the text */}
         <span className="text-[11px] text-black font-normal">
            {notes.length} Notes
         </span>
         <button 
            onClick={() => {
                if(navigator.vibrate) navigator.vibrate(10);
                onCreateNote();
            }}
            className="text-yellow-500 hover:opacity-50 transition-opacity active:scale-95 transform"
         >
             <SquarePen className="w-[28px] h-[28px] stroke-[1.5]" />
         </button>
      </div>
    </div>
  );
};

export default NoteList;
