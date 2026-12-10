import React, { useState, useEffect } from 'react';
import { SONG_STYLE_PRESETS, SongStylePreset, getRandomFive } from '../data/presetData';
import { X, Sparkles, Dices, Copy, Check, Music, Search, ArrowRight, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { copyToClipboard } from '../services/clipboardService';

interface SongStyleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyStyle: (preset: SongStylePreset) => void;
}

export const SongStyleModal: React.FC<SongStyleModalProps> = ({
  isOpen,
  onClose,
  onApplyStyle,
}) => {
  const [displayedStyles, setDisplayedStyles] = useState<SongStylePreset[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Initialize with 5 random presets when modal opens
  useEffect(() => {
    if (isOpen) {
      setDisplayedStyles(getRandomFive(SONG_STYLE_PRESETS));
      setSearchTerm('');
      setSelectedCategory('All');
    }
  }, [isOpen]);

  const handleReshuffle = () => {
    let source = SONG_STYLE_PRESETS;
    if (selectedCategory !== 'All') {
      source = SONG_STYLE_PRESETS.filter(s => s.genre.toLowerCase().includes(selectedCategory.toLowerCase()));
      if (source.length < 5) source = SONG_STYLE_PRESETS;
    }
    setDisplayedStyles(getRandomFive(source));
  };

  const handleCopyPrompt = async (id: string, promptText: string) => {
    await copyToClipboard(promptText);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const categories = ['All', 'Pop', 'Luk Thung', 'Molam', 'Isan Indie', 'R&B', 'Hip-hop', 'Rock', 'Electronic'];

  const filteredAll = SONG_STYLE_PRESETS.filter(s => {
    const matchesSearch = searchTerm === '' || 
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.genre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.stylePrompt.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || 
      s.genre.toLowerCase().includes(selectedCategory.toLowerCase());

    return matchesSearch && matchesCategory;
  });

  const listToShow = searchTerm ? filteredAll.slice(0, 5) : displayedStyles;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-[#0e231b] border border-[#235241] rounded-3xl w-full max-w-3xl p-4 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-[#1f4a3a] pb-3 flex-none">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#17382c] text-[#e5c382]">
              <Wand2 size={18} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <span>คลังตัวอย่างสไตล์ดนตรี (120 สไตล์)</span>
              </h3>
              <p className="text-[11px] text-[#80a897]">
                สุ่มแสดงทีละ 5 รายการ พร้อมคัดลอกนำไปใส่ใน Suno AI หรือ AI ดนตรีได้ทันที
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#80a897] hover:text-white hover:bg-[#1a3d30] rounded-xl transition cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Controls: Category Filter + Search + Reshuffle */}
        <div className="space-y-2.5 flex-none">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1 max-w-full">
              {categories.map(cat => (
                <button
                  key={`style-cat-${cat}`}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSearchTerm('');
                    let source = SONG_STYLE_PRESETS;
                    if (cat !== 'All') {
                      source = SONG_STYLE_PRESETS.filter(s => s.genre.toLowerCase().includes(cat.toLowerCase()));
                      if (source.length === 0) source = SONG_STYLE_PRESETS;
                    }
                    setDisplayedStyles(getRandomFive(source));
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-gradient-to-r from-[#eed49c] to-[#c2934b] text-[#0c1e17]'
                      : 'bg-[#132d23] text-[#80a897] hover:text-white hover:bg-[#1f4a3a] border border-[#204a3b]'
                  }`}
                >
                  {cat === 'All' ? 'ทั้งหมด (120)' : cat}
                </button>
              ))}
            </div>

            {/* Random 5 Button */}
            <button
              onClick={handleReshuffle}
              className="px-3 py-1.5 bg-[#17382c] hover:bg-[#1f4a3a] text-[#e5c382] border border-[#2d614e] rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm active:scale-95"
            >
              <Dices size={15} />
              <span>🎲 สุ่ม 5 รายการใหม่</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#80a897]" />
            <input
              type="text"
              placeholder="ค้นหาสไตล์ดนตรี เช่น Luk Thung, City Pop, R&B, ชิลๆ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#122920] border border-[#204a3b] rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-[#5a8070] focus:outline-none focus:border-[#e5c382] transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#80a897] hover:text-white text-xs"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Style Cards List (5 Items displayed) */}
        <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1 flex-1 min-h-0">
          {listToShow.length === 0 ? (
            <div className="text-center py-8 text-[#80a897] text-xs">
              ไม่พบสไตล์ดนตรีที่ตรงกับการค้นหา ลองค้นด้วยคำอื่น
            </div>
          ) : (
            listToShow.map((item) => (
              <div
                key={item.id}
                className="bg-[#122920] border border-[#204a3b] p-3.5 rounded-2xl space-y-2.5 hover:border-[#316d58] transition shadow-md"
              >
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Music size={13} className="text-[#e5c382]" />
                        {item.title}
                      </span>
                      <span className="text-[10px] bg-[#1a3d30] text-[#a3c9b9] px-2 py-0.5 rounded-md font-semibold border border-[#255443]">
                        {item.genre}
                      </span>
                      <span className="text-[10px] bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded-md font-medium border border-amber-500/20">
                        {item.artist}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#80a897] mt-1">
                      {item.description}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      onApplyStyle(item);
                      onClose();
                    }}
                    className="px-3 py-1.5 bg-gradient-to-r from-[#eed49c] to-[#c2934b] text-[#0c1e17] font-bold text-xs rounded-xl hover:brightness-110 transition flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <span>🍃 ใช้สไตล์นี้</span>
                    <ArrowRight size={13} />
                  </button>
                </div>

                {/* Suno Prompt Box */}
                <div className="bg-[#0a1c16] border border-[#1b4234] p-2.5 rounded-xl flex items-center justify-between gap-2">
                  <div className="text-[11px] text-emerald-300/90 font-mono overflow-x-auto custom-scrollbar py-0.5">
                    {item.stylePrompt}
                  </div>
                  <button
                    onClick={() => handleCopyPrompt(item.id, item.stylePrompt)}
                    className="px-2.5 py-1 bg-[#17382c] hover:bg-[#1f4a3a] text-[#a3c9b9] hover:text-white border border-[#255443] rounded-lg text-[10px] font-semibold flex items-center gap-1 cursor-pointer shrink-0 transition"
                    title="คัดลอก Suno Prompt"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check size={12} className="text-emerald-400" />
                        <span className="text-emerald-300">คัดลอกแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
                        <span>คัดลอก</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="flex justify-between items-center pt-2 border-t border-[#1f4a3a] text-[10px] text-[#80a897] flex-none">
          <span>แสดง 5 จากทั้งหมด {SONG_STYLE_PRESETS.length} รายการ</span>
          <button
            onClick={handleReshuffle}
            className="text-[#e5c382] hover:underline flex items-center gap-1 cursor-pointer font-semibold"
          >
            <Dices size={12} />
            <span>สุ่มอีก 5 สไตล์</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
