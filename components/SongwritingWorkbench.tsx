import React, { useState } from 'react';
import { BookOpen, Check, ChevronRight, Copy, Download, ExternalLink, FilePlus2, Folder, HelpCircle, KeyRound, Lightbulb, LockKeyhole, LogIn, LogOut, PenLine, Settings2, Sliders, Video, WandSparkles } from 'lucide-react';
import { User } from 'firebase/auth';
import { AppState, GeneratedLyric, SongInput } from '../types';
import LyricForm from './LyricForm';

interface Props {
  state: AppState; user: User | null; exampleLyric: GeneratedLyric; hasDeepSeekKey: boolean;
  cloudSyncStatus?: 'local' | 'connecting' | 'synced' | 'offline-cache' | 'error';
  cloudSyncNote?: string;
  externalTheme: string; externalLyrics: string; externalMode: 'create'|'tune'|'complete';
  selectedGenreTrigger?: string;
  onGenerate: (input: SongInput) => void; onNewSong: () => void;
  onSelectLyric: (lyric: GeneratedLyric) => void; onOpenLyric: (lyric?: GeneratedLyric) => void; onOpenHistory: () => void;
  onRefineLyric: (lyric: GeneratedLyric) => void; onDownload: (lyric: GeneratedLyric) => void;
  onOpenHelp: () => void; onOpenStyles: () => void; onOpenIdeas: () => void;
  onOpenGuide: () => void; onOpenSettings: () => void; onLogin: () => void; onLogout: () => void; onLock: () => void;
}

const SongwritingWorkbench: React.FC<Props> = ({ state, user, exampleLyric, externalTheme, externalLyrics, externalMode,
  selectedGenreTrigger, onGenerate, onNewSong, onSelectLyric, onOpenLyric, onOpenHistory, onRefineLyric, onDownload,
  hasDeepSeekKey, cloudSyncStatus = 'local', cloudSyncNote, onOpenHelp, onOpenStyles, onOpenIdeas, onOpenGuide, onOpenSettings, onLogin, onLogout, onLock }) => {
  const [copied, setCopied] = useState(false);
  const lyric = state.currentLyric || exampleLyric;
  const isSample = !state.currentLyric;
  const sunoReadyLyrics = typeof lyric?.systemContent === 'string' && lyric.systemContent.length > 0
    ? lyric.systemContent
    : (typeof lyric?.content === 'string' ? lyric.content : '');
  const recent = state.history.length ? state.history.slice(0, 5) : [exampleLyric];
  const copyLyrics = async () => {
    try {
      await navigator.clipboard.writeText(sunoReadyLyrics);
      setCopied(true); window.setTimeout(() => setCopied(false), 1600);
    } catch { onOpenLyric(lyric); }
  };
  const createSongInSuno = async () => {
    const currentLyric = state.currentLyric;
    if (!currentLyric) return false;

    window.open('https://suno.com/create', '_blank', 'noopener,noreferrer');
    try {
      await navigator.clipboard.writeText(currentLyric.systemContent || currentLyric.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
      return true;
    } catch {
      onOpenLyric(currentLyric);
      return false;
    }
  };

  const iconUrl = `${import.meta.env.BASE_URL}images/site-icon.jpg`;
  const bannerUrl = `${import.meta.env.BASE_URL}images/workbench-banner.jpg`;

  return <>
    <header className="workbench-header">
      <div className="workbench-brand">
        <div className="workbench-brand-mark overflow-hidden p-0"><img src={iconUrl} alt="MIX IMAGE ART&AUDIO" className="w-full h-full object-cover" /></div>
        <div><div className="workbench-brand-name">MIX IMAGE ART&amp;AUDIO</div><div className="workbench-brand-caption">SONGWRITING STUDIO</div></div>
      </div>
      <div className="workbench-current">
        <div className="workbench-current-info">
          <span className="workbench-overline">WORKSPACE</span>
          <span className="workbench-current-name">{state.currentLyric?.title || 'เพลงใหม่ — เริ่มจากไอเดียของคุณ'}</span>
        </div>
        <nav className="workbench-suite-links" aria-label="เครื่องมือผลิตเพลงและ VDO ต่อเนื่อง">
          <a
            href="https://miximage-by-zeroday.github.io/zeroday-m-ai-mastering-console/"
            target="_blank"
            rel="noopener noreferrer"
            className="workbench-suite-btn"
            title="เปิดหน้ามาสเตอร์ริ่งเสียง (Mastering Console)"
          >
            <Sliders size={14} />
            <span>มาสเตอร์ริ่ง</span>
            <ExternalLink size={11} className="opacity-70" />
          </a>
          <a
            href="https://miximage-by-zeroday.github.io/miximage-sync-studio/"
            target="_blank"
            rel="noopener noreferrer"
            className="workbench-suite-btn"
            title="เปิดหน้าทำวิดีโอ (VDO Sync Studio)"
          >
            <Video size={14} />
            <span>ทำ VDO</span>
            <ExternalLink size={11} className="opacity-70" />
          </a>
        </nav>
      </div>
      <div className="workbench-header-actions">
        <span className="workbench-engine"><span className="workbench-status-dot" /> {hasDeepSeekKey ? 'DeepSeek พร้อมใช้' : 'ตั้งค่า DeepSeek API'}</span>
        <button className="workbench-icon-button" onClick={onOpenGuide} title="คู่มือแต่งเพลง"><BookOpen size={17} /></button>
        <button className="workbench-icon-button" onClick={onOpenHelp} title="ช่วยเหลือ"><HelpCircle size={17} /></button>
        <button className="workbench-icon-button" onClick={onOpenSettings} title="ตั้งค่า DeepSeek API" aria-label="ตั้งค่า DeepSeek API"><KeyRound size={16} /></button>
        {user ? <button className="workbench-account" onClick={onLogout} title="ออกจากระบบ">
          {user.photoURL ? <img src={user.photoURL} alt="" /> : <span className="workbench-avatar">{(user.displayName || 'M').slice(0,1)}</span>}
          <span>{user.displayName || 'บัญชีของฉัน'}</span><LogOut size={14} />
        </button> : <button className="workbench-account" onClick={onLogin}><LogIn size={15} /><span>เชื่อมต่อบัญชี</span></button>}
        <button className="workbench-icon-button" onClick={onLock} title="ล็อกหน้าจอ" aria-label="ล็อกหน้าจอ"><LockKeyhole size={16} /></button>
      </div>
    </header>

    <main className="workbench-grid">
      <aside className="workbench-panel workbench-projects">
        <div className="workbench-panel-heading"><span>โปรเจกต์</span><span className="workbench-led" /></div>
        <button className="workbench-new-button" onClick={onNewSong}><FilePlus2 size={16} /><span>เริ่มเพลงใหม่</span><span className="workbench-shortcut">Ctrl N</span></button>
        <nav className="workbench-project-nav" aria-label="เมนูโปรเจกต์">
          <button className="workbench-nav-active" onClick={onOpenHistory}><Folder size={16} /><span>เพลงของฉัน</span><span className="workbench-count">{state.history.length}</span></button>
          <button onClick={onOpenIdeas}><Lightbulb size={16} /><span>ไอเดียเพลง</span><ChevronRight size={14} /></button>
          <button onClick={onOpenStyles}><Settings2 size={16} /><span>คลังสไตล์</span><ChevronRight size={14} /></button>
        </nav>
        <div className="workbench-section-title"><span>เพลงล่าสุด</span><button onClick={onOpenHistory}>ดูทั้งหมด</button></div>
        <div className="workbench-recent-list">
          {recent.map(item => <button className={'workbench-recent-item' + (state.currentLyric?.id === item.id ? ' selected' : '')} key={item.id} onClick={() => onSelectLyric(item)} title={item.title}>
            <span className="workbench-recent-icon"><PenLine size={14} /></span>
            <span className="workbench-recent-copy"><span className="workbench-recent-name">{item.title || 'เพลงใหม่'}</span><span className="workbench-recent-meta">{item.input?.genre || 'Pop'} · {Number.isFinite(item.timestamp) ? new Date(item.timestamp).toLocaleDateString('th-TH') : ''}</span></span>
          </button>)}
        </div>
        <div className="workbench-sidebar-bottom">
          <div className="workbench-storage-label">
            <span>Firebase Realtime</span>
            <span>
              {cloudSyncStatus === 'synced'
                ? 'ซิงค์เรียลไทม์'
                : cloudSyncStatus === 'connecting'
                  ? 'กำลังเชื่อม…'
                  : cloudSyncStatus === 'offline-cache'
                    ? 'แคชออฟไลน์'
                    : cloudSyncStatus === 'error'
                      ? 'รอตั้งค่าคลาวด์'
                      : 'เฉพาะเครื่อง'}
            </span>
          </div>
          <p>{cloudSyncNote || 'ร่างเพลงจะแสดงที่นี่หลังสร้างเสร็จ'}</p>
        </div>
      </aside>

      <section className="workbench-panel workbench-brief-panel">
        <div className="workbench-panel-heading workbench-brief-heading">
          <div><span className="workbench-overline">เริ่มต้นจากแนวคิด</span><h1>เขียนเพลงด้วย AI</h1></div>
          <div className="workbench-steps"><span className="active">โจทย์เพลง</span><i /><span>สร้างร่าง</span><i /><span>ปรับแต่ง</span></div>
        </div>
        <div className="workbench-form-scroll">
          <div className="workbench-hero-banner" aria-label="MIX IMAGE ART&AUDIO Studio Banner">
            <img src={bannerUrl} alt="MIX IMAGE NATTANONT — Art · Audio · AI Studio" />
            <div className="workbench-hero-badge">DEEPSEEK · SUNO v6 · FIREBASE REALTIME</div>
          </div>
          <LyricForm compact onGenerate={onGenerate} onCreateSong={createSongInSuno} canCreateSong={Boolean(state.currentLyric)} isGenerating={state.isGenerating}
            externalTheme={externalTheme} externalLyrics={externalLyrics} externalMode={externalMode} selectedGenreTrigger={selectedGenreTrigger}
            onOpenStyleModal={onOpenStyles} onOpenInspirationModal={onOpenIdeas} />
        </div>
        {state.error && <div className="workbench-error" role="alert">{state.error}</div>}
      </section>

      <aside className="workbench-panel workbench-draft-panel">
        <div className="workbench-panel-heading">
          <div><span className="workbench-overline">ผลงานเขียน</span><h2>{isSample ? 'ตัวอย่างร่างเพลง' : 'ร่างเพลงล่าสุด'}</h2></div>
          <span className="workbench-draft-state"><span className="workbench-led" />{isSample ? 'ตัวอย่าง' : 'บันทึกแล้ว'}</span>
        </div>
        <div className="workbench-draft-content">
          <section className="workbench-result-title"><span className="workbench-field-label">ชื่อเพลง</span><h3>{lyric.title || 'เพลงใหม่ของคุณ'}</h3></section>
          <section className="workbench-result-style"><span className="workbench-field-label">STYLE PROMPT</span><p>{lyric.stylePrompt || 'แนวเพลงและทิศทางจะปรากฏหลังสร้างร่าง'}</p></section>
          <section className="workbench-result-lyrics">
            <div className="workbench-result-label"><span className="workbench-field-label">เนื้อเพลง (Suno v6)</span><span>{sunoReadyLyrics.length.toLocaleString()} ตัวอักษร</span></div>
            <div className="workbench-lyric-excerpt">{sunoReadyLyrics}</div>
            <button className="workbench-open-text" onClick={() => onOpenLyric(lyric)}>เปิดฉบับเต็ม + SOUL GATE &amp; วิเคราะห์ <ChevronRight size={14} /></button>
          </section>
        </div>
        <div className="workbench-draft-actions">
          <button className="workbench-secondary-button" onClick={copyLyrics}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'คัดลอกแล้ว' : 'คัดลอก'}</button>
          <button className="workbench-secondary-button" onClick={() => onRefineLyric(lyric)}><WandSparkles size={15} />ปรับเนื้อเพลง</button>
          <button className="workbench-primary-small" onClick={() => onDownload(lyric)}><Download size={15} />ส่งออก TXT</button>
        </div>
      </aside>
    </main>
  </>;
};

export default SongwritingWorkbench;
