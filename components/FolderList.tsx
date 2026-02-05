import React from 'react';
import { Folder } from '../types';
import { Folder as FolderIcon, Trash2, Cloud, ChevronRight, Search, FileText } from 'lucide-react';

interface FolderListProps {
  folders: Folder[];
  onSelectFolder: (folderId: string) => void;
  noteCounts: Record<string, number>;
}

const FolderList: React.FC<FolderListProps> = ({ folders, onSelectFolder, noteCounts }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'trash': return <Trash2 className="w-5 h-5 text-white" />;
      case 'cloud': return <Cloud className="w-5 h-5 text-white" />;
      default: return <FolderIcon className="w-5 h-5 text-white" />;
    }
  };

  const getIconBackground = (iconName: string) => {
      switch (iconName) {
          case 'trash': return 'bg-blue-500';
          case 'cloud': return 'bg-yellow-500';
          default: return 'bg-yellow-500';
      }
  };

  const systemFolders = folders.filter(f => f.type === 'system');

  return (
    <div className="flex flex-col h-full bg-[#F2F2F7]">
      {/* Header */}
      <div className="px-4 pt-safe-offset pb-2">
        <div className="flex justify-end mb-2">
           <span className="text-yellow-500 text-[17px] font-normal cursor-pointer">Edit</span>
        </div>
        <h1 className="text-[34px] font-bold tracking-tight text-black mb-2">Folders</h1>
        
        <div className="relative group">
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

      <div className="flex-1 overflow-y-auto px-4 pb-20 no-scrollbar">
        {/* System Group */}
        <div className="bg-white rounded-[10px] overflow-hidden mb-8">
          {systemFolders.map((folder, idx) => (
            <div
              key={folder.id}
              onClick={() => onSelectFolder(folder.id)}
              className="flex items-center pl-4 active:bg-[#E5E5EA] transition-colors cursor-pointer"
            >
              {/* iOS Style Icon */}
              <div className={`${getIconBackground(folder.icon)} w-[30px] h-[30px] rounded-full flex items-center justify-center mr-3 shrink-0`}>
                  <div className="scale-75">
                    {getIcon(folder.icon)}
                  </div>
              </div>
              
              {/* Content with Separator */}
              <div className={`flex-1 flex items-center pr-4 py-3 ${idx !== systemFolders.length - 1 ? 'border-b border-[#C6C6C8]' : ''}`}>
                  <span className="flex-1 text-[17px] text-black tracking-tight">{folder.name}</span>
                  <span className="text-[#8E8E93] mr-2 text-[17px]">{noteCounts[folder.id] || 0}</span>
                  <ChevronRight className="w-4 h-4 text-[#C7C7CC] stroke-[3]" />
              </div>
            </div>
          ))}
        </div>

        <h3 className="px-4 text-[13px] font-normal text-[#6D6D72] uppercase mb-2">
          On My Xiaomi
        </h3>
        
        <div className="bg-white rounded-[10px] overflow-hidden">
           <div className="flex items-center pl-4 active:bg-[#E5E5EA] transition-colors cursor-pointer">
              <div className="bg-yellow-500 w-[30px] h-[30px] rounded-full flex items-center justify-center mr-3 shrink-0">
                  <FolderIcon className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 flex items-center pr-4 py-3 border-b border-[#C6C6C8]">
                 <span className="flex-1 text-[17px] text-black tracking-tight">Personal</span>
                 <span className="text-[#8E8E93] mr-2 text-[17px]">0</span>
                 <ChevronRight className="w-4 h-4 text-[#C7C7CC] stroke-[3]" />
              </div>
           </div>
           <div className="flex items-center pl-4 active:bg-[#E5E5EA] transition-colors cursor-pointer">
               <div className="bg-yellow-500 w-[30px] h-[30px] rounded-full flex items-center justify-center mr-3 shrink-0">
                  <FolderIcon className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 flex items-center pr-4 py-3">
                 <span className="flex-1 text-[17px] text-black tracking-tight">Work</span>
                 <span className="text-[#8E8E93] mr-2 text-[17px]">0</span>
                 <ChevronRight className="w-4 h-4 text-[#C7C7CC] stroke-[3]" />
              </div>
           </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="px-5 py-3 flex justify-between items-center bg-[#F2F2F7]/90 backdrop-blur-md border-t border-[#BDBDBF] sticky bottom-0 pb-safe-bottom">
        <FolderIcon className="w-6 h-6 text-yellow-500" />
        <button className="p-2">
             <SquarePenIcon className="w-6 h-6 text-yellow-500" />
        </button>
      </div>
    </div>
  );
};

// Custom icon for bottom right
const SquarePenIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
);

export default FolderList;
