import React, { useState, useEffect } from 'react';
import { Note, AIAction } from '../types';
import { ChevronLeft, Share, Sparkles, Wand2, X, Check, Loader2, MoreHorizontal } from 'lucide-react';
import { generateAIResponse, hasApiKey } from '../services/gemini';
import { format } from 'date-fns';

interface EditorProps {
  note: Note;
  onBack: () => void;
  onSave: (note: Note) => void;
}

const Editor: React.FC<EditorProps> = ({ note, onBack, onSave }) => {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [isSaving, setIsSaving] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  
  // Debounce save
  useEffect(() => {
    const timer = setTimeout(() => {
      onSave({
        ...note,
        title,
        content,
        updatedAt: Date.now()
      });
      setIsSaving(false);
    }, 1000);
    
    setIsSaving(true);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content]);

  const triggerHaptic = () => {
      if (navigator.vibrate) navigator.vibrate(15);
  };

  const handleAIAction = async (action: AIAction) => {
    if (!content.trim()) return;
    
    triggerHaptic();
    setAiLoading(true);
    try {
        const textToProcess = content;
        const result = await generateAIResponse(textToProcess, action);
        
        if (result) {
            triggerHaptic(); 
            if (action === 'continue') {
                setContent(prev => prev + '\n\n' + result.trim());
            } else {
                setContent(result.trim());
            }
        }
    } catch (e) {
        console.error(e);
        if (navigator.vibrate) navigator.vibrate([50, 50, 50]);
        alert("Failed to generate AI response.");
    } finally {
        setAiLoading(false);
        setShowAI(false);
    }
  };

  const hasKey = hasApiKey();

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Navbar */}
      <div className="flex items-center justify-between px-2 pt-safe-top pb-2 bg-white z-10">
        <button 
            onClick={onBack}
            className="flex items-center text-yellow-500 px-1 py-2 hover:opacity-50 transition-opacity active:opacity-30"
        >
          <ChevronLeft className="w-8 h-8 -ml-1 stroke-[2.5]" />
          <span className="font-normal text-[17px] -ml-1">Notes</span>
        </button>
        
        <div className="flex items-center space-x-5 pr-3">
             {hasKey && (
                 <button 
                    onClick={() => {
                        triggerHaptic();
                        setShowAI(!showAI);
                    }}
                    className={`transition-colors p-1 rounded-full ${showAI ? 'bg-purple-100 text-purple-600' : 'text-black'}`}
                 >
                     <Sparkles className="w-[22px] h-[22px] stroke-[1.5]" />
                 </button>
             )}
             <button className="text-yellow-500">
                 <Share className="w-[22px] h-[22px] stroke-[1.5]" />
             </button>
             <button className="text-yellow-500">
                 <span className="font-normal text-[17px]">Done</span>
             </button>
        </div>
      </div>

      {/* Editor Surface */}
      <div className="flex-1 overflow-y-auto px-5 pt-0 pb-32 no-scrollbar">
          <div className="text-[#8E8E93] text-[12px] text-center mb-5 font-normal">
              {format(note.updatedAt, 'MMMM d, h:mm a')}
          </div>
          
          <input 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full text-[28px] font-bold text-black placeholder-[#D1D1D6] border-none focus:outline-none focus:ring-0 bg-transparent mb-1 p-0 font-sans tracking-tight"
          />
          
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type something..."
            spellCheck={false}
            className="w-full h-full text-[17px] leading-[1.4] text-black placeholder-[#D1D1D6] border-none focus:outline-none focus:ring-0 bg-transparent resize-none p-0 min-h-[50vh] font-sans"
          />
      </div>

      {/* AI / Keyboard Toolbar Placeholder */}
      {/* In a real app this would attach to keyboard, but here we dock to bottom */}
      {!showAI && (
        <div className="flex justify-between items-center px-4 py-3 bg-[#F9F9F9] border-t border-[#BDBDBF] sticky bottom-0 pb-safe-bottom">
           <span className="text-gray-400 text-xs">AI features available above</span>
           <button className="text-yellow-500">
               <SquarePenIcon className="w-6 h-6" />
           </button>
        </div>
      )}

      {/* AI Sheet */}
      {showAI && (
        <div className="absolute bottom-0 left-0 right-0 bg-white shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.2)] rounded-t-2xl z-20 pb-safe-bottom animate-slide-up border-t border-gray-100">
            <div className="flex justify-center pt-2 pb-4">
                <div className="w-10 h-1 bg-gray-300 rounded-full"></div>
            </div>
            
            <div className="px-4 pb-4">
                <div className="flex justify-between items-center mb-4">
                    <span className="font-semibold text-lg text-black">Gemini AI</span>
                    <button onClick={() => setShowAI(false)} className="bg-gray-100 p-1 rounded-full">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>
                
                {aiLoading ? (
                    <div className="flex flex-col justify-center items-center py-10">
                        <Loader2 className="w-10 h-10 text-purple-600 animate-spin mb-3" />
                        <span className="text-gray-500 font-medium">Writing...</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-2">
                        <AIButton 
                            icon={<Wand2 className="w-5 h-5" />} 
                            label="Fix Grammar & Spelling" 
                            onClick={() => handleAIAction('fix_grammar')} 
                        />
                        <AIButton 
                            icon={<Sparkles className="w-5 h-5" />} 
                            label="Summarize Selection" 
                            onClick={() => handleAIAction('summarize')} 
                        />
                        <AIButton 
                            icon={<ChevronLeft className="w-5 h-5 rotate-180" />} 
                            label="Continue Writing" 
                            onClick={() => handleAIAction('continue')} 
                        />
                         <AIButton 
                            icon={<Check className="w-5 h-5" />} 
                            label="Make Concise" 
                            onClick={() => handleAIAction('shorter')} 
                        />
                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
};

const AIButton: React.FC<{ icon: React.ReactNode, label: string, onClick: () => void }> = ({ icon, label, onClick }) => (
    <button 
        onClick={onClick}
        className="flex items-center w-full px-4 py-3.5 bg-gray-50 active:bg-gray-100 rounded-xl transition-colors text-left"
    >
        <div className="text-purple-600 mr-3">{icon}</div>
        <span className="text-[17px] font-medium text-gray-900">{label}</span>
    </button>
);

const SquarePenIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
);

export default Editor;
