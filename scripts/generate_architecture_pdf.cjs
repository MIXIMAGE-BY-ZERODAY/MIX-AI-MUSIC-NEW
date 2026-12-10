const { jsPDF } = require('jspdf');
const fs = require('fs');
const path = require('path');

function generatePdf() {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - (margin * 2);

  // Helper to draw header
  function drawHeader(pageNum) {
    doc.setFillColor(15, 30, 24); // #0f1e18
    doc.rect(0, 0, pageWidth, 16, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(229, 195, 130); // Gold
    doc.text('MIX IMAGE ART&AUDIO - SYSTEM ARCHITECTURE SPECIFICATION', margin, 10);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(160, 190, 175);
    doc.text(`OpenRouter Free Models Edition | Page ${pageNum}`, pageWidth - margin, 10, { align: 'right' });

    // Top subtle gold bar
    doc.setFillColor(216, 173, 99);
    doc.rect(0, 15.5, pageWidth, 0.5, 'F');
  }

  // Helper to draw footer
  function drawFooter(pageNum) {
    doc.setFillColor(216, 173, 99);
    doc.rect(0, pageHeight - 12, pageWidth, 0.5, 'F');

    doc.setFillColor(10, 20, 16);
    doc.rect(0, pageHeight - 11.5, pageWidth, 11.5, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(140, 170, 155);
    doc.text('MIX IMAGE ART&AUDIO | SYSTEM ARCHITECTURE', margin, pageHeight - 5);
    doc.text('Generated: December 2026 | Document Rev 3.0', pageWidth - margin, pageHeight - 5, { align: 'right' });
  }

  // ==========================================
  // PAGE 1: TITLE & EXECUTIVE SUMMARY
  // ==========================================
  drawHeader(1);

  // Big Banner
  doc.setFillColor(18, 38, 30);
  doc.roundedRect(margin, 22, contentWidth, 38, 3, 3, 'F');
  doc.setDrawColor(216, 173, 99);
  doc.setLineWidth(0.6);
  doc.roundedRect(margin, 22, contentWidth, 38, 3, 3, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text('MIX IMAGE ART&AUDIO', margin + 6, 34);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(229, 195, 130);
  doc.text('SYSTEM ARCHITECTURE & TECHNICAL SPECIFICATION', margin + 6, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(180, 210, 195);
  doc.text('Next-Generation Thai Music AI Studio & Suno AI Prompt Engineering Engine', margin + 6, 49);
  doc.text('Core AI Engine: OpenRouter free text models | Runtime: React 19 + GitLab Pages + Firebase', margin + 6, 54);

  let y = 66;

  // Section 1: Executive Overview
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 45, 35);
  doc.text('1. EXECUTIVE SUMMARY & SYSTEM MISSION', margin, y);
  doc.setDrawColor(216, 173, 99);
  doc.setLineWidth(0.4);
  doc.line(margin, y + 1.5, margin + 85, y + 1.5);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(40, 50, 45);
  const summaryText = [
    'MIX IMAGE ART&AUDIO Songwriting Studio is a browser-based tool for drafting Thai lyrics and Suno-ready style prompts.',
    'The app sends the user brief to a selected free text model through OpenRouter, parses the returned song fields, and stores drafts in the browser with optional Firebase sync. GitLab Pages serves the static app; there is no Bedrock or server-side API proxy.'
  ];
  summaryText.forEach(paragraph => {
    const lines = doc.splitTextToSize(paragraph, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 4.5 + 2;
  });

  // Key Objectives Card
  doc.setFillColor(242, 246, 244);
  doc.setDrawColor(180, 205, 195);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, 32, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(20, 50, 40);
  doc.text('KEY ARCHITECTURAL PILLARS', margin + 4, y + 5.5);

  const pillars = [
    '- OpenRouter Free Text Model: Thai lyric drafts, structured song fields, and Suno-ready tags.',
    '- Tactile Skeuomorphic Studio Interface: High-contrast console UX with physical rivets, LCD panels, and real-time audio monitor.',
    '- Multi-Mode Songwriting Engine: Create New Song, Fine-Tune & Re-Tune Existing Lyrics, Complete Incomplete Fragments.',
    '- Hybrid Persistence & Google Workspace Sync: Cloud Firestore synchronization + 1-click Google Drive, Docs & Calendar export.'
  ];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(50, 65, 60);
  let py = y + 10.5;
  pillars.forEach(p => {
    doc.text(p, margin + 4, py);
    py += 5;
  });
  y += 37;

  // Section 2: High-Level Architecture Topology
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 45, 35);
  doc.text('2. HIGH-LEVEL SYSTEM TOPOLOGY', margin, y);
  doc.line(margin, y + 1.5, margin + 70, y + 1.5);
  y += 7;

  // Draw Topology ASCII/Diagram Box
  doc.setFillColor(18, 30, 25);
  doc.roundedRect(margin, y, contentWidth, 80, 2, 2, 'F');

  doc.setFont('courier', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(229, 195, 130);
  const topologyLines = [
    "+---------------------------------------------------------------------------------------+",
    "|                       CLIENT TIER: REACT 19 SPA (VITE + TAILWIND CSS)                |",
    "|   [Tactile Console UI]  <-->  [Web Audio Preview Synth]  <-->  [Firebase Auth / GSI] |",
    "+---------------------------------------+-----------------------------------------------+",
    "                                        | HTTPS / REST / Web SDK",
    "                                        v",
    "+---------------------------------------------------------------------------------------+",
    "|                  CLIENT-SIDE MODEL REQUEST (OPENROUTER API)                          |",
    "|   [Selected Free Text Model]    [JSON Response Parsing]       [Suno Prompt Gen]      |",
    "|   - Thai Lyric Drafts      - Song Structure       - Section & Vocal Tags             |",
    "+---------------------------------------+-----------------------------------------------+",
    "                                        | HTTPS / OpenAI-compatible API",
    "            +---------------------------+---------------------------+",
    "            v                                                       v",
    "+-----------------------+   +-----------------------+   +-------------------------------+",
    "|  CLOUD FIRESTORE DB   |   |   GOOGLE WORKSPACE    |   |           SUNO AI             |",
    "|  - User Songs Library |   |  - Google Docs API    |   |  - Suno.com One-Click Prompt  |",
    "|  - Multi-Genre State  |   |  - Google Drive Upload|   |  - Style & Exclude Tagging    |",
    "|  - Production History |   |  - Google Calendar    |   |  - Section Markers [Verse/Ch] |",
    "+-----------------------+   +-----------------------+   +-------------------------------+"
  ];
  let topoY = y + 4.5;
  topologyLines.forEach(l => {
    doc.text(l, margin + 2.5, topoY);
    topoY += 3.4;
  });

  drawFooter(1);

  // ==========================================
  // PAGE 2: ARCHITECTURAL LAYERS & PIPELINES
  // ==========================================
  doc.addPage();
  drawHeader(2);

  y = 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 45, 35);
  doc.text('3. COMPREHENSIVE ARCHITECTURAL LAYERS', margin, y);
  doc.setDrawColor(216, 173, 99);
  doc.setLineWidth(0.4);
  doc.line(margin, y + 1.5, margin + 90, y + 1.5);
  y += 8;

  const layers = [
    {
      title: 'Layer 1: Presentation & Tactile Skeuomorphic Interface',
      tech: 'React 19, Tailwind CSS v4, Motion 12, Lucide Icons, Custom Skeuomorphic System',
      desc: 'Renders an authentic hardware recording console with inset panels, brushed metal faceplates, brass screw rivets, illuminated push-buttons, and high-contrast LCD typography. Eliminates generic AI tropes through rigorous contrast-ratio engineering and tactile physical feedback states.'
    },
    {
      title: 'Layer 2: State Orchestration & Multi-Mode Input Engine',
      tech: 'TypeScript, React Hooks, Centralized SongInput Model, Deduplicated Tag Parser',
      desc: 'Controls song creation across 3 operational states: "create" (full thematic songwriting), "tune" (polishing rhythm, syllables, and rhymes), and "complete" (extending fragments). Manages unique-scoped multi-genre blending (e.g. T-Pop + Isan Indie) with zero key-collision redundancy.'
    },
    {
      title: 'Layer 3: OpenRouter Free Model & Suno Prompt Engine',
      tech: 'OpenRouter Chat Completions API, Free Text Models, Client-Side JSON Parsing',
      desc: 'Sends user-supplied concepts to the selected free text model from the browser. The client parses the model response into lyric, style prompt, vocal settings, and analysis fields; Thai poetic quality depends on the selected model and its availability.'
    },
    {
      title: 'Layer 4: Suno Audio Downloader & Real-Time Audio Engine',
      tech: 'Suno CDN, Web Audio API (AudioContext), 16-bit PCM WAV Transcoder, GainNode Envelopes',
      desc: 'Connects directly to Suno CDN for instant audio stream retrieval via song ID or share URL. Features an integrated mini audio player with progress scrubbing and waveform visualization, alongside dual export pipelines: direct MP3 stream extraction and native client-side 16-bit 44.1kHz Stereo WAV PCM transcoding.'
    },
    {
      title: 'Layer 5: Cloud Persistence & User Authentication',
      tech: 'Firebase Auth (Google OAuth 2.0 popup / redirect), Cloud Firestore, LocalStorage',
      desc: 'Provides seamless cloud backup of song drafts, audio prompts, and generation history under users/{userId}/songs. Features automatic synchronization upon sign-in with silent offline-first LocalStorage fallback.'
    },
    {
      title: 'Layer 6: Google Workspace Productivity Ecosystem',
      tech: 'Google Identity Services (GSI), Google Docs v1, Google Drive v3, Google Calendar v3',
      desc: 'Direct OAuth-authenticated export to user Workspace accounts: creates formatted Google Docs lyric manuscripts with chords and Suno tags, uploads TXT packages to Google Drive, and schedules song recording sessions on Google Calendar.'
    }
  ];

  layers.forEach((l, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 245 : 240, idx % 2 === 0 ? 248 : 244, idx % 2 === 0 ? 246 : 242);
    doc.setDrawColor(200, 215, 210);
    doc.setLineWidth(0.2);
    doc.roundedRect(margin, y, contentWidth, 31, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(18, 48, 38);
    doc.text(l.title, margin + 3.5, y + 5.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(180, 130, 45);
    doc.text(`Tech Stack: ${l.tech}`, margin + 3.5, y + 10.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(50, 65, 60);
    const descLines = doc.splitTextToSize(l.desc, contentWidth - 7);
    doc.text(descLines, margin + 3.5, y + 15.5);

    y += 35;
  });

  drawFooter(2);

  // ==========================================
  // PAGE 3: DATA FLOW, SCHEMAS & SECURITY
  // ==========================================
  doc.addPage();
  drawHeader(3);

  y = 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 45, 35);
  doc.text('4. DATA FLOW & GENERATION SEQUENCE', margin, y);
  doc.setDrawColor(216, 173, 99);
  doc.setLineWidth(0.4);
  doc.line(margin, y + 1.5, margin + 85, y + 1.5);
  y += 8;

  const sequenceSteps = [
    'Step 1 (Input Aggregation): User configures Theme, Mode, Genres, Moods, Sliders (Weirdness/Influence), and Artist Style.',
    'Step 2 (Prompt Formulation): The browser builds instructions for the selected writing mode, Thai lyric rules, and Suno tags.',
    'Step 3 (AI Inference): The browser calls the selected free text model through OpenRouter and parses its JSON response.',
    'Step 4 (UI Hydration): LyricDisplay formats lyrics with interactive tabs (All, Lyrics Only, Suno Prompt) and copy shortcuts.',
    'Step 5 (Multi-Destination Export): 1-click execution to Suno.com, Google Docs, Drive TXT, Calendar, or local .txt download.',
    'Step 6 (Dual-Tier Persistence): Local state instantly updates, followed by asynchronous commit to Cloud Firestore (if authenticated).'
  ];

  doc.setFillColor(242, 246, 244);
  doc.roundedRect(margin, y, contentWidth, 38, 2, 2, 'F');
  doc.setDrawColor(180, 205, 195);
  doc.roundedRect(margin, y, contentWidth, 38, 2, 2, 'D');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(40, 55, 50);
  let sqY = y + 5.5;
  sequenceSteps.forEach(st => {
    doc.text(st, margin + 4, sqY);
    sqY += 5.2;
  });
  y += 44;

  // Section 5: Data Schemas
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 45, 35);
  doc.text('5. CORE DATA MODELS & DATABASE SCHEMAS', margin, y);
  doc.line(margin, y + 1.5, margin + 85, y + 1.5);
  y += 8;

  // Schema box
  doc.setFillColor(20, 30, 25);
  doc.roundedRect(margin, y, contentWidth, 69, 2, 2, 'F');

  doc.setFont('courier', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(229, 195, 130);
  const codeLines = [
    "// 1. Core SongInput Interface",
    "interface SongInput {",
    "  title?: string;  artist: string;  genre: Genre;  moods: string[];",
    "  length: '2-3 min' | '3-4 min' | '4-5 min';  theme: string;",
    "  language: 'Thai Only' | 'Thai + English' | 'Thai + Isan' | 'Isan Folk';",
    "  keywords: string[];  mode: 'create' | 'tune' | 'complete';",
    "  vocalGender?: 'Male' | 'Female' | 'Duet' | 'Auto';",
    "  weirdness?: number;  styleInfluence?: number;",
    "}",
    "",
    "// 2. Generated Lyric Result & Firestore Document Schema",
    "interface GeneratedLyric {",
    "  id: string;  title: string;  stylePrompt: string;  excludeStyles: string;",
    "  vocalGender: string;  weirdness: number;  styleInfluence: number;",
    "  content: string;  timestamp: number;  input: SongInput;",
    "}",
    "",
    "// 3. Firestore Path Hierarchy",
    "/users/{userId}/songs/{songId} -> Document of GeneratedLyric"
  ];
  let codeY = y + 4.5;
  codeLines.forEach(cl => {
    doc.text(cl, margin + 3, codeY);
    codeY += 3.0;
  });
  y += 75;

  // Section 6: Security & Compliance
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 45, 35);
  doc.text('6. SECURITY, OAUTH & INFRASTRUCTURE SPECIFICATIONS', margin, y);
  doc.line(margin, y + 1.5, margin + 110, y + 1.5);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(45, 60, 55);
  const secPoints = [
    '- API Key Handling: OpenRouter key stays in the current browser tab session and is sent directly from the browser; do not use a shared device.',
    '- OAuth 2.0 Least Privilege: Scopes restricted exclusively to user-initiated files (drive.file, documents, calendar.events).',
    '- Firestore Security Rules: Strict user-level isolation (request.auth.uid == userId) enforcing write/read ownership.',
    '- Hosting & Access: GitLab Pages serves static files only; the PIN screen is a convenience lock, not server-side authentication.',
  ];
  secPoints.forEach(sp => {
    const lines = doc.splitTextToSize(sp, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 4.2 + 1;
  });

  drawFooter(3);

  // Ensure public directory exists
  const publicDir = path.join(process.cwd(), 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const outputPath = path.join(publicDir, 'ZERODAY_AI_MUSIC_ARCHITECTURE.pdf');
  const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
  fs.writeFileSync(outputPath, pdfBuffer);
  console.log('PDF successfully created at:', outputPath, 'Size:', pdfBuffer.length, 'bytes');
}

generatePdf();
