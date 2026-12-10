import React, { useState, useEffect } from 'react';
import { INSPIRATION_PRESETS, InspirationPreset, getRandomFive } from '../data/presetData';
import { X, Sparkles, Dices, Copy, Check, Search, ArrowRight, Lightbulb, Heart, Music } from 'lucide-react';
import { motion } from 'motion/react';
import { copyToClipboard } from '../services/clipboardService';

interface InspirationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyInspiration: (preset: InspirationPreset) => void;
}

export const InspirationModal: React.FC<InspirationModalProps> = ({
  isOpen,
  onClose,
  onApplyInspiration,
}) => {
  const [displayedIdeas, setDisplayedIdeas] = useState<InspirationPreset[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMood, setSelectedMood] = useState<string>('All');

  useEffect(() => {
    if (isOpen) {
      setDisplayedIdeas(getRandomFive(INSPIRATION_PRESETS));
      setSearchTerm('');
      setSelectedMood('All');
    }
  }, [isOpen]);

  const handleReshuffle = () => {
    let source = INSPIRATION_PRESETS;
    if (selectedMood !== 'All') {
      source = INSPIRATION_PRESETS.filter(i => i.mood.toLowerCase().includes(selectedMood.toLowerCase()));
      if (source.length < 5) source = INSPIRATION_PRESETS;
    }
    setDisplayedIdeas(getRandomFive(source));
  };

  const handleCopySnippet = async (id: string, text: string) => {
    await copyToClipboard(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const moodsList = ['All', 'รัก', 'เหงา', 'คิดถึง', 'อกหัก', 'อีสาน', 'สนุกสนาน', 'อบอุ่น', 'กวนๆ'];

  const filteredAll = INSPIRATION_PRESETS.filter(i => {
    const matchesSearch = searchTerm === '' ||
      i.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.theme.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.story.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.sampleLyrics.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesMood = selectedMood === 'All' ||
      i.mood.toLowerCase().includes(selectedMood.toLowerCase()) ||
      i.theme.toLowerCase().includes(selectedMood.toLowerCase());

    return matchesSearch && matchesMood;
  });

  const listToShow = searchTerm ? filteredAll.slice(0, 5) : displayedIdeas;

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
              <Lightbulb size={18} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <span>คลังแรงบันดาลใจ & พรอมต์ไอเดีย (120 ไอเดีย)</span>
              </h3>
              <p className="text-[11px] text-[#80a897]">
                สุ่มแสดงทีละ 5 รายการ คลิกเพื่อนำหัวข้อและตัวอย่างเนื้อร้องไปแต่งต่อได้ทันที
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

        {/* Controls: Filter Moods + Search + Reshuffle */}
        <div className="space-y-2.5 flex-none">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Mood Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1 max-w-full">
              {moodsList.map(m => (
                <button
                  key={`insp-mood-${m}`}
                  onClick={() => {
                    setSelectedMood(m);
                    setSearchTerm('');
                    let source = INSPIRATION_PRESETS;
                    if (m !== 'All') {
                      source = INSPIRATION_PRESETS.filter(i => i.mood.toLowerCase().includes(m.toLowerCase()) || i.theme.toLowerCase().includes(m.toLowerCase()));
                      if (source.length === 0) source = INSPIRATION_PRESETS;
                    }
                    setDisplayedIdeas(getRandomFive(source));
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                    selectedMood === m
                      ? 'bg-gradient-to-r from-[#eed49c] to-[#c2934b] text-[#0c1e17]'
                      : 'bg-[#132d23] text-[#80a897] hover:text-white hover:bg-[#1f4a3a] border border-[#204a3b]'
                  }`}
                >
                  {m === 'All' ? 'ทั้งหมด (120)' : m}
                </button>
              ))}
            </div>

            {/* Random 5 Button */}
            <button
              onClick={handleReshuffle}
              className="px-3 py-1.5 bg-[#17382c] hover:bg-[#1f4a3a] text-[#e5c382] border border-[#2d614e] rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm active:scale-95"
            >
              <Dices size={15} />
              <span>🎲 สุ่ม 5 ไอเดียใหม่</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#80a897]" />
            <input
              type="text"
              placeholder="ค้นหาไอเดีย เช่น รถไฟฟ้า, คิดฮอดบ้าน, อกหัก, คาเฟ่, เพื่อน..."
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

        {/* Ideas List (5 items) */}
        <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1 flex-1 min-h-0">
          {listToShow.length === 0 ? (
            <div className="text-center py-8 text-[#80a897] text-xs">
              ไม่พบไอเดียที่ตรงกับการค้นหา ลองค้นหาด้วยคำอื่น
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
                        <Sparkles size={13} className="text-[#e5c382]" />
                        {item.title}
                      </span>
                      <span className="text-[10px] bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded-md font-medium border border-amber-500/20">
                        {item.mood}
                      </span>
                      <span className="text-[10px] bg-[#1a3d30] text-[#a3c9b9] px-2 py-0.5 rounded-md font-semibold border border-[#255443]">
                        {item.recommendedGenre}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#9ec4b5] mt-1">
                      <strong className="text-white">เรื่องราว: </strong>{item.story}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      onApplyInspiration(item);
                      onClose();
                    }}
                    className="px-3 py-1.5 bg-gradient-to-r from-[#eed49c] to-[#c2934b] text-[#0c1e17] font-bold text-xs rounded-xl hover:brightness-110 transition flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <span>🍃 ใช้ไอเดียนี้</span>
                    <ArrowRight size={13} />
                  </button>
                </div>

                {/* Sample Lyric Box */}
                <div className="bg-[#0a1c16] border border-[#1b4234] p-2.5 rounded-xl flex items-start justify-between gap-2">
                  <p className="text-[11px] text-[#c0e0d2] italic leading-relaxed">
                    "{item.sampleLyrics}"
                  </p>
                  <button
                    onClick={() => handleCopySnippet(item.id, item.sampleLyrics)}
                    className="px-2.5 py-1 bg-[#17382c] hover:bg-[#1f4a3a] text-[#a3c9b9] hover:text-white border border-[#255443] rounded-lg text-[10px] font-semibold flex items-center gap-1 cursor-pointer shrink-0 transition"
                    title="คัดลอกตัวอย่างท่อนร้อง"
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
          <span>แสดง 5 จากทั้งหมด {INSPIRATION_PRESETS.length} รายการ</span>
          <button
            onClick={handleReshuffle}
            className="text-[#e5c382] hover:underline flex items-center gap-1 cursor-pointer font-semibold"
          >
            <Dices size={12} />
            <span>สุ่มอีก 5 ไอเดีย</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
