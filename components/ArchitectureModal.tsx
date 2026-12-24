import React, { useState } from 'react';
import { 
  X, Download, FileText, ExternalLink, Printer, Layers, Cpu, Database, 
  ShieldCheck, Music, Check, Share2, Sparkles, ChevronRight, HardDrive, 
  Calendar, Cloud, Radio, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'layers' | 'pipeline' | 'schemas' | 'security'>('overview');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleDownloadPdf = () => {
    const link = document.createElement('a');
    link.href = `${import.meta.env.BASE_URL}ZERODAY_AI_MUSIC_ARCHITECTURE.pdf`;
    link.download = 'ZERODAY_AI_MUSIC_ARCHITECTURE.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleOpenPdfNewTab = () => {
    window.open(`${import.meta.env.BASE_URL}ZERODAY_AI_MUSIC_ARCHITECTURE.pdf`, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        className="skeuo-card-gold w-full max-w-5xl p-4 sm:p-6 space-y-4 shadow-2xl my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header with Title and PDF Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#3b321c] pb-3.5 flex-none">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl skeuo-btn-gold text-[#1a1205] flex items-center justify-center shadow-lg shrink-0">
              <Layers size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-white tracking-wide">
                  สถาปัตยกรรมระบบ (System Architecture)
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full skeuo-btn-dark text-[#e5c382] border border-[#d8ad63]/40">
                  PDF v2.5
                </span>
              </div>
              <p className="text-xs text-[#8cb8a6]">
                ZERODAY AI MUSIC DISIND — เอกสารสถาปัตยกรรมระบบทางเทคนิค ฉบับสมบูรณ์
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Download PDF Button */}
            <button
              onClick={handleDownloadPdf}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold skeuo-btn-gold text-[#1a1205] flex items-center gap-1.5 transition cursor-pointer shadow hover:scale-102"
              title="ดาวน์โหลดไฟล์ PDF เอกสารสถาปัตยกรรม"
            >
              {downloadSuccess ? <Check size={14} className="text-green-900" /> : <Download size={14} />}
              <span>{downloadSuccess ? 'ดาวน์โหลดแล้ว!' : 'ดาวน์โหลดไฟล์ PDF'}</span>
            </button>

            {/* View PDF in New Tab */}
            <button
              onClick={handleOpenPdfNewTab}
              className="p-1.5 rounded-xl text-xs skeuo-btn-dark text-[#c7ded4] hover:text-white flex items-center gap-1 transition cursor-pointer"
              title="เปิดดู PDF ในแท็บใหม่"
            >
              <ExternalLink size={16} />
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 text-[#8cb8a6] hover:text-white hover:bg-black/30 rounded-xl transition cursor-pointer ml-1"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1 flex-none border-b border-[#252015]">
          {[
            { id: 'overview', label: '1. ภาพรวม & Topology', icon: Cpu },
            { id: 'layers', label: '2. สถาปัตยกรรม 6 เลเยอร์', icon: Layers },
            { id: 'pipeline', label: '3. Data Flow & AI Pipeline', icon: RefreshCw },
            { id: 'schemas', label: '4. โครงสร้างข้อมูล & Firestore', icon: Database },
            { id: 'security', label: '5. ความปลอดภัย & Infrastructure', icon: ShieldCheck },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'skeuo-metal-plate text-white border border-[#d8ad63]/60 shadow'
                    : 'text-[#8cb8a6] hover:text-white hover:bg-black/20'
                }`}
              >
                <Icon size={14} className={isActive ? 'text-[#e5c382]' : 'text-[#6a9080]'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Tab Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-1 text-sm text-[#c7ded4]">
          {/* TAB 1: OVERVIEW & TOPOLOGY */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Executive Card */}
              <div className="skeuo-inset p-4 rounded-xl space-y-2 border border-[#3b321c]/60">
                <div className="flex items-center gap-2 text-[#e5c382] font-bold text-xs">
                  <Sparkles size={14} />
                  <span>วิสัยทัศน์ & พันธกิจระบบ (System Vision)</span>
                </div>
                <p className="text-xs text-[#a2c5b7] leading-relaxed">
                  <strong className="text-white">ZERODAY AI MUSIC DISIND</strong> ถูกพัฒนาขึ้นเพื่อเป็นสตูดิโอดนตรีปัญญาประดิษฐ์ครบวงจร 
                  ที่ผสมผสานความแม่นยำทางฉันทลักษณ์ดนตรีไทย (สัมผัสสระ, สัมผัสอักษร, จังหวะเคาะ) และการวิเคราะห์บริบทสังคม/การเมือง/กระแสเพลงไทยปัจจุบัน 
                  เข้ากับการคอมไพล์แท็กโครงสร้างดนตรีขั้นสูงสำหรับ <strong>Suno AI V3.5/V4</strong> และการเชื่อมต่อเอกสารผ่าน Google Workspace
                </p>
              </div>

              {/* Topology Diagram Box */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Cpu size={14} className="text-[#e5c382]" />
                  <span>แผนผังโครงสร้างระบบ (System Architecture Topology)</span>
                </h4>
                
                <div className="bg-[#0b1410] border border-[#214336] p-3.5 sm:p-4 rounded-xl font-mono text-[11px] text-[#e5c382] overflow-x-auto custom-scrollbar leading-relaxed">
                  <pre>{`+---------------------------------------------------------------------------------------+
|                       1. CLIENT TIER: REACT 19 SPA (VITE + TAILWIND CSS)              |
|   [Tactile Skeuomorphic UI]   [Web Audio Preview Synth]   [Firebase Auth & Google GSI] |
+---------------------------------------+-----------------------------------------------+
                                        | HTTPS / Client SDK
                                        v
+---------------------------------------------------------------------------------------+
|                2. CLIENT-SIDE AI REQUEST TIER (DEEPSEEK API)                           |
|   [DeepSeek Chat / Reasoner]           [Strict JSON + SOUL GATE]    [6-Gate Validator] |
|   - Intent Card & Dual Thai Lyrics     - 7-Layer Suno v6.1 Prompt     - Negative Isolate |
+---------------------------------------+-----------------------------------------------+
                                        | Secure Connectors
            +---------------------------+---------------------------+
            v                                                       v
+-----------------------+   +-----------------------+   +-------------------------------+
|  3. PERSISTENCE TIER  |   | 4. WORKSPACE TIER     |   | 5. TARGET MUSIC ECOSYSTEM     |
|  Cloud Firestore NoSQL|   |  - Google Docs (v1)   |   |  - Suno.com One-Click Prompt  |
|  - Users Library      |   |  - Google Drive (v3)  |   |  - Style & Exclude Tags       |
|  - Multi-Genre State  |   |  - Google Calendar    |   |  - [Verse]/[Chorus]/[Drop]    |
+-----------------------+   +-----------------------+   +-------------------------------+"`}</pre>
                </div>
              </div>

              {/* Core Components Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="skeuo-inset p-3 rounded-xl space-y-1">
                  <span className="text-[11px] font-bold text-[#e5c382] block">Client-Side React 19</span>
                  <p className="text-[11px] text-[#8cb8a6]">
                    ส่วนต่อประสานผู้ใช้สไตล์คอนโซลฮาร์ดแวร์ พร้อมซินธิไซเซอร์ Web Audio API ในตัว รองรับการพรีวิวเสียงแบบเรียลไทม์
                  </p>
                </div>
                <div className="skeuo-inset p-3 rounded-xl space-y-1">
                  <span className="text-[11px] font-bold text-[#e5c382] block">DeepSeek API · Chat &amp; Reasoner</span>
                  <p className="text-[11px] text-[#8cb8a6]">
                    ประมวลผล Intent Card, เนื้อเพลง 2 เวอร์ชัน (เผยแพร่ + Suno v6.1), 7-Layer Style Prompt และผ่าน 6 ด่านตรวจอัตโนมัติ
                  </p>
                </div>
                <div className="skeuo-inset p-3 rounded-xl space-y-1">
                  <span className="text-[11px] font-bold text-[#e5c382] block">Google Cloud + Firebase</span>
                  <p className="text-[11px] text-[#8cb8a6]">
                    โครงสร้างคลาวด์มาตรฐานองค์กร จัดเก็บประวัติเพลงผ่าน Firestore และส่งออกงานไปยัง Google Drive & Docs ได้ทันที
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 6 LAYERS */}
          {activeTab === 'layers' && (
            <div className="space-y-3">
              {[
                {
                  number: '01',
                  name: 'Presentation & Tactile Interface Layer',
                  tech: 'React 19, Tailwind CSS v4, Motion 12, Lucide React',
                  details: 'ออกแบบระบบ Tactile Skeuomorphic Console จำลองหน้าปัดแร็คสตูดิโอดนตรีจริง เช่น น็อตยึดโลหะ, แผ่นเพลตปัดเงา, หน้าจอ VU Equalizer และปุ่มสวิตช์ไฟ เพื่อประสบการณ์การสร้างสรรค์ที่จับต้องได้'
                },
                {
                  number: '02',
                  name: 'State Management & Multi-Mode Input Engine',
                  tech: 'TypeScript, Centralized SongInput Model, Scoped Namespacing',
                  details: 'จัดการ 3 โหมดหลัก: Create (แต่งใหม่), Tune (ขัดเกลาฉันทลักษณ์และจัดแท็ก), Complete (แต่งต่อเติมท่อน) พร้อมกลไก Scoped Key ป้องกัน Key Collision 100%'
                },
                {
                  number: '03',
                  name: 'AI Intelligence & Suno Prompt Compiler',
                  tech: 'DeepSeek Chat Completions API (deepseek-chat / deepseek-reasoner), JSON Mode, 6 Validation Gates',
                  details: 'ประมวลผลคำสั่งตามเทรนด์เพลงไทยร่วมสมัย (T-Pop, Isan Indie, Hip-hop, City Pop) พร้อมแบ่งแยกผลลัพธ์เป็นเนื้อเพลงสมบูรณ์และชุดแท็กสไตล์ Suno AI (BPM, เครื่องดนตรี, เสียงร้อง, Negative Prompt)'
                },
                {
                  number: '04',
                  name: 'Suno Audio Downloader & Web Audio Engine',
                  tech: 'Suno CDN API, Web Audio API (AudioContext), 16-bit PCM WAV Transcoder',
                  details: 'ดึงสตรีมเสียงเพลงจาก Suno CDN ด้วย Song ID หรือลิงก์เพลง พร้อมมินิเพลเยอร์ในคอนโซล และระบบดาวน์โหลดแยก 2 รูปแบบ: MP3 และการถอดรหัสแปลงเป็น WAV 16-bit PCM สตูดิโอมาสเตอร์แบบไม่สูญเสียคุณภาพ'
                },
                {
                  number: '05',
                  name: 'Persistence & Identity Management Layer',
                  tech: 'Firebase Auth (OAuth 2.0), Cloud Firestore, LocalStorage',
                  details: 'บันทึกเพลงลงคอลเลกชัน users/{userId}/songs บน Firestore เมื่อเข้าสู่ระบบ พร้อมระบบ Offline-first แคชลง LocalStorage เมื่อยังไม่ล็อกอิน'
                },
                {
                  number: '06',
                  name: 'Google Workspace Cloud Ecosystem',
                  tech: 'Google Identity Services (GSI), Google Docs v1, Drive v3, Calendar v3',
                  details: 'ส่งออกบทเพลงพร้อมคอร์ดเป็น Google Docs อัปโหลดไฟล์บันทึกเนื้อเพลงลง Google Drive และสร้างนัดหมายเซสชันอัดเพลงบน Google Calendar อัตโนมัติ'
                }
              ].map(layer => (
                <div key={layer.number} className="skeuo-inset p-3.5 rounded-xl space-y-1.5 border border-[#3b321c]/40">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#e5c382] flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-[#1e180d] text-[#e5c382] text-[10px] font-mono border border-[#d8ad63]/40">
                        Layer {layer.number}
                      </span>
                      <span>{layer.name}</span>
                    </span>
                    <span className="text-[10px] text-[#7ea998] font-mono">{layer.tech}</span>
                  </div>
                  <p className="text-xs text-[#a2c5b7] leading-relaxed">{layer.details}</p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: PIPELINE & DATA FLOW */}
          {activeTab === 'pipeline' && (
            <div className="space-y-3">
              <div className="skeuo-inset p-4 rounded-xl space-y-3 border border-[#3b321c]/60">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <RefreshCw size={14} className="text-[#e5c382]" />
                  <span>ลำดับขั้นตอนการประมวลผล (Generation Sequence Pipeline)</span>
                </h4>

                <div className="space-y-2.5">
                  {[
                    { step: '1', title: 'User Input Aggregation', desc: 'ผู้ใช้ระบุโหมดการสร้าง (แต่งใหม่/จูน/ต่อเติม), หัวข้อ, แนวเพลงผสม, อารมณ์, โทนเสียงร้อง และระดับสไลเดอร์ Weirdness / Influence' },
                    { step: '2', title: 'Contextual Prompt Formulation', desc: 'สร้าง prompt ตามโหมดแต่งใหม่ จูน หรือแต่งต่อ พร้อมกฎความเป็นธรรมชาติของภาษาไทยและแท็ก Suno AI' },
                    { step: '3', title: 'DeepSeek AI Inference & 6 Validation Gates', desc: 'ส่งคำขอจากเบราว์เซอร์ไปยัง DeepSeek (JSON Mode) แล้วรัน 6 ด่านตรวจอัตโนมัติ (Length, Filter, Negative Isolation, Lyric Bleed, Conflict, Control)' },
                    { step: '4', title: 'UI Parsing & Lyric Display', desc: 'แยกแยะแท็กท่อนเพลง ([Intro], [Verse], [Chorus], [Outro]) เพื่อไฮไลต์สี พร้อมแสดงสไตล์พร้อมก๊อปปี้ไปใส่ใน Suno AI' },
                    { step: '5', title: 'Workspace & Cloud Sync', desc: 'บันทึกข้อมูลลง Firestore และพร้อมส่งออกเข้าสู่ Google Docs, Drive หรือดาวน์โหลดเป็นไฟล์ .txt ทันที' }
                  ].map(seq => (
                    <div key={seq.step} className="flex items-start gap-3 p-2 rounded-lg bg-black/20">
                      <span className="w-5 h-5 rounded-full bg-[#2a2213] text-[#e5c382] font-bold text-[11px] flex items-center justify-center shrink-0 border border-[#d8ad63]/40">
                        {seq.step}
                      </span>
                      <div>
                        <span className="text-xs font-bold text-white block">{seq.title}</span>
                        <span className="text-[11px] text-[#8cb8a6] leading-relaxed block">{seq.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SCHEMAS */}
          {activeTab === 'schemas' && (
            <div className="space-y-3">
              <div className="skeuo-inset p-3.5 rounded-xl space-y-2">
                <span className="text-xs font-bold text-[#e5c382] block">1. โมเดลข้อมูลเพลงเข้าสู่ระบบ (SongInput Model)</span>
                <div className="bg-[#0b1410] p-3 rounded-lg font-mono text-[11px] text-[#c7ded4] overflow-x-auto">
                  <pre>{`interface SongInput {
  title?: string;
  artist: string;           // คาแร็กเตอร์เสียงร้อง / ศิลปินอ้างอิง
  genre: Genre;             // แนวเพลงที่เลือก (รองรับแนวผสม เช่น Pop, Hip-hop)
  moods: string[];          // อารมณ์เพลง
  length: '2-3 min' | '3-4 min' | '4-5 min';
  theme: string;            // สตอรี่ / ประเด็นเพลง
  language: 'Thai Only' | 'Thai + English' | 'Thai + Isan' | 'Isan Folk';
  keywords: string[];       // คำสำคัญที่ต้องมีในเนื้อเพลง
  mode: 'create' | 'tune' | 'complete';
  vocalGender?: 'Male' | 'Female' | 'Duet' | 'Auto';
  weirdness?: number;       // สัดส่วนความแปลกใหม่ 0-100%
  styleInfluence?: number;  // น้ำหนักอิทธิพลสไตล์ 0-100%
}`}</pre>
                </div>
              </div>

              <div className="skeuo-inset p-3.5 rounded-xl space-y-2">
                <span className="text-xs font-bold text-[#e5c382] block">2. สกีมาผลลัพธ์ & เอกสาร Firestore (GeneratedLyric Schema)</span>
                <div className="bg-[#0b1410] p-3 rounded-lg font-mono text-[11px] text-[#c7ded4] overflow-x-auto">
                  <pre>{`interface GeneratedLyric {
  id: string;               // Unique Timestamp ID
  title: string;            // ชื่อเพลง
  stylePrompt: string;      // ชุด Prompt สำหรับ Suno AI (แนวเพลง, BPM, เครื่องดนตรี)
  excludeStyles: string;    // Negative Prompt ป้องกันสไตล์ที่ไม่ต้องการ
  vocalGender: string;      // เพศเสียงร้อง
  weirdness: number;
  styleInfluence: number;
  content: string;          // เนื้อเพลงฉบับเต็มพร้อมแท็ก [Verse] [Chorus] [Outro]
  timestamp: number;
  input: SongInput;
}

// โครงสร้างฐานข้อมูล Cloud Firestore:
// /users/{userId}/songs/{songId} -> เอกสารเพลงพร้อมสิทธิ์อ่านเขียนเฉพาะเจ้าของ`}</pre>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="skeuo-inset p-3.5 rounded-xl space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#e5c382]">
                    <ShieldCheck size={16} />
                    <span>การปกป้อง API Key & Credentials</span>
                  </div>
                  <p className="text-xs text-[#8cb8a6] leading-relaxed">
                    คีย์ DeepSeek อยู่ใน sessionStorage ของแท็บและส่งจากเบราว์เซอร์ไป DeepSeek API โดยตรง (รองรับ CORS) ไม่บันทึกในโค้ดหรือ GitLab
                  </p>
                </div>

                <div className="skeuo-inset p-3.5 rounded-xl space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#e5c382]">
                    <HardDrive size={16} />
                    <span>Firebase Auth & Firestore Rules</span>
                  </div>
                  <p className="text-xs text-[#8cb8a6] leading-relaxed">
                    ควบคุมการเข้าถึงข้อมูลผู้ใช้ด้วยกฎไฟร์สโตร์แบบแยกสิทธิ์เด็ดขาด <code>request.auth.uid == userId</code> ป้องกันการเข้าถึงข้ามบัญชี
                  </p>
                </div>

                <div className="skeuo-inset p-3.5 rounded-xl space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#e5c382]">
                    <Cloud size={16} />
                    <span>GitLab Pages + DeepSeek API</span>
                  </div>
                  <p className="text-xs text-[#8cb8a6] leading-relaxed">
                    GitLab Pages ให้บริการหน้าเว็บแบบสแตติก ส่วนเบราว์เซอร์ส่งคำขอไป DeepSeek API โดยตรงด้วยคีย์เฉพาะแท็บนี้ (หรือใช้ DEEPSEEK_API_KEY ฝั่ง server/Netlify)
                  </p>
                </div>

                <div className="skeuo-inset p-3.5 rounded-xl space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#e5c382]">
                    <Calendar size={16} />
                    <span>Google OAuth Least-Privilege</span>
                  </div>
                  <p className="text-xs text-[#8cb8a6] leading-relaxed">
                    ขอบเขตการเข้าถึง (Scopes) จำกัดเฉพาะไฟล์ที่แอปสร้างขึ้นเอง เช่น <code>drive.file</code>, <code>documents</code>, <code>calendar.events</code>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#3b321c] pt-3 flex-none text-xs">
          <span className="text-[#8cb8a6]">
            ไฟล์ PDF ขนาด 33 KB พร้อมให้ดาวน์โหลดหรือเปิดอ่านทันที
          </span>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handlePrint}
              className="flex-1 sm:flex-none px-3 py-1.5 rounded-xl skeuo-btn-dark text-[#c7ded4] hover:text-white flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Printer size={14} />
              <span>พิมพ์เอกสาร</span>
            </button>
            <button
              onClick={handleDownloadPdf}
              className="flex-1 sm:flex-none px-4 py-1.5 rounded-xl skeuo-btn-gold text-[#1a1205] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow"
            >
              <Download size={14} />
              <span>ดาวน์โหลด PDF ฉบับเต็ม</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
