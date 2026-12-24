
import React, { useState, useEffect } from 'react';
import { GeneratedLyric, normalizeSunoModel } from '../types';
import { 
  Copy, RefreshCw, Music, Info, CheckCircle2, Save, Download, Edit3, X, 
  Sparkles, Wand2, BookOpen, Layers, Lightbulb, Sliders, Check, ChevronRight,
  FileText, ExternalLink, ShieldCheck, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from 'firebase/auth';
import { buildDefaultSongAnalysis } from '../services/deepseekService';
import { copyToClipboard } from '../services/clipboardService';

interface LyricDisplayProps {
  lyric: GeneratedLyric;
  onRegenerate: () => void;
  onReTune?: (lyric: GeneratedLyric) => void;
  isGenerating: boolean;
  onUpdate: (updated: GeneratedLyric) => void;
  onDownload: () => void;
  user: User | null;
  token: string | null;
  onLogin: () => void;
}

const LyricDisplay: React.FC<LyricDisplayProps> = ({ 
  lyric, 
  onRegenerate, 
  onReTune,
  isGenerating, 
  onUpdate, 
  onDownload,
  user,
  token,
  onLogin
}) => {
  const [copiedLyrics, setCopiedLyrics] = useState(false);
  const [copiedTitle, setCopiedTitle] = useState(false);
  const [copiedStyle, setCopiedStyle] = useState(false);
  const [copiedNegative, setCopiedNegative] = useState(false);
  const [copiedAnalysis, setCopiedAnalysis] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeLyricTab, setActiveLyricTab] = useState<'system' | 'publish'>('system');
  const [editableSystemContent, setEditableSystemContent] = useState(lyric.systemContent || lyric.content);
  const [editablePublishContent, setEditablePublishContent] = useState(lyric.publishContent || lyric.content);

  useEffect(() => {
    setEditableSystemContent(lyric.systemContent || lyric.content);
    setEditablePublishContent(lyric.publishContent || lyric.content);
    setActiveLyricTab('system');
    setIsEditing(false);
  }, [lyric.id, lyric.content, lyric.systemContent, lyric.publishContent]);

  const activeContent = activeLyricTab === 'system' ? editableSystemContent : editablePublishContent;

  const copyTitle = async () => {
    await copyToClipboard(lyric.title || 'เพลงใหม่ของคุณ');
    setCopiedTitle(true);
    setTimeout(() => setCopiedTitle(false), 2000);
  };

  const copyLyrics = async () => {
    await copyToClipboard(activeContent);
    setCopiedLyrics(true);
    setTimeout(() => setCopiedLyrics(false), 2000);
  };

  const stylePart = lyric.stylePrompt || '';
  const negativePart = lyric.excludeStyles || '';
  const vocalGender = lyric.vocalGender || 'Not specified';
  const weirdness = lyric.weirdness !== undefined ? lyric.weirdness : 30;
  const styleInfluence = lyric.styleInfluence !== undefined ? lyric.styleInfluence : 70;
  const recommendedBpm = lyric.recommendedBpm;
  const recommendedModel = normalizeSunoModel(lyric.recommendedModel || lyric.input?.sunoSettings?.model, 'v6.1');
  const recommendedVariety = lyric.recommendedVariety ?? 0;
  const recommendedMaxMode = lyric.recommendedMaxMode ?? true;
  const recommendedDuration = typeof lyric.recommendedDuration === 'string' && lyric.recommendedDuration.trim() ? lyric.recommendedDuration : 'Auto';
  const validationReport = lyric.validationReport;
  const soulGate = lyric.soulGate;
  const intentCard = lyric.intentCard;
  const energyPlan = lyric.energyPlan;
  const identityAnchorSuggestion = lyric.identityAnchorSuggestion;
  const iterationTip = lyric.iterationTip;

  const songAnalysisText = lyric.songAnalysis || buildDefaultSongAnalysis(lyric);

  const copyAnalysis = async () => {
    await copyToClipboard(songAnalysisText);
    setCopiedAnalysis(true);
    setTimeout(() => setCopiedAnalysis(false), 2000);
  };

  const handleDownloadSongwritingPdf = () => {
    const link = document.createElement('a');
    link.href = `${import.meta.env.BASE_URL}ZERODAY_SONGWRITING_LOGIC_AND_GENRE_GUIDE.pdf`;
    link.download = 'ZERODAY_SONGWRITING_LOGIC_AND_GENRE_GUIDE.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyStyle = async () => {
    await copyToClipboard(stylePart.trim());
    setCopiedStyle(true);
    setTimeout(() => setCopiedStyle(false), 2000);
  };

  const copyNegative = async () => {
    await copyToClipboard(negativePart.trim());
    setCopiedNegative(true);
    setTimeout(() => setCopiedNegative(false), 2000);
  };

  const handleSave = () => {
    onUpdate({
      ...lyric,
      content: editableSystemContent,
      systemContent: editableSystemContent,
      publishContent: editablePublishContent,
    });
    setIsEditing(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      {/* Style and Negative Prompt Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Style Prompt */}
        <div className="skeuo-card p-4 rounded-2xl shadow-xl group border border-[#275947]">
          <div className="flex justify-between items-center mb-2.5">
            <label className="text-[#e5c382] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Music size={13} className="text-[#e5c382]" />
              <span>Style Prompt (สไตล์ดนตรีสำหรับ Suno)</span>
            </label>
            <button 
              onClick={copyStyle}
              className="text-xs skeuo-btn-gold px-3 py-1 rounded-lg transition font-bold flex items-center gap-1.5 cursor-pointer"
              title="คัดลอก Style Prompt"
            >
              {copiedStyle ? <CheckCircle2 size={13} /> : <Copy size={13} />}
              <span>{copiedStyle ? 'คัดลอกแล้ว!' : 'คัดลอก'}</span>
            </button>
          </div>
          <div className="skeuo-inset p-3 rounded-xl text-[#f0f7f4] font-mono text-xs leading-relaxed max-h-32 overflow-y-auto custom-scrollbar select-all">
            {stylePart.trim()}
          </div>
        </div>

        {/* Negative Prompt */}
        <div className="skeuo-card p-4 rounded-2xl shadow-xl group border border-[#275947]">
          <div className="flex justify-between items-center mb-2.5">
            <label className="text-[#f87171] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Info size={13} className="text-[#f87171]" />
              <span>Exclude Styles (สิ่งที่ไม่ต้องการ)</span>
            </label>
            <button 
              onClick={copyNegative}
              className="text-xs skeuo-btn-dark hover:border-red-400 text-red-300 px-3 py-1 rounded-lg transition font-bold flex items-center gap-1.5 cursor-pointer"
              title="คัดลอก Exclude Styles"
            >
              {copiedNegative ? <CheckCircle2 size={13} /> : <Copy size={13} />}
              <span>{copiedNegative ? 'คัดลอกแล้ว!' : 'คัดลอก'}</span>
            </button>
          </div>
          <div className="skeuo-inset p-3 rounded-xl text-[#f0f7f4] font-mono text-xs leading-relaxed max-h-32 overflow-y-auto custom-scrollbar select-all">
            {negativePart ? negativePart.trim() : 'No exclude styles provided.'}
          </div>
        </div>
      </div>

      {/* Suno v6.1 Control Console */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 skeuo-metal-plate rounded-2xl p-3.5 shadow-md text-center border border-[#1f4939]">
        <div>
          <p className="text-[10px] text-[#8cb8a6] uppercase font-bold tracking-wider mb-1">Model &amp; Vocal</p>
          <span className="text-xs font-semibold text-white px-2 py-1 bg-[#091510] rounded-lg border border-[#1e4838] inline-block shadow-inner">
            🎛️ {recommendedModel} · {vocalGender}
          </span>
        </div>
        <div>
          <p className="text-[10px] text-[#8cb8a6] uppercase font-bold tracking-wider mb-1">Weirdness</p>
          <div className="flex flex-col items-center">
            <span className="text-xs font-bold text-[#e5c382] font-mono">{weirdness}%</span>
            <div className="w-20 bg-[#081510] h-1.5 rounded-full overflow-hidden mt-1 border border-[#1e4838]">
              <div className="bg-gradient-to-r from-[#d8ad63] to-[#edd298] h-full" style={{ width: `${weirdness}%` }} />
            </div>
          </div>
        </div>
        <div>
          <p className="text-[10px] text-[#8cb8a6] uppercase font-bold tracking-wider mb-1">Style Influence</p>
          <div className="flex flex-col items-center">
            <span className="text-xs font-bold text-[#52b788] font-mono">{styleInfluence}%</span>
            <div className="w-20 bg-[#081510] h-1.5 rounded-full overflow-hidden mt-1 border border-[#1e4838]">
              <div className="bg-gradient-to-r from-[#52b788] to-[#74c69d] h-full" style={{ width: `${styleInfluence}%` }} />
            </div>
          </div>
        </div>
        <div>
          <p className="text-[10px] text-[#8cb8a6] uppercase font-bold tracking-wider mb-1">Variety / Max</p>
          <span className="text-xs font-semibold text-[#74c69d] px-2 py-1 bg-[#091510] rounded-lg border border-[#1e4838] inline-block font-mono">
            {recommendedVariety === 0 ? 'Off (0%)' : `${recommendedVariety}%`} · {recommendedMaxMode ? 'Max ON' : 'Max OFF'}
          </span>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <p className="text-[10px] text-[#8cb8a6] uppercase font-bold tracking-wider mb-1">BPM / Duration</p>
          <span className="text-[11px] font-semibold text-[#faebd0] px-2 py-1 bg-[#091510] rounded-lg border border-[#1e4838] inline-block font-mono">
            {recommendedBpm ? `${recommendedBpm} BPM` : 'Auto'} · {recommendedDuration.split(' ')[0]}
          </span>
        </div>
      </div>

      {/* 6 Pre-Generation Validation Gates Report */}
      {validationReport && (
        <div className="skeuo-card border border-[#275947] rounded-2xl p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              {validationReport.warningCount === 0 ? (
                <ShieldCheck size={16} className="text-emerald-400" />
              ) : (
                <AlertTriangle size={16} className="text-amber-400" />
              )}
              <span>Suno v6.1 Pre-Generation Validation Gates (6 ด่านตรวจอัตโนมัติ)</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
              <span className="px-2 py-0.5 rounded bg-[#0c2219] text-[#a7d3c0] border border-[#1f4e3c]">
                Style: {validationReport.styleLength} chars
              </span>
              {validationReport.autoFixedCount > 0 && (
                <span className="px-2 py-0.5 rounded bg-[#112921] text-emerald-300 border border-emerald-700/50">
                  Auto-Fix: {validationReport.autoFixedCount}
                </span>
              )}
              <span className={`px-2 py-0.5 rounded border ${validationReport.warningCount === 0 ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/50' : 'bg-amber-950/60 text-amber-300 border-amber-700/50'}`}>
                {validationReport.warningCount === 0 ? '✓ ผ่านครบ 6 ด่าน' : `คำเตือน ${validationReport.warningCount} จุด`}
              </span>
            </div>
          </div>
          {validationReport.issues.length > 0 && (
            <div className="space-y-1 text-[11px] pt-1 border-t border-[#1c4032]">
              {validationReport.issues.map((issue, idx) => (
                <div
                  key={`gate-${issue.gate}-${idx}`}
                  className={`px-2.5 py-1.5 rounded-lg border ${
                    issue.severity === 'warning'
                      ? 'bg-amber-950/30 border-amber-700/40 text-amber-200'
                      : issue.severity === 'fixed'
                      ? 'bg-emerald-950/30 border-emerald-700/40 text-emerald-200'
                      : 'bg-[#0b1c15] border-[#1f4939] text-[#cde0d7]'
                  }`}
                >
                  {issue.message}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* COMPREHENSIVE SONG ANALYSIS & STRUCTURE CARD (อธิบายโครงสร้างเพลงทั้งหมด เทคนิค สิ่งที่เพลงต้องการสื่อ) */}
      <div className="skeuo-card border border-[#275947] rounded-2xl p-5 shadow-2xl space-y-4 relative overflow-hidden">
        {/* Subtle Gold Header Highlight */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#d8ad63] to-transparent opacity-80" />

        {/* Card Header & Copy Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1f4939] pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#241d10] text-[#e5c382] border border-[#d8ad63]/30">
                <BookOpen size={16} />
              </span>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>อธิบายโครงสร้างเพลงทั้งหมด เทคนิค & สิ่งที่เพลงต้องการสื่อ</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#102920] text-[#a7d3c0] border border-[#1f4e3c]">
                  ฉบับสมบูรณ์
                </span>
              </h3>
            </div>
            <p className="text-[11px] text-[#8cb8a6] mt-1 pl-8">
              วิเคราะห์เจตนา (Intent Card), เส้นทางอารมณ์, ผลตรวจ SOUL GATE (A–F) และค่าปรับจูน Suno v6.1 สำหรับเพลงนี้โดยเฉพาะ
            </p>
          </div>

          {/* Action Buttons: Download PDF Guide & Copy Analysis */}
          <div className="flex items-center gap-2 flex-wrap self-start sm:self-center">
            <button
              onClick={handleDownloadSongwritingPdf}
              className="px-3 py-2 skeuo-btn-dark rounded-xl text-xs font-semibold text-[#c7ded4] hover:text-white transition flex items-center gap-1.5 cursor-pointer border border-[#d8ad63]/40 hover:border-[#d8ad63] shadow-md"
              title="ดาวน์โหลดคู่มือลอจิกการแต่งเพลง & ทุกแนวเพลง (PDF)"
            >
              <Download size={13} className="text-[#e5c382]" />
              <span>คู่มือแต่งเพลงทุกแนว (PDF)</span>
            </button>

            {/* Prominent Copy Button */}
            <button
              onClick={copyAnalysis}
              className="px-3.5 py-2 skeuo-btn-gold rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-lg hover:scale-[1.02] active:scale-95"
              title="คัดลอกบทวิเคราะห์และโครงสร้างเพลงทั้งหมดลงคลิปบอร์ด"
            >
              {copiedAnalysis ? (
                <>
                  <CheckCircle2 size={14} className="text-[#1a1205]" />
                  <span>คัดลอกบทวิเคราะห์แล้ว!</span>
                </>
              ) : (
                <>
                  <Copy size={14} className="text-[#1a1205]" />
                  <span>คัดลอกบทวิเคราะห์ทั้งหมด</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4 Multi-Dimensional Analytical Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          
          {/* Module 1: โครงสร้างเพลงทั้งหมด (Full Song Structure) */}
          <div className="skeuo-inset rounded-xl p-4 flex flex-col justify-between border border-[#1a382c]">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#e5c382] flex items-center gap-1.5">
                  <Layers size={14} />
                  <span>1. โครงสร้างเพลงทั้งหมด (Song Structure)</span>
                </span>
                <span className="text-[9px] text-[#80a897] font-mono">8 ท่อนสมบูรณ์</span>
              </div>

              {/* Visual Flow Badges */}
              <div className="flex flex-wrap items-center gap-1 py-1 text-[9px] font-mono">
                {['Intro', 'Verse 1', 'Pre-Chorus', 'Chorus', 'Verse 2', 'Bridge', 'Chorus', 'Outro'].map((tag, i, arr) => (
                  <React.Fragment key={`tag-${i}`}>
                    <span className="px-1.5 py-0.5 rounded bg-[#0b1c15] text-[#faebd0] border border-[#1f4939]">
                      [{tag}]
                    </span>
                    {i < arr.length - 1 && <span className="text-[#8cb8a6]">➔</span>}
                  </React.Fragment>
                ))}
              </div>

              <div className="space-y-1.5 text-[11px] text-[#cde0d7] leading-relaxed">
                <p>• <strong className="text-white">Intro:</strong> สร้างบรรยากาศแรกพบ กำหนดมู้ดและคีย์หลักเพื่อดึงดูดผู้ฟังทันที</p>
                <p>• <strong className="text-white">Verse 1 & 2:</strong> ปูพื้นเรื่องราวและความรู้สึก คุมพยางค์ 5-8 คำ/ห้อง เพื่อความลงตัวกับบีท</p>
                <p>• <strong className="text-white">Pre-Chorus:</strong> ไต่ระดับความตึงเครียด (Tension Build-up) สลับคอร์ดเร่งพลังส่งเข้าท่อนฮุค</p>
                <p>• <strong className="text-white">Chorus (Hook):</strong> หัวใจของเพลง เมโลดี้ติดหู ร้องตามง่าย สรุปแก่นสารของเรื่องราว</p>
                <p>• <strong className="text-white">Bridge:</strong> จุดเปลี่ยนอารมณ์ (Modulation) โชว์เรนจ์เสียงร้องก่อนระเบิดในฮุคสุดท้าย</p>
                <p>• <strong className="text-white">Outro:</strong> ผ่อนคลายอารมณ์ ปิดฉากบทเพลงด้วยเมโลดี้ที่ตรึงใจให้หวนกลับมาฟังซ้ำ</p>
              </div>
            </div>
          </div>

          {/* Module 2: เทคนิคการแต่ง & ทางดนตรี (Musical & Production Techniques) */}
          <div className="skeuo-inset rounded-xl p-4 flex flex-col justify-between border border-[#1a382c]">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#e5c382] flex items-center gap-1.5">
                  <Music size={14} />
                  <span>2. เทคนิคทางดนตรี & การประพันธ์</span>
                </span>
                <span className="text-[9px] text-[#80a897] font-mono">Hit Production</span>
              </div>

              <div className="space-y-2 text-[11px] text-[#cde0d7] leading-relaxed">
                <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                  <strong className="text-[#faebd0] block mb-0.5">🎵 สัมผัสคำ & วรรณยุกต์ (Rhyme & Flow):</strong>
                  <span>ใช้สัมผัสสระและสัมผัสอักษรทั้งสัมผัสในและสัมผัสนอกอย่างประณีต คำร้องลงห้องดนตรีพอดี ไม่ทำให้เสียงวรรณยุกต์เพี้ยนไปจากเมโลดี้</span>
                </div>
                <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                  <strong className="text-[#faebd0] block mb-0.5">🎙️ ไดนามิกเสียงร้อง (Vocal Performance):</strong>
                  <span>วางเลเยอร์เรนจ์เสียงตั้งแต่เสียงนุ่มลึกใน Verse สู่พลังเสียง Chest Voice และ Mixed Voice ใน Chorus เสริมด้วย Falsetto และ Ad-libs ใน Bridge</span>
                </div>
                <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                  <strong className="text-[#faebd0] block mb-0.5">🎛️ ซาวด์ดีไซน์ & การจัดวางเครื่องดนตรี:</strong>
                  <span>แยกย่านความถี่เบส 808 กีตาร์โปร่ง และซินธ์ ไม่ให้ทับไลน์เสียงร้อง ช่วยให้มิกซ์มีความกว้าง โปร่ง และคมชัดระดับสตูดิโอ</span>
                </div>
              </div>
            </div>
          </div>

          {/* Module 3: Intent Card & สิ่งที่เพลงต้องการสื่อ */}
          <div className="skeuo-inset rounded-xl p-4 flex flex-col justify-between border border-[#1a382c]">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#e5c382] flex items-center gap-1.5">
                  <Lightbulb size={14} />
                  <span>3. Intent Card &amp; แก่นวิญญาณเพลง</span>
                </span>
                <span className="text-[9px] text-[#80a897] font-mono">Human Intention</span>
              </div>

              <div className="space-y-1.5 text-[11px] text-[#cde0d7] leading-relaxed">
                {intentCard ? (
                  <>
                    {intentCard.speaker && <p>• <strong className="text-white">ผู้พูด / ผู้ฟัง:</strong> {intentCard.speaker}{intentCard.addressee ? ` → ${intentCard.addressee}` : ''}</p>}
                    {intentCard.scene && <p>• <strong className="text-white">ฉากจริง:</strong> {intentCard.scene}</p>}
                    {intentCard.concreteDetails && <p>• <strong className="text-white">รายละเอียดจับต้องได้:</strong> {intentCard.concreteDetails}</p>}
                    {intentCard.emotionalArc && <p>• <strong className="text-white">จุดเปลี่ยนอารมณ์:</strong> {intentCard.emotionalArc}</p>}
                    {intentCard.coreLine && <p>• <strong className="text-[#faebd0]">Core Line:</strong> “{intentCard.coreLine}”</p>}
                    {intentCard.mustNotBecome && <p>• <strong className="text-amber-300">กรอบห้ามหลุด:</strong> {intentCard.mustNotBecome}</p>}
                  </>
                ) : (
                  <>
                    <p>• <strong className="text-white">สารหลัก (Core Takeaway):</strong> สื่อสารถึง <em>&ldquo;{lyric.input?.theme || lyric.title}&rdquo;</em></p>
                    <p>• <strong className="text-white">มิติทางอารมณ์:</strong> วาง Energy Arc ระดับ 1–5 แบบ &ldquo;ลบก่อนเพิ่ม&rdquo; ให้ท่อนฮุกมีแรงส่งจริง</p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Module 4: ค่าตั้งค่า Suno v6.1 ที่คำนวณตามแนวเพลงจริง */}
          <div className="skeuo-inset rounded-xl p-4 flex flex-col justify-between border border-[#1a382c]">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#e5c382] flex items-center gap-1.5">
                  <Sliders size={14} />
                  <span>4. การตั้งค่า Suno v6.1 สำหรับเพลงนี้</span>
                </span>
                <span className="text-[9px] text-[#e5c382] font-mono font-bold">{recommendedModel} · Variety Off</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="p-2.5 rounded-lg bg-[#091510] border border-[#1a3b2f] space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[#8cb8a6] font-bold">Weirdness</span>
                    <span className="font-mono font-bold text-[#e5c382]">{weirdness}%</span>
                  </div>
                  <div className="w-full bg-[#132a21] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#e5c382] h-full" style={{ width: `${weirdness}%` }} />
                  </div>
                  <p className="text-[9px] text-[#8cb8a6] leading-tight pt-1">
                    คุมความแปลกใหม่ให้เหมาะกับแนว {lyric.input?.genre || 'เพลงนี้'} โดยไม่ทำให้ทำนองเพี้ยน
                  </p>
                </div>

                <div className="p-2.5 rounded-lg bg-[#091510] border border-[#1a3b2f] space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[#8cb8a6] font-bold">Style Influence</span>
                    <span className="font-mono font-bold text-[#52b788]">{styleInfluence}%</span>
                  </div>
                  <div className="w-full bg-[#132a21] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#52b788] h-full" style={{ width: `${styleInfluence}%` }} />
                  </div>
                  <p className="text-[9px] text-[#8cb8a6] leading-tight pt-1">
                    ล็อคทิศทาง Style Prompt 7 ชั้นและเครื่องดนตรีหลักตามที่ออกแบบไว้
                  </p>
                </div>
              </div>

              <p className="text-[10px] text-[#80a897]">
                • <strong>Variety:</strong> {recommendedVariety === 0 ? '0% (Off — ป้องกัน Suno เขียนทับ Style Prompt)' : `${recommendedVariety}%`} | <strong>Max Mode:</strong> {recommendedMaxMode ? 'ON' : 'OFF'} | <strong>Duration:</strong> {recommendedDuration}
              </p>
            </div>
          </div>

        </div>

        {/* Energy Plan (1-5) + Identity Anchor & Iteration Tip */}
        {energyPlan && energyPlan.length > 0 && (
          <div className="skeuo-inset rounded-xl p-4 space-y-2.5 border border-[#1f4939]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#e5c382] flex items-center gap-1.5">
                <Layers size={14} />
                <span>แผนพลังงานรายท่อน (Energy Arc 1–5 · กฎลบก่อนเพิ่ม)</span>
              </span>
              <span className="text-[10px] font-mono text-[#8cb8a6]">R-07 / Ch. 6.3</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              {energyPlan.map((step, idx) => (
                <div key={`ep-${idx}`} className="p-2.5 rounded-lg bg-[#081510] border border-[#173529] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-[#faebd0]">{step.section}</strong>
                    <span className="text-[10px] font-mono text-[#e5c382]">Lv.{step.level}/5</span>
                  </div>
                  <div className="w-full bg-[#132a21] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-[#52b788] to-[#e5c382] h-full" style={{ width: `${(step.level / 5) * 100}%` }} />
                  </div>
                  <p className="text-[10px] text-[#cde0d7]"><strong>ดนตรี:</strong> {step.instruments}</p>
                  <p className="text-[10px] text-[#8cb8a6]"><strong>เสียงร้อง:</strong> {step.vocal}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {(identityAnchorSuggestion || iterationTip) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
            {identityAnchorSuggestion && (
              <div className="skeuo-inset rounded-xl p-3.5 border border-[#1f4939] space-y-1">
                <strong className="text-[#e5c382] block text-xs">Human Identity Anchor (R-12)</strong>
                <p className="text-[#cde0d7] leading-relaxed">{identityAnchorSuggestion}</p>
              </div>
            )}
            {iterationTip && (
              <div className="skeuo-inset rounded-xl p-3.5 border border-[#1f4939] space-y-1">
                <strong className="text-[#52b788] block text-xs">แผนทดสอบ &amp; ปรับแก้เฉพาะจุด (R-09 / R-10)</strong>
                <p className="text-[#cde0d7] leading-relaxed">{iterationTip}</p>
              </div>
            )}
          </div>
        )}

        {/* SOUL GATE (A-F) Quality Audit */}
        {soulGate && (
          <div className="skeuo-inset rounded-xl p-4 space-y-2.5 border border-[#1f4939]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#e5c382] flex items-center gap-1.5">
                <Sparkles size={14} />
                <span>SOUL GATE (A–F) — ผลตรวจคุณภาพและวิญญาณเพลง</span>
              </span>
              {lyric.modelUsed && (
                <span className="text-[10px] font-mono text-[#8cb8a6] bg-[#0a1c15] px-2 py-0.5 rounded border border-[#1f4939]">
                  {lyric.modelUsed}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
              {[
                { key: 'A. Intent (เจตนา)', value: soulGate.intent },
                { key: 'B. Story (เรื่องราว & ตัวตน)', value: soulGate.story },
                { key: 'C. Emotional Arc (เส้นอารมณ์)', value: soulGate.emotionalArc },
                { key: 'D. Performance (การร้อง/จังหวะ)', value: soulGate.performance },
                { key: 'E. Human Trace (ร่องรอยมนุษย์)', value: soulGate.humanTrace },
                { key: 'F. Technical (Suno v6.1 Ready)', value: soulGate.technical },
              ].map((item) => (
                <div key={item.key} className="p-2.5 rounded-lg bg-[#081510] border border-[#173529]">
                  <strong className="text-[#faebd0] block text-[10px] mb-0.5">{item.key}</strong>
                  <span className="text-[#cde0d7] leading-snug">{item.value}</span>
                </div>
              ))}
            </div>
            {soulGate.overallNote && (
              <p className="text-[11px] text-[#a7d3c0] pt-1 border-t border-[#173529]">
                <strong>สรุปภาพรวม:</strong> {soulGate.overallNote}
              </p>
            )}
          </div>
        )}

        {/* Full Text Analysis View with Individual Copy Action */}
        <div className="skeuo-inset rounded-xl p-3.5 space-y-2 border border-[#193a2c]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#8cb8a6] uppercase tracking-wider flex items-center gap-1">
              <FileText size={11} className="text-[#e5c382]" />
              <span>ข้อความบทวิเคราะห์ฉบับเต็ม (Full Analysis Text)</span>
            </span>
            <button
              onClick={copyAnalysis}
              className="text-[10px] text-[#e5c382] hover:text-white font-bold flex items-center gap-1 transition cursor-pointer"
            >
              {copiedAnalysis ? <Check size={11} /> : <Copy size={11} />}
              <span>{copiedAnalysis ? 'คัดลอกแล้ว' : 'คัดลอกข้อความ'}</span>
            </button>
          </div>
          <div className="p-3 rounded-lg bg-[#081510] text-[#d4e6de] font-mono text-[10px] leading-relaxed max-h-48 overflow-y-auto custom-scrollbar whitespace-pre-line select-all border border-[#132d22]">
            {songAnalysisText}
          </div>
        </div>

      </div>

      {/* Main Lyric Box */}
      <div className="skeuo-card rounded-2xl border border-[#275947] overflow-hidden shadow-2xl">
        <div className="bg-[#0b1c15] px-6 py-4 flex flex-wrap justify-between items-center border-b border-[#1f4939] gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                🎵 {lyric.title || 'เพลงใหม่ของคุณ'}
              </h2>
              <button
                onClick={copyTitle}
                className="px-2.5 py-1 skeuo-btn-dark text-[#e5c382] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                title="คัดลอกชื่อเพลง"
              >
                {copiedTitle ? <CheckCircle2 size={13} className="text-emerald-400" /> : <Copy size={13} />}
                <span>{copiedTitle ? 'คัดลอกแล้ว!' : 'คัดลอกชื่อเพลง'}</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              {lyric.input?.mode === 'tune' ? (
                <span className="text-[10px] bg-[#221e0d] text-[#e5c382] px-2 py-0.5 rounded font-bold border border-[#d8ad63]/50 flex items-center gap-1">
                  <Wand2 size={10} />
                  <span>จูนเฉพาะส่วนที่สั่งแก้ (ท่อนอื่นคงเดิม 100%)</span>
                </span>
              ) : lyric.input?.mode === 'complete' ? (
                <span className="text-[10px] bg-[#102920] text-[#74c69d] px-2 py-0.5 rounded font-bold border border-[#1f4e3c] flex items-center gap-1">
                  <Music size={10} />
                  <span>แต่งต่อเติมท่อน</span>
                </span>
              ) : (
                <span className="text-[10px] bg-[#102920] text-[#a7d3c0] px-2 py-0.5 rounded font-bold border border-[#1f4e3c] flex items-center gap-1">
                  <Sparkles size={10} />
                  <span>แต่งใหม่ทั้งหมด 100%</span>
                </span>
              )}
              <span className="text-[10px] bg-[#102920] text-[#a7d3c0] px-2 py-0.5 rounded uppercase font-bold tracking-tight border border-[#1f4e3c]">
                {lyric.input?.genre || 'Pop'}
              </span>
              <span className="text-[10px] bg-[#0c1e17] text-[#e5c382] px-2 py-0.5 rounded uppercase font-bold tracking-tight border border-[#275947]">
                {lyric.input?.artist || 'Not specified'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onReTune && (
              <button 
                onClick={() => onReTune(lyric)}
                className="px-3 py-1.5 skeuo-btn-gold rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow"
                title="ส่งเนื้อเพลงนี้ไปยังสตูดิโอเพื่อปรับจูนใหม่ด้วย AI"
              >
                <Wand2 size={14} className="fill-[#1a1205]" />
                <span>จูนเพลงนี้ใหม่</span>
              </button>
            )}
            <button 
              onClick={onDownload}
              className="p-2 skeuo-btn-dark rounded-xl text-[#a7d3c0] hover:text-white transition cursor-pointer"
              title="ดาวน์โหลดไฟล์ .txt"
            >
              <Download size={18} />
            </button>
            <button 
              onClick={onRegenerate}
              disabled={isGenerating}
              className="p-2 skeuo-btn-dark rounded-xl text-[#a7d3c0] hover:text-white transition cursor-pointer disabled:opacity-50"
              title="สร้างใหม่"
            >
              <RefreshCw size={18} className={isGenerating ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Dual Lyric Version Switcher (System Suno v6.1 vs Clean Publish) */}
        <div className="px-6 pt-3 pb-2 bg-[#091712] border-b border-[#18392c] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveLyricTab('system')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeLyricTab === 'system'
                  ? 'skeuo-btn-gold text-[#1a1205] shadow'
                  : 'skeuo-btn-dark text-[#8cb8a6] hover:text-white'
              }`}
            >
              🎛️ เนื้อเพลงสำหรับ Suno v6.1 (ฉบับอนุมัติ + แท็กการแสดง)
            </button>
            <button
              type="button"
              onClick={() => setActiveLyricTab('publish')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeLyricTab === 'publish'
                  ? 'skeuo-btn-gold text-[#1a1205] shadow'
                  : 'skeuo-btn-dark text-[#8cb8a6] hover:text-white'
              }`}
            >
              📄 เนื้อเพลงเผยแพร่ (ฉบับสะอาด)
            </button>
          </div>
          <span className="text-[10px] text-[#80a897] font-mono">
            {activeContent.length.toLocaleString()} ตัวอักษร
          </span>
        </div>

        <div className="relative group">
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            {isEditing ? (
              <>
                <button 
                  onClick={handleSave}
                  className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-lg transition cursor-pointer"
                  title="บันทึก"
                >
                  <Save size={18} />
                </button>
                <button 
                  onClick={() => {
                    setEditableSystemContent(lyric.systemContent || lyric.content);
                    setEditablePublishContent(lyric.publishContent || lyric.content);
                    setIsEditing(false);
                  }}
                  className="p-2 bg-[#122820] hover:bg-[#1a3a2e] text-white rounded-lg shadow-lg transition cursor-pointer"
                  title="ยกเลิก"
                >
                  <X size={18} />
                </button>
              </>
            ) : (
              <button 
                onClick={() => setIsEditing(true)}
                className="p-2 bg-[#0c1e17]/80 hover:bg-[#153427] text-white rounded-lg opacity-0 group-hover:opacity-100 transition shadow-lg backdrop-blur-sm cursor-pointer border border-[#204a3b]"
                title="แก้ไขเนื้อเพลง"
              >
                <Edit3 size={18} />
              </button>
            )}
          </div>

          <div className="p-6 max-h-[550px] overflow-y-auto custom-scrollbar skeuo-inset m-3 rounded-xl">
            {isEditing ? (
              <textarea 
                value={activeContent}
                onChange={(e) => {
                  if (activeLyricTab === 'system') {
                    setEditableSystemContent(e.target.value);
                  } else {
                    setEditablePublishContent(e.target.value);
                  }
                }}
                className="w-full min-h-[380px] bg-transparent text-[#f0f7f4] leading-relaxed thai-font outline-none resize-none p-0 border-none focus:ring-0 text-sm font-medium"
                spellCheck={false}
                autoFocus
              />
            ) : (
              <pre className="whitespace-pre-wrap font-sans text-[#f0f7f4] leading-relaxed thai-font text-sm font-medium">
                {activeContent}
              </pre>
            )}
          </div>
        </div>

        <div className="p-4 bg-[#0a1813] border-t border-[#1f4939] flex flex-col sm:flex-row items-center gap-3">
          <button 
            onClick={copyLyrics}
            className="flex-1 w-full skeuo-btn-gold font-bold py-3 px-4 rounded-xl transition-all shadow-lg active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer text-sm"
          >
            {copiedLyrics ? <CheckCircle2 size={18} /> : <Copy size={18} />}
            <span>
              {copiedLyrics
                ? 'คัดลอกเนื้อเพลงแล้ว!'
                : activeLyricTab === 'system'
                  ? 'คัดลอกเนื้อเพลง Suno v6.1 (Copy System Lyrics)'
                  : 'คัดลอกเนื้อเพลงเผยแพร่ (Copy Publish Lyrics)'}
            </span>
          </button>

          <a 
            href="https://suno.com/create" 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full sm:w-auto skeuo-btn-dark font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs text-[#e5c382] hover:text-white cursor-pointer shrink-0"
          >
            <span>เปิดสร้างเพลงใน Suno.com</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </motion.div>
  );
};

export default LyricDisplay;
