import React, { useState } from 'react';
import { 
  X, Download, FileText, ExternalLink, Printer, Layers, Sliders, Music, 
  Check, Copy, Sparkles, ChevronRight, BookOpen, Lightbulb, Search,
  Compass, Radio, Disc, Mic2, Heart, Award, CheckCircle2, ArrowRight, Wand2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { copyToClipboard as safeCopy } from '../services/clipboardService';

interface SongwritingLogicModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGenre?: string;
}

interface GenreSpec {
  id: string;
  name: string;
  category: string;
  bpm: string;
  keys: string;
  instrumentation: string;
  vocalStyle: string;
  stylePrompt: string;
  excludePrompt: string;
  concept: string;
  structureTips: string;
}

const ALL_GENRES_REFERENCE: GenreSpec[] = [
  {
    id: 't-pop',
    name: '1. T-Pop & Modern Pop Dance',
    category: 'Pop & Dance',
    bpm: '118 - 128 BPM',
    keys: 'C Major, G Major, F Major, D Major',
    instrumentation: 'Bouncy Synth Bass, Punchy Kick, Bell Synths, Brass Stabs, Polished Modern Drums, Crystalline Mixing',
    vocalStyle: 'สดใส ทะมัดทะแมง เสียงเปิด (Open Throat), เมโลดี้ติดหู ร้องตามง่าย, มีคอรัสซ้อนประสานในท่อนฮุค',
    stylePrompt: 'T-Pop Dance, 125 BPM, bouncy synth bass, energetic brass section, crisp female vocals, catchy chorus drop, crystalline modern production',
    excludePrompt: 'harsh distortion, screaming, dark gothic synth, dry mono vocal, muddy 808, sluggish tempo',
    concept: 'ความรักวัยรุ่นที่สดใส ชวนใจฟู ขี้เล่น มีเสน่ห์ ท่อนฮุคระเบิดพลังบวก ฟังแล้วอยากลุกขึ้นมาเต้น',
    structureTips: 'Intro 4 ห้อง -> Verse 8 ห้อง -> Pre-Chorus 4 ห้อง (เร่งบีต) -> Chorus 8 ห้อง (ฮุคติดหู) -> Outro ดร็อปจังหวะ'
  },
  {
    id: 'luk-thung',
    name: '2. ลูกทุ่งอีสาน & ลูกทุ่งป๊อปสมัยใหม่ (Modern Luk Thung)',
    category: 'Thai & Country',
    bpm: '100 - 120 BPM',
    keys: 'D Minor, A Minor, E Minor, G Major',
    instrumentation: 'พิณไฟฟ้า (Electric Phin), แคน (Khaen), กีตาร์โปร่ง, เบสหนึบ, กลองป๊อปผสมจังหวะโปงลาง',
    vocalStyle: 'ลูกคอและลูกเอื้อนเอกลักษณ์อีสาน น้ำเสียงจริงใจ มีลูกหยอด มีน้ำหนักอารมณ์สูงต่ำชัดเจน',
    stylePrompt: 'Modern Luk Thung Pop, 115 BPM, Isan Phin riffs, Khaen chords, bouncy bass, emotional Thai Isan vocals with natural vibrato, modern festival mix',
    excludePrompt: 'eurodance, dark techno, heavy metal, autotune glitch, western country banjo',
    concept: 'เรื่องราวความรักหนุ่มสาวไกลบ้าน คิดถึงภูมิลำเนา ความจริงใจไร้เล่ห์เหลี่ยม มอบรอยยิ้มและกำลังใจ',
    structureTips: 'เริ่มด้วยเสียงพิณโซโล่เปิดมู้ด -> ร้อง Verse เล่าเรื่องจริงใจ -> Pre-Chorus ส่งอารมณ์ -> Chorus ใส่ไลน์พิณคู่เสียงร้อง'
  },
  {
    id: 'molam-sing',
    name: '3. หมอลำซิ่ง & หมอลำประยุกต์ (Molam Sing & Fusion)',
    category: 'Thai & Country',
    bpm: '135 - 148 BPM',
    keys: 'A Minor, D Minor (บันไดเสียงเพนทาโทนิกอีสาน)',
    instrumentation: 'โซโล่พิณรัวเร็ว, แคนสับคอร์ด, กลองยาว, คองก้า, เครื่องเป่าทองเหลืองสด, เบสสแล็ปแน่น',
    vocalStyle: 'ลำซิ่งรวดเร็ว ร้องกลอนคมชัด ใช้ลมหายใจกระชับ เสียงพุ่งทะลุเครื่องดนตรี มีท่อนฮัมและเสียงเชียร์หน้าฮ้าน',
    stylePrompt: 'Molam Sing, 142 BPM, lightning fast Phin solo, driving Khaen rhythm, powerful female vocals with rapid Isan lyrics, high energy live percussion',
    excludePrompt: 'slow ballad, acoustic lofi, ambient chill, sad crying vocal, muffled snare',
    concept: 'ความมันส์ระดับเวทีใหญ่หน้าฮ้าน ลายดนตรีดุดัน สนุกสนาน ลืมความเหน็ดเหนื่อยในชีวิต',
    structureTips: 'ใส่ท่อน [Phin Solo] สลับกับท่อนลำเร็ว [Molam Verse] และท่อนดร็อปเสียงกลองยาว [Percussion Break]'
  },
  {
    id: 'isan-indie',
    name: '4. อีสานอินดี้โฟล์ก (Isan Indie Folk)',
    category: 'Thai & Country',
    bpm: '85 - 95 BPM',
    keys: 'G Major, C Major, E Minor',
    instrumentation: 'กีตาร์โปร่งเกาสาย (Fingerstyle), พิณโปร่งคลอเบาๆ, คาฮอน, ดับเบิลเบส, แคนทุ้มลึก',
    vocalStyle: 'เสียงธรรมชาติ ไม่ปรุงแต่ง สำเนียงอีสานนุ่มลึก ถ่ายทอดความรู้สึกจากก้นบึ้งหัวใจ',
    stylePrompt: 'Isan Indie Folk, 90 BPM, fingerstyle acoustic guitar, subtle acoustic Phin, honest raw male vocal, storytelling vibe, warm Isan country sound',
    excludePrompt: 'electronic synth, autotune, heavy drums, party shouting, aggressive distortion',
    concept: 'ความรักที่เรียบง่าย ปรัชญาชีวิตบ้านนา ความเหงาและความคิดถึงในค่ำคืนที่เงียบสงบ',
    structureTips: 'เน้นความโปร่งของดนตรี ให้เสียงร้องเด่นชัด ไม่ซ้อนเครื่องดนตรีรกเกินไป จบด้วยเสียงกีตาร์แผ่วเบา'
  },
  {
    id: 'phuea-chiwit',
    name: '5. เพลงเพื่อชีวิต & โฟล์คร็อค (Phleng Phuea Chiwit)',
    category: 'Folk & Rock',
    bpm: '82 - 105 BPM',
    keys: 'E Minor, A Minor, D Major, G Major',
    instrumentation: 'กีตาร์โปร่งสายสตีล, เมาท์ออร์แกน (Harmonica), กีตาร์ไฟฟ้าบลูส์, เบสเดินสาย, กลองจังหวะหนักแน่น',
    vocalStyle: 'เสียงทุ้มแหบเสน่ห์ (Gravely/Raspy) หนักแน่น สื่ออารมณ์สู้ชีวิตและสัจธรรมโลกอย่างตรงไปตรงมา',
    stylePrompt: 'Phleng Phuea Chiwit, 88 BPM, acoustic guitar strumming, bluesy harmonica solo, gritty warm male vocals, driving drum beat, heartfelt social storytelling',
    excludePrompt: 'bubblegum pop, trap beat, hyperpop, cute baby voice, dance synths',
    concept: 'การต่อสู้เพื่อความฝันและครอบครัว ความผูกพันของมิตรสหาย การมองเห็นความหวังท่ามกลางพายุชีวิต',
    structureTips: 'ขึ้นท่อนฮาร์โมนิกา [Harmonica Intro] -> Verse เล่าภาพความจริง -> Chorus พลังเสียงกังวาน ปลุกใจ'
  },
  {
    id: 'r-and-b',
    name: '6. Thai Neo-Soul & R&B Ballad',
    category: 'R&B & Soul',
    bpm: '72 - 88 BPM',
    keys: 'Eb Major 7, Db Major 7, Ab Major, F Minor 7',
    instrumentation: 'Rhodes Electric Piano, Deep Sub-Bass, Rimshot Snare, กีตาร์แจ๊สเสียงอุ่น, คอรัสแอมเบียนต์',
    vocalStyle: 'เสียงร้องนุ่มละมุน (Silky Smooth) เทคนิค Falsetto, Vocal Runs, ลูกคอหลบเสียง, ไดนามิกละเมียดละไม',
    stylePrompt: 'Thai Neo-Soul, 82 BPM, rhodes keyboard chords, fingerpicked electric bass, rimshot drums, silky smooth male vocal falsetto, relaxed midnight romantic mood',
    excludePrompt: 'loud rock drums, screaming, fast rap flow, EDM saw drops, acoustic folk banjo',
    concept: 'ความรักโรแมนติกยามค่ำคืน ความโหยหาที่อบอุ่น คำสารภาพรักที่ซื่อตรงและเย้ายวนใจ',
    structureTips: 'จังหวะเน้น Half-Time Groove, ให้สเปซว่างในแต่ละท่อนเพื่อโชว์ลูกคอและลมหายใจของนักร้อง'
  },
  {
    id: 'city-pop',
    name: '7. 80s City Pop & Retro Midnight',
    category: 'Pop & Dance',
    bpm: '114 - 124 BPM',
    keys: 'F Major, Bb Major, D Minor 7, G Minor 7',
    instrumentation: 'Slap Bass สับมันส์ๆ, กีตาร์คอรัสฟังก์, ซินธ์ Yamaha DX7, แตรบราสทองเหลืองแทรกจังหวะ',
    vocalStyle: 'เสียงร้องหวานใส สไตล์ยุค 80s ทรงเสน่ห์ มีความพริ้วไหว กลิ่นอายโตเกียว/กรุงเทพฯ ยามราตรี',
    stylePrompt: '80s Thai City Pop, 118 BPM, slapping funk bass, chorus guitar, brass stabs, sparkling synth solo, nostalgic female vocal, Japanese city pop influence',
    excludePrompt: 'modern trap 808, autotune distortion, gothic metal, country acoustic, muddy mix',
    concept: 'การขับรถเลียบริมทางด่วนใต้แสงนีออน ความทรงจำแห่งวันวาน ความรักที่เปล่งประกายและชวนฝัน',
    structureTips: 'มีท่อนอินโทรดนตรีติดหู [Groovy Bass Intro] -> Verse จังหวะโยก -> Chorus มีเครื่องเป่าประสาน'
  },
  {
    id: 'hip-hop-trap',
    name: '8. Thai Hip-Hop, Boom Bap & Trap',
    category: 'Hip-Hop & Urban',
    bpm: '88 - 95 BPM (Boom Bap) / 130 - 145 BPM (Trap)',
    keys: 'F# Minor, C# Minor, D Minor',
    instrumentation: '808 Sub-Bass สไลด์โน้ต, ไฮแฮทรัวเร็ว (Hi-Hat Rolls), สแนร์คมกริบ, เปียโนหม่น, ลูปแซมเปิลแจ๊ส',
    vocalStyle: 'โฟลว์คมชัด (Rhythmic Flow), สัมผัสคำใน-นอกแพรวพราว, ท่อนร้องฮุคติด Auto-Tune นวลๆ ฟังสบาย',
    stylePrompt: 'Thai Melodic Trap, 132 BPM, heavy 808 bass slides, fast hi-hat rolls, atmospheric synth pads, auto-tuned emotional male rap vocals, clear Thai flow',
    excludePrompt: 'acoustic folk, polka, classical orchestra, dry flat drum, muffled vocal',
    concept: 'การก้าวข้ามอุปสรรค เรื่องจริงจากท้องถนน ความทะเยอทะยาน และความซื่อสัตย์ต่อตัวเอง',
    structureTips: 'ท่อน [Verse] เน้นไรม์คำและพันช์ไลน์ -> [Pre-Chorus] ดึงบีทช้าลง -> [Chorus Hook] ร้องเมโลดี้เพราะๆ'
  },
  {
    id: 'rock-alternative',
    name: '9. Thai Alternative Rock & Pop Rock',
    category: 'Rock & Alternative',
    bpm: '125 - 145 BPM',
    keys: 'E Major, A Major, B Minor, D Major',
    instrumentation: 'กีตาร์ไฟฟ้าคู่ (Distortion + Clean), เบสสับหนัก, กลองชุดอคูสติกพลังสูง, แป้นเหยียบโอเวอร์ไดรฟ์',
    vocalStyle: 'พลังเสียงอก (Chest Voice) พุ่งไกล, ท่อนฮุคแผดเสียงอย่างมีมิติ (Belting/Rasp), สื่ออารมณ์ร็อคสะใจ',
    stylePrompt: 'Thai Alternative Rock, 135 BPM, driving electric guitars, punchy bass, energetic drum kit, emotional male rock vocal belting chorus, anthemic stadium sound',
    excludePrompt: 'lofi hiss, bedroom whisper, soft ukulele, synthpop arpeggio, trap hihat',
    concept: 'การปลดปล่อยพลัง ความรักที่ไม่ยอมแพ้ การสู้กับโชคชะตา ท่อนโซโล่กีตาร์ระเบิดอารมณ์',
    structureTips: 'ใส่ท่อน [Guitar Solo] หลัง Verse 2 ก่อนส่งเข้า Bridge เพื่อดันพลังอารมณ์สู่จุดสูงสุด'
  },
  {
    id: 'indie-dreampop',
    name: '10. Indie Folk & Dreampop Shoegaze',
    category: 'Indie & Alternative',
    bpm: '85 - 105 BPM',
    keys: 'D Major, G Major 7, A Major, E Minor',
    instrumentation: 'กีตาร์เสียงเอคโค่ฉ่ำ (Reverb/Delay), คอรัสกีตาร์ฟุ้งๆ, คีย์บอร์ดแอนะล็อก, กลองมัฟเฟิลนุ่มหู',
    vocalStyle: 'เสียงกระซิบเบาๆ (Breathy Whisper), ละมุนละไม มีมิติเสียงลอยอยู่ในอวกาศ (Ethereal)',
    stylePrompt: 'Dream Pop Shoegaze, 98 BPM, shimmering chorus guitars, ambient reverb swells, sweet breathy female vocal, nostalgic melancholic feel, floating soundscape',
    excludePrompt: 'aggressive scream, punchy radio pop, heavy brass, rap flow, loud distorted bass',
    concept: 'ความฝันกลางวัน ความทรงจำที่เลือนราง ฤดูฝนที่อบอวลไปด้วยความคิดถึง บรรยากาศฟุ้งชวนเคลิ้ม',
    structureTips: 'สร้างเลเยอร์เสียง [Ambient Pad Intro] -> การร้องเน้นโทนเสียงโปร่งสบาย ปล่อยให้ดนตรีลอยตัว'
  },
  {
    id: 'jazz-bossa',
    name: '11. Jazz, Bossa Nova & Swing',
    category: 'Jazz & Lounge',
    bpm: '75 - 128 BPM',
    keys: 'F Major 7, Bb Major 7, C Minor 9, G Major 9',
    instrumentation: 'อัพไรท์เบสไม้ (Upright Bass), กีตาร์โปร่งสายไนลอน, แปรงปัดสแนร์ (Brushes), แซกโซโฟนทุ้มหวาน',
    vocalStyle: 'ท่วงทำนองสง่างาม (Velvet/Silky), สวิงจังหวะอย่างผ่อนคลาย, มีสไตล์คลาสสิกลักชัวรี่',
    stylePrompt: 'Bossa Nova, 88 BPM, nylon acoustic guitar bossa rhythm, soft percussion, silky female vocal, warm relaxed Brazilian jazz feel, cafe atmosphere',
    excludePrompt: 'heavy metal, synth bass, autotune, rap verses, aggressive drums',
    concept: 'บรรยากาศบ่ายวันหยุด จิบกาแฟริมหน้าต่าง ความรักที่นุ่มนวลและไม่เร่งรีบ',
    structureTips: 'ใช้คอร์ด 7th และ 9th ที่ให้สีสันเสียงอบอุ่น ท่อนดนตรีเว้นจังหวะหายใจอย่างประณีต'
  },
  {
    id: 'disco-funk',
    name: '12. Disco, Funk & Nu-Disco Groove',
    category: 'Funk & Disco',
    bpm: '118 - 126 BPM',
    keys: 'E Minor 7, A Minor 7, D Minor, G Major',
    instrumentation: 'Four-on-the-Floor Kick, เบสสแล็ปจังหวะหนึบ, สตรริงดิสโก้พริ้วไหว, เครื่องเป่าฮอร์นสับคอร์ด',
    vocalStyle: 'พลังเสียงสดใส มีจังหวะจะโคน ขยี้คำให้กระตุกตามเบส ท่อนคอรัสประสานเสียงแน่น',
    stylePrompt: '70s Disco Funk, 122 BPM, four-on-the-floor kick, slap bass guitar, disco strings, brass stabs, soaring female vocals, infectious party groove',
    excludePrompt: 'melancholic slow, dark ambient, heavy guitar metal, whisper vocal, trap beat',
    concept: 'ค่ำคืนแห่งการเต้นรำ ปลดปล่อยความตึงเครียด แสงไฟวิบวับ และความสุขที่ส่งต่อกัน',
    structureTips: 'เน้นบีตสม่ำเสมอ ท่อนเบรก [Bass & Drum Breakdown] ดึงผู้ฟังให้โยกตามก่อนจุดพลุฮุคสุดท้าย'
  },
  {
    id: 'ballad-orchestra',
    name: '13. Grand Orchestral & Cinematic Ballad',
    category: 'Ballad & Cinematic',
    bpm: '65 - 78 BPM',
    keys: 'Db Major, Bb Minor, C Minor, Eb Major',
    instrumentation: 'แกรนด์เปียโนคอนเสิร์ต, วงเครื่องสายออร์เคสตราเต็มวง (Violins, Celli), เฟรนช์ฮอร์น, กลองทิมปานี',
    vocalStyle: 'ร้องเพลงช้าถ่ายทอดอารมณ์ลึกซึ้ง (Dramatic Tenor / Soprano) ไต่ระดับจากแผ่วเบาสู่พลังเสียงสะเทือนใจ',
    stylePrompt: 'Cinematic Orchestral Drama Ballad, 72 BPM, full string orchestra, French horns, grand piano, intense passionate male vocal, soundtrack epicness',
    excludePrompt: 'cheap midi synth, electronic dance beat, autotune glitch, playful bells',
    concept: 'ความรักที่ยิ่งใหญ่เหนือกาลเวลา การเสียสละ โชคชะตาที่พลิกผัน ดั่งบทเพลงประกอบภาพยนตร์ฟอร์มยักษ์',
    structureTips: 'Intro ด้วยเปียโนเดี่ยว -> Verse ค่อยๆ เติมเชลโล -> Pre-Chorus เครื่องสายเริ่มโหม -> Chorus ระเบิดทั้งวง'
  },
  {
    id: 'electronic-synthwave',
    name: '14. Electronic, Synthwave & EDM',
    category: 'Electronic',
    bpm: '120 - 132 BPM',
    keys: 'A Minor, F Minor, D Minor, C Minor',
    instrumentation: 'Moog Analog Bass, ซินธ์ Supersaw กว้างสะใจ, สแนร์ Gated Reverb ยุค 80s, ไซด์เชนบีบอัดจังหวะ',
    vocalStyle: 'เสียงร้องก้องกังวาน (Reverb Wash), มิติเสียงล้ำยุค มีท่อนสวดร้องหรือตัดคำ (Vocal Chops)',
    stylePrompt: 'Synthwave Night Drive, 118 BPM, analog Moog bassline, arpeggiated synths, electronic gated snare, airy male vocals, 80s neon highway aesthetic',
    excludePrompt: 'acoustic guitar, traditional folk, country fiddle, dry amateur mix, muffled drums',
    concept: 'การขับขี่ทะยานสู่โลกอนาคต แสงนีออนและไซเบอร์สเปซ อะดรีนาลีนที่พลุ่งพล่านยามเที่ยงคืน',
    structureTips: 'จัดโครงสร้าง Build-up -> Drop โดยใช้ตัวกรองเสียง (Filter Sweep) ก่อนดร็อปเสียงเบสหนักๆ'
  },
  {
    id: 'traditional-thai-fusion',
    name: '15. ดนตรีไทยเดิม & ไทยประยุกต์ (Traditional Thai Fusion)',
    category: 'Thai & Classical',
    bpm: '72 - 88 BPM',
    keys: 'ระบบเสียงไทย 7 เสียงเท่ากัน (ประยุกต์บันไดเสียงสากล C / F / G)',
    instrumentation: 'ระนาดเอก, ซออู้, ขลุ่ยเพียงออ, ฉิ่ง, กลองแขก ผสมผสานแอมเบียนต์ซินธ์และเปียโนสมัยใหม่',
    vocalStyle: 'เอื้อนเสภาไทยโบราณ น้ำเสียงนุ่มนวลวิจิตร อักขระ ร / ล ชัดเจน มีเสน่ห์ลึกซึ้งตรึงใจ',
    stylePrompt: 'Traditional Thai Classical Fusion, 76 BPM, Ranat Ek xylophone, Saw U fiddle, modern ambient pads, lyrical classical Thai vocals, royal palace elegance',
    excludePrompt: 'western rock guitar, trap hi-hat, heavy distortion, electronic drop, aggressive yelling',
    concept: 'ความงามทางศิลปวัฒนธรรม วรรณคดี สัจธรรมความไม่เที่ยง ความสงบเย็น และความรักที่บริสุทธิ์',
    structureTips: 'เริ่มด้วยเสียงขลุ่ยหรือระนาดบรรเลงนำ -> เข้าท่อนบทร้องเอื้อนหวาน -> มีท่อนรับส่งเครื่องดนตรีไทย'
  },
  {
    id: 'reggae-ska-latin',
    name: '16. Reggae, Ska & Latin Island Sunshine',
    category: 'World & Fusion',
    bpm: '85 - 130 BPM',
    keys: 'C Major, G Major, A Minor, D Minor',
    instrumentation: 'กีตาร์กดยก (Offbeat Guitar Skank), เบสเดินนุ่ม (Walking Bass), ออร์แกนฟองสบู่ (Bubble Organ), คองก้า, เครื่องเป่า',
    vocalStyle: 'อารมณ์สบายๆ (Laid-back) ผ่อนคลาย ยิ้มแย้มขณะร้อง มีท่อนฮัมและเสียงเป่าปากชวนเคลิ้ม',
    stylePrompt: 'Reggae Island Vibe, 86 BPM, offbeat guitar skank, bubbling organ, walking bass, laid-back male reggae vocal, tropical sunshine, relaxing beach atmosphere',
    excludePrompt: 'dark gloomy metal, angry shouting, heavy electronic bass drop, depressing lyrics',
    concept: 'สายลม แสงแดด ชายหาด ปล่อยวางความเครียดทุกอย่างไว้ข้างหลัง สนุกสนานกับปัจจุบันขณะ',
    structureTips: 'รักษาจังหวะออฟบีตให้มั่นคง ท่อน Solo สลับระหว่างเครื่องเป่าทองเหลืองและกีตาร์โปร่ง'
  }
];

export const SongwritingLogicModal: React.FC<SongwritingLogicModalProps> = ({
  isOpen,
  onClose,
  initialGenre
}) => {
  const [activeTab, setActiveTab] = useState<'blueprint' | 'syllables' | 'sliders' | 'genres' | 'checklist'>('blueprint');
  const [searchGenre, setSearchGenre] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleDownloadPdf = () => {
    const link = document.createElement('a');
    link.href = `${import.meta.env.BASE_URL}ZERODAY_SONGWRITING_LOGIC_AND_GENRE_GUIDE.pdf`;
    link.download = 'ZERODAY_SONGWRITING_LOGIC_AND_GENRE_GUIDE.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleOpenPdfNewTab = () => {
    window.open(`${import.meta.env.BASE_URL}ZERODAY_SONGWRITING_LOGIC_AND_GENRE_GUIDE.pdf`, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  const copyToClipboard = async (text: string, id: string) => {
    await safeCopy(text);
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId(null), 2500);
  };

  const filteredGenres = ALL_GENRES_REFERENCE.filter(g => {
    const matchesSearch = 
      g.name.toLowerCase().includes(searchGenre.toLowerCase()) ||
      g.instrumentation.toLowerCase().includes(searchGenre.toLowerCase()) ||
      g.concept.toLowerCase().includes(searchGenre.toLowerCase()) ||
      g.stylePrompt.toLowerCase().includes(searchGenre.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || g.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'Pop & Dance', 'Thai & Country', 'Folk & Rock', 'R&B & Soul', 'Hip-Hop & Urban', 'Rock & Alternative', 'Indie & Alternative', 'Jazz & Lounge', 'Funk & Disco', 'Ballad & Cinematic', 'Electronic', 'Thai & Classical', 'World & Fusion'];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        className="skeuo-card-gold w-full max-w-5xl p-4 sm:p-6 space-y-4 shadow-2xl my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header with Title and PDF Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#3b321c] pb-3.5 flex-none">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl skeuo-btn-gold text-[#1a1205] flex items-center justify-center shadow-lg shrink-0">
              <BookOpen size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black text-white tracking-wide">
                  ลอจิกการแต่งเพลง & ฐานข้อมูลอ้างอิงทุกแนวเพลง
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full skeuo-btn-dark text-[#e5c382] border border-[#d8ad63]/40">
                  PDF 101 KB (Rev 3.8)
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#102a20] text-[#74c69d] border border-[#1e4838]">
                  50% 50% Balance
                </span>
              </div>
              <p className="text-xs text-[#8cb8a6]">
                ZERODAY AI MUSIC DISIND — คู่มือคณิตศาสตร์โครงสร้างเพลง กฎวรรณยุกต์ และสเปก 16 หมวดแนวเพลง
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Download PDF Button */}
            <button
              onClick={handleDownloadPdf}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold skeuo-btn-gold text-[#1a1205] flex items-center gap-1.5 transition cursor-pointer shadow hover:scale-102"
              title="ดาวน์โหลดไฟล์ PDF คู่มือลอจิกแต่งเพลงทุกแนว"
            >
              {downloadSuccess ? <Check size={14} className="text-green-900" /> : <Download size={14} />}
              <span>{downloadSuccess ? 'ดาวน์โหลดแล้ว!' : 'ดาวน์โหลด PDF'}</span>
            </button>

            {/* View PDF in New Tab */}
            <button
              onClick={handleOpenPdfNewTab}
              className="p-1.5 rounded-xl text-xs skeuo-btn-dark text-[#c7ded4] hover:text-white flex items-center gap-1 transition cursor-pointer"
              title="เปิดดู PDF ในแท็บใหม่"
            >
              <ExternalLink size={16} />
            </button>

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="p-1.5 rounded-xl text-xs skeuo-btn-dark text-[#c7ded4] hover:text-white flex items-center gap-1 transition cursor-pointer"
              title="พิมพ์เอกสาร / บันทึกเป็น PDF"
            >
              <Printer size={16} />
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

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#204a3b] text-xs flex-none custom-scrollbar">
          <button
            onClick={() => setActiveTab('blueprint')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
              activeTab === 'blueprint' 
                ? 'skeuo-btn-gold text-[#1a1205]' 
                : 'skeuo-btn-dark text-[#8cb8a6] hover:text-white'
            }`}
          >
            <Layers size={13} />
            <span>1. ลอจิก & โครงสร้าง 8 ท่อน</span>
          </button>

          <button
            onClick={() => setActiveTab('syllables')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
              activeTab === 'syllables' 
                ? 'skeuo-btn-gold text-[#1a1205]' 
                : 'skeuo-btn-dark text-[#8cb8a6] hover:text-white'
            }`}
          >
            <Music size={13} />
            <span>2. การเกลี่ยพยางค์ & วรรณยุกต์</span>
          </button>

          <button
            onClick={() => setActiveTab('sliders')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
              activeTab === 'sliders' 
                ? 'skeuo-btn-gold text-[#1a1205]' 
                : 'skeuo-btn-dark text-[#8cb8a6] hover:text-white'
            }`}
          >
            <Sliders size={13} />
            <span>3. สัดส่วนสมดุล 50% 50%</span>
          </button>

          <button
            onClick={() => setActiveTab('genres')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
              activeTab === 'genres' 
                ? 'skeuo-btn-gold text-[#1a1205]' 
                : 'skeuo-btn-dark text-[#8cb8a6] hover:text-white'
            }`}
          >
            <Disc size={13} />
            <span>4. ข้อมูลอ้างอิงทุกแนวเพลง (16 หมวด)</span>
          </button>

          <button
            onClick={() => setActiveTab('checklist')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
              activeTab === 'checklist' 
                ? 'skeuo-btn-gold text-[#1a1205]' 
                : 'skeuo-btn-dark text-[#8cb8a6] hover:text-white'
            }`}
          >
            <CheckCircle2 size={13} />
            <span>5. เช็กลิสต์ & แท็กคำสั่ง</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-4 min-h-[360px] text-xs">
          
          {/* TAB 1: BLUEPRINT */}
          {activeTab === 'blueprint' && (
            <div className="space-y-4">
              <div className="skeuo-inset p-4 rounded-xl space-y-2 border border-[#1e4838]">
                <h4 className="text-sm font-bold text-[#e5c382] flex items-center gap-2">
                  <Layers size={16} />
                  <span>พิมพ์เขียวโครงสร้างเพลงฮิตสากล 8 ท่อน (Universal 8-Part Hit Architecture)</span>
                </h4>
                <p className="text-[#a7d3c0] leading-relaxed">
                  เพลงฮิตระดับเชิงพาณิชย์ไม่ได้แต่งขึ้นมาแบบสุ่ม แต่มีคณิตศาสตร์ทางดนตรีที่กำกับลำดับความตึงเครียด (Tension) 
                  และการผ่อนคลาย (Release) เพื่อให้สมองของผู้ฟังหลั่งโดปามีนในจังหวะที่แม่นยำที่สุด
                </p>
              </div>

              {/* 2 DISTINCT GENERATION MODES EXPLANATION */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#0a1c15] border border-[#275947] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                      <Sparkles size={14} className="text-[#e5c382]" />
                      <span>1. โหมดแต่งใหม่ (แต่งใหม่ทั้งหมด 100%)</span>
                    </span>
                    <span className="text-[10px] text-[#e5c382] font-mono bg-[#1a170c] px-2 py-0.5 rounded border border-[#d8ad63]/40">
                      Clean Slate
                    </span>
                  </div>
                  <p className="text-[11px] text-[#cde0d7] leading-relaxed">
                    ระบบจะสร้างสรรค์เนื้อเพลงใหม่จากศูนย์ 100% ตามธีม อารมณ์ และแนวเพลงที่ผู้ใช้เลือก โดยไม่นำเนื้อเพลงเก่าหรือร่างเดิมมาปะปน จัดโครงสร้างเพลงครบ 8 ท่อนมาตรฐานอย่างสมบูรณ์แบบ
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#191a0d] border border-[#d8ad63]/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                      <Wand2 size={14} className="text-[#e5c382]" />
                      <span>2. โหมดจูนเนื้อเพลงเดิม (ปรับเฉพาะส่วนที่สั่งแก้เท่านั้น)</span>
                    </span>
                    <span className="text-[10px] text-[#74c69d] font-mono bg-[#0c2419] px-2 py-0.5 rounded border border-[#1e4838]">
                      Surgical Precision
                    </span>
                  </div>
                  <p className="text-[11px] text-[#cde0d7] leading-relaxed">
                    กฎเหล็ก: <strong>ล็อคท่อนและคำร้องเดิมที่ไม่ได้สั่งแก้ไว้ 100% เหมือนเดิมเป๊ะ</strong> และแก้ไขเฉพาะท่อนหรือจุดที่ผู้ใช้สั่งเท่านั้น (เช่น สั่งแก้ฮุค ก็แก้เฉพาะฮุค ส่วน Verse 1, Verse 2, Bridge คงเดิมทุกถ้อยคำ)
                  </p>
                </div>
              </div>

              {/* Visual Flow diagram */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="skeuo-card p-2.5 rounded-xl border border-[#275947]">
                  <span className="text-[10px] text-[#8cb8a6] font-mono">ท่อน 1</span>
                  <p className="font-bold text-white text-xs mt-0.5">[Intro]</p>
                  <p className="text-[10px] text-[#e5c382]">4-8 ห้อง (ดนตรีนำ)</p>
                  <p className="text-[9px] text-[#80a897] mt-1">ตรึงความสนใจใน 3 วิแรก</p>
                </div>

                <div className="skeuo-card p-2.5 rounded-xl border border-[#275947]">
                  <span className="text-[10px] text-[#8cb8a6] font-mono">ท่อน 2</span>
                  <p className="font-bold text-white text-xs mt-0.5">[Verse 1]</p>
                  <p className="text-[10px] text-[#e5c382]">8-16 ห้อง (ปูเรื่อง)</p>
                  <p className="text-[9px] text-[#80a897] mt-1">ใคร ทำอะไร ที่ไหน รู้สึกอย่างไร</p>
                </div>

                <div className="skeuo-card p-2.5 rounded-xl border border-[#275947]">
                  <span className="text-[10px] text-[#8cb8a6] font-mono">ท่อน 3</span>
                  <p className="font-bold text-white text-xs mt-0.5">[Pre-Chorus]</p>
                  <p className="text-[10px] text-[#e5c382]">4-8 ห้อง (ส่งอารมณ์)</p>
                  <p className="text-[9px] text-[#80a897] mt-1">คอร์ดไต่ระดับ รวบรัดความตื่นเต้น</p>
                </div>

                <div className="skeuo-card p-2.5 rounded-xl border border-[#d8ad63]/50 bg-[#1f190e]">
                  <span className="text-[10px] text-[#e5c382] font-mono">ท่อน 4 (ไฮไลท์)</span>
                  <p className="font-bold text-[#e5c382] text-xs mt-0.5">[Chorus / Hook]</p>
                  <p className="text-[10px] text-white">8-16 ห้อง (ฮุคหมัดเด็ด)</p>
                  <p className="text-[9px] text-[#faebd0] mt-1">เมโลดี้ร้องตามง่าย สรุปใจความ</p>
                </div>

                <div className="skeuo-card p-2.5 rounded-xl border border-[#275947]">
                  <span className="text-[10px] text-[#8cb8a6] font-mono">ท่อน 5</span>
                  <p className="font-bold text-white text-xs mt-0.5">[Verse 2]</p>
                  <p className="text-[10px] text-[#e5c382]">8-16 ห้อง (ขยายมิติ)</p>
                  <p className="text-[9px] text-[#80a897] mt-1">ลงลึกอารมณ์ คลี่คลายปมnarrative</p>
                </div>

                <div className="skeuo-card p-2.5 rounded-xl border border-[#275947]">
                  <span className="text-[10px] text-[#8cb8a6] font-mono">ท่อน 6</span>
                  <p className="font-bold text-white text-xs mt-0.5">[Bridge]</p>
                  <p className="text-[10px] text-[#e5c382]">4-8 ห้อง (จุดเปลี่ยนคีย์)</p>
                  <p className="text-[9px] text-[#80a897] mt-1">มุมมองใหม่ หรือเสียงหลบสูงสุด</p>
                </div>

                <div className="skeuo-card p-2.5 rounded-xl border border-[#d8ad63]/50 bg-[#1f190e]">
                  <span className="text-[10px] text-[#e5c382] font-mono">ท่อน 7</span>
                  <p className="font-bold text-[#e5c382] text-xs mt-0.5">[Chorus 2 / Climax]</p>
                  <p className="text-[10px] text-white">8-16 ห้อง (พีคสุดขีด)</p>
                  <p className="text-[9px] text-[#faebd0] mt-1">ระเบิดคอรัส + แอดลิบไลน์ร้อง</p>
                </div>

                <div className="skeuo-card p-2.5 rounded-xl border border-[#275947]">
                  <span className="text-[10px] text-[#8cb8a6] font-mono">ท่อน 8</span>
                  <p className="font-bold text-white text-xs mt-0.5">[Outro]</p>
                  <p className="text-[10px] text-[#e5c382]">4-8 ห้อง (ส่งท้าย)</p>
                  <p className="text-[9px] text-[#80a897] mt-1">ผ่อนคลาย ปิดฉากอย่างประทับใจ</p>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="space-y-2">
                <div className="p-3 rounded-xl bg-[#0d211a] border border-[#1f4a3a] space-y-1">
                  <h5 className="font-bold text-white flex items-center justify-between">
                    <span>💡 เคล็ดลับการแต่งท่อน Chorus (The Golden Hook Rule)</span>
                    <span className="text-[#e5c382] text-[10px] font-mono">Memorability Score: 100%</span>
                  </h5>
                  <p className="text-[#cde0d7] leading-relaxed">
                    ชื่อเพลงหรือสารสำคัญต้องปรากฏใน 2 บรรทัดแรกของ Chorus เสมอ หลีกเลี่ยงคำศัพท์ที่ออกเสียงยากหรือมีสระอึกทึก 
                    เลือกใช้คำสระเสียงยาว (อา, อี, อู, โอ) ในโน้ตลากเสียงสูงเพื่อให้เสียงร้องกังวานและติดหูทันทีที่ฟังครั้งแรก
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#0d211a] border border-[#1f4a3a] space-y-1">
                  <h5 className="font-bold text-white flex items-center justify-between">
                    <span>💡 กฎการคั่นจังหวะด้วย [Instrumental Solo]</span>
                    <span className="text-[#52b788] text-[10px] font-mono">Breathing Window</span>
                  </h5>
                  <p className="text-[#cde0d7] leading-relaxed">
                    ระหว่าง Verse 2 และ Bridge หากเป็นเพลงลูกทุ่ง/หมอลำ ให้แทรก <code>[Phin Solo]</code> หรือ <code>[Khaen Solo]</code> 
                    หากเป็นเพลงร็อคให้แทรก <code>[Guitar Solo]</code> เพื่อเปิดสเปซให้ผู้ฟังได้ซึมซับความไพเราะของเครื่องดนตรีก่อนเข้าสู่ท่อนไคลแมกซ์
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SYLLABLES & TONES */}
          {activeTab === 'syllables' && (
            <div className="space-y-4">
              <div className="skeuo-inset p-4 rounded-xl space-y-2 border border-[#1e4838]">
                <h4 className="text-sm font-bold text-[#e5c382] flex items-center gap-2">
                  <Music size={16} />
                  <span>คณิตศาสตร์ห้องดนตรี & กฎวรรณยุกต์ภาษาไทย (Thai Prosody & Metering Math)</span>
                </h4>
                <p className="text-[#a7d3c0] leading-relaxed">
                  ความท้าทายสูงสุดของการแต่งเพลงภาษาไทยด้วย AI คือการ "เกลี่ยพยางค์ไม่ลงห้อง" และ "เสียงวรรณยุกต์เพี้ยนไปจากเมโลดี้" 
                  ZERODAY AI ใช้ชุดลอจิกคณิตศาสตร์ในการแก้ปัญหานี้โดยสมบูรณ์:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Rule 1 */}
                <div className="p-3.5 rounded-xl bg-[#0d211a] border border-[#1f4a3a] space-y-2">
                  <h5 className="font-bold text-[#e5c382] flex items-center gap-1.5">
                    <span>1. กฎจำนวนพยางค์ต่อ 1 ห้อง (5-8 Words Rule)</span>
                  </h5>
                  <p className="text-[#cde0d7] leading-relaxed">
                    ในจังหวะ 4/4 ห้องดนตรีหนึ่งห้องมี 4 บีท จำนวนพยางค์ที่เหมาะสมที่สุดคือ <strong>5 ถึง 8 คำต่อ 1 ห้อง</strong>:
                  </p>
                  <ul className="space-y-1 text-[#8cb8a6] list-disc list-inside">
                    <li><strong className="text-white">&gt; 9 พยางค์:</strong> นักร้อง AI จะรัวลิ้นจนคำเบลอและเสียบีทดนตรี</li>
                    <li><strong className="text-white">&lt; 4 พยางค์:</strong> จังหวะจะลากยาวผิดธรรมชาติ ฟังแล้วยานคาง</li>
                    <li><strong className="text-[#74c69d]">5-8 พยางค์ (สมบูรณ์แบบ):</strong> ตกจังหวะบีท 1 และ 3 ลงตัว พยางค์คมชัด 100%</li>
                  </ul>
                </div>

                {/* Rule 2 */}
                <div className="p-3.5 rounded-xl bg-[#0d211a] border border-[#1f4a3a] space-y-2">
                  <h5 className="font-bold text-[#e5c382] flex items-center gap-1.5">
                    <span>2. กฎการคุมวรรณยุกต์ไม่ให้เพี้ยน (Tonal Pitch Matching)</span>
                  </h5>
                  <p className="text-[#cde0d7] leading-relaxed">
                    ภาษาไทยเป็นภาษาที่มีวรรณยุกต์ (สามัญ เอก โท ตรี จัตวา) เมโลดี้จึงต้องสอดรับกับเสียงพูด:
                  </p>
                  <ul className="space-y-1 text-[#8cb8a6] list-disc list-inside">
                    <li><strong>โน้ตสูง / เสียงพุ่ง:</strong> ต้องจับคู่กับคำเสียง <em>ตรี หรือ จัตวา</em> (เช่น ฟ้า, รัก, ฉัน, ฝัน)</li>
                    <li><strong>โน้ตต่ำ / เสียงทุ้ม:</strong> ต้องจับคู่กับคำเสียง <em>เอก, โท หรือ สามัญ</em> (เช่น เจ็บ, กอด, คน, ทาง)</li>
                    <li><em>ข้อห้าม:</em> ห้ามนำคำเสียงเอกไปวางบนโน้ตสูงชัน เพราะคำจะเปลี่ยนความหมายและฟังขัดหูทันที</li>
                  </ul>
                </div>

                {/* Rule 3 */}
                <div className="p-3.5 rounded-xl bg-[#0d211a] border border-[#1f4a3a] space-y-2">
                  <h5 className="font-bold text-[#e5c382] flex items-center gap-1.5">
                    <span>3. สัมผัสใน & สัมผัสนอก (Internal & End Rhymes)</span>
                  </h5>
                  <p className="text-[#cde0d7] leading-relaxed">
                    โครงสร้างสัมผัสของเพลงฮิตใช้รูปแบบสากลผสมฉันทลักษณ์ไทย:
                  </p>
                  <ul className="space-y-1 text-[#8cb8a6] list-disc list-inside">
                    <li><strong>AABB:</strong> วรรค 1 สัมผัส วรรค 2, วรรค 3 สัมผัส วรรค 4 (จำง่าย เหมาะกับ T-Pop และฮุค)</li>
                    <li><strong>ABAB:</strong> วรรค 1 สัมผัส วรรค 3, วรรค 2 สัมผัส วรรค 4 (สละสลวย เหมาะกับบัลลาดและเพื่อชีวิต)</li>
                    <li><strong>สัมผัสใน (Internal Rhyme):</strong> คำที่ 3 และ 4 ในวรรคเดียวกันมีเสียงสระเดียวกัน ช่วยให้เพลงลื่นไหลไม่สะดุด</li>
                  </ul>
                </div>

                {/* Rule 4 */}
                <div className="p-3.5 rounded-xl bg-[#0d211a] border border-[#1f4a3a] space-y-2">
                  <h5 className="font-bold text-[#e5c382] flex items-center gap-1.5">
                    <span>4. หน้าต่างการหายใจของเสียงร้อง (Breathing Windows)</span>
                  </h5>
                  <p className="text-[#cde0d7] leading-relaxed">
                    มนุษย์ต้องการอากาศหายใจ AI ก็ต้องการสเปซเช่นกัน:
                  </p>
                  <ul className="space-y-1 text-[#8cb8a6] list-disc list-inside">
                    <li>ทุกๆ 2 บรรทัด ต้องเว้นวรรค 1-2 บีท เพื่อให้นักร้อง AI หยุดหายใจอย่างเป็นธรรมชาติ</li>
                    <li>การเขียนคำร้องติดกันเป็นพรืดโดยไม่มีเครื่องหมายวรรคตอน จะทำให้ AI สร้างเสียงร้องที่เหนื่อยหอบและไร้ชีวิตชีวา</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SLIDERS 50/50 */}
          {activeTab === 'sliders' && (
            <div className="space-y-4">
              <div className="skeuo-inset p-4 rounded-xl space-y-2 border border-[#1e4838]">
                <h4 className="text-sm font-bold text-[#e5c382] flex items-center gap-2">
                  <Sliders size={16} />
                  <span>สัดส่วนสมดุลทองคำ: Weirdness 50% & Style Influence 50%</span>
                </h4>
                <p className="text-[#a7d3c0] leading-relaxed">
                  สำหรับ Suno AI V3.5 และ V4 พารามิเตอร์ทั้งสองตัวนี้คือหัวใจสำคัญที่สุดในการกำหนดคุณภาพเสียงร้อง 
                  ความสมบูรณ์ของเครื่องดนตรี และการสร้างเมโลดี้ที่แปลกใหม่แต่ไม่หลุดคีย์
                </p>
              </div>

              {/* Sliders Visual Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Weirdness 50% Box */}
                <div className="skeuo-card p-4 rounded-xl border border-[#d8ad63]/40 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#204a3b] pb-2">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Sparkles size={14} className="text-[#e5c382]" />
                      <span>Weirdness (ความแปลกใหม่ทางเสียง)</span>
                    </span>
                    <span className="font-mono font-bold text-[#e5c382] text-sm px-2 py-0.5 rounded bg-[#1f190e] border border-[#d8ad63]/50">
                      50% Balance
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="w-full bg-[#0a1812] h-2 rounded-full overflow-hidden border border-[#1f4a3a]">
                      <div className="bg-gradient-to-r from-[#d8ad63] to-[#f4deb3] h-full w-1/2"></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-[#8cb8a6]">
                      <span>0% (ซ้ำซาก น่าเบื่อ)</span>
                      <span className="text-[#e5c382] font-bold">50% (จุดสมดุลสูงสุด)</span>
                      <span>100% (เพี้ยน แตก หลอน)</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-[#cde0d7] leading-relaxed pt-1">
                    <p>• <strong>ถ้าตั้งต่ำเกินไป (&lt; 30%):</strong> เมโลดี้จะเรียบเป็นเส้นตรง คอร์ดซ้ำซาก ไม่มีท่อนฮุกที่น่าจดจำ</p>
                    <p>• <strong>ถ้าตั้งสูงเกินไป (&gt; 75%):</strong> เสียงร้องจะลื่นไหลเพี้ยน หลุดสเกล หรือมีเสียงกรีดร้องผิดธรรมชาติ</p>
                    <p>• <strong>ค่ามาตรฐาน 50%:</strong> สร้างสรรค์โน้ตคอร์ดส่งที่ไพเราะ หวือหวา มีลูกเล่นทางคอร์ด แต่คุมสเกลเสียงร้องภาษาไทยให้อยู่ในคีย์อย่างสมบูรณ์</p>
                  </div>
                </div>

                {/* Style Influence 50% Box */}
                <div className="skeuo-card p-4 rounded-xl border border-[#52b788]/40 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#204a3b] pb-2">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Radio size={14} className="text-[#52b788]" />
                      <span>Style Influence (อิทธิพลของสไตล์เพลง)</span>
                    </span>
                    <span className="font-mono font-bold text-[#52b788] text-sm px-2 py-0.5 rounded bg-[#091f16] border border-[#52b788]/50">
                      50% Balance
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="w-full bg-[#0a1812] h-2 rounded-full overflow-hidden border border-[#1f4a3a]">
                      <div className="bg-gradient-to-r from-[#2d6a4f] to-[#74c69d] h-full w-1/2"></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-[#8cb8a6]">
                      <span>0% (AI ไม่ฟังพรอมต์)</span>
                      <span className="text-[#52b788] font-bold">50% (จุดสมดุลสูงสุด)</span>
                      <span>100% (แข็งกระด้าง แบนราบ)</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-[#cde0d7] leading-relaxed pt-1">
                    <p>• <strong>ถ้าตั้งต่ำเกินไป (&lt; 30%):</strong> AI ละเลยคำสั่งเครื่องดนตรี เช่น สั่งพิณแคนแต่กลับได้กีตาร์ไฟฟ้าฝรั่ง</p>
                    <p>• <strong>ถ้าตั้งสูงเกินไป (&gt; 80%):</strong> เสียงร้องจะถูกบีบอัดจนแข็งเหมือนหุ่นยนต์ ขาดความมีชีวิตชีวาของมนุษย์</p>
                    <p>• <strong>ค่ามาตรฐาน 50%:</strong> ล็อคเครื่องดนตรีประจำแนวเพลง (เช่น แคน, พิณ, 808, Rhodes) ไว้อย่างแม่นยำ พร้อมเปิดพื้นที่ให้นักร้องเอื้อนและหายใจอย่างเป็นธรรมชาติ</p>
                  </div>
                </div>

              </div>

              {/* Summary Banner */}
              <div className="p-3 rounded-xl bg-[#142d22] border border-[#275947] flex items-center justify-between">
                <div>
                  <span className="text-white font-bold block">🌟 สูตร 50% 50% ถูกเซ็ตเป็นค่าเริ่มต้นของระบบ ZERODAY แล้ว</span>
                  <span className="text-[11px] text-[#8cb8a6]">คุณสามารถกดเจนเพลงได้ทันทีโดยไม่ต้องปรับแต่งซ้ำซ้อน</span>
                </div>
                <button
                  onClick={handleDownloadPdf}
                  className="px-3 py-1.5 rounded-lg skeuo-btn-gold text-[#1a1205] font-bold text-[11px] flex items-center gap-1 shrink-0"
                >
                  <Download size={13} />
                  <span>โหลด PDF รายละเอียด</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: ALL GENRES REFERENCE */}
          {activeTab === 'genres' && (
            <div className="space-y-4">
              
              {/* Search & Filter Header */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8cb8a6]" />
                  <input
                    type="text"
                    value={searchGenre}
                    onChange={(e) => setSearchGenre(e.target.value)}
                    placeholder="ค้นหาแนวเพลง, BPM, เครื่องดนตรี, หรือสไตล์พรอมต์..."
                    className="w-full bg-[#0a1a14] border border-[#1f4a3b] rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#d8ad63]"
                  />
                  {searchGenre && (
                    <button
                      onClick={() => setSearchGenre('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8cb8a6] hover:text-white"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1 text-[11px]">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-[#0a1a14] border border-[#1f4a3b] text-[#cde0d7] rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#d8ad63]"
                  >
                    <option value="all">หมวดหมู่ทั้งหมด ({ALL_GENRES_REFERENCE.length} หมวด)</option>
                    {categories.filter(c => c !== 'all').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Genre Cards Grid */}
              <div className="space-y-3">
                {filteredGenres.length === 0 && (
                  <div className="text-center py-10 text-[#8cb8a6] skeuo-inset rounded-xl">
                    ไม่พบแนวเพลงที่ตรงกับคำค้นหา "{searchGenre}"
                  </div>
                )}

                {filteredGenres.map((g) => (
                  <div 
                    key={g.id}
                    className="skeuo-card p-4 rounded-xl border border-[#1f4a3b] hover:border-[#d8ad63]/60 transition space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1b3d30] pb-2.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="text-sm font-bold text-white">{g.name}</h5>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#102a20] text-[#74c69d] border border-[#1e4838]">
                            {g.category}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-[11px] text-[#8cb8a6]">
                          <span>⚡ <strong>BPM:</strong> {g.bpm}</span>
                          <span>🎹 <strong>คีย์เพลง:</strong> {g.keys}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => copyToClipboard(g.stylePrompt, g.id)}
                        className="self-start sm:self-center px-3 py-1.5 rounded-lg text-xs font-bold skeuo-btn-gold text-[#1a1205] flex items-center gap-1.5 transition cursor-pointer shadow hover:scale-102"
                        title="คัดลอก Style Prompt เพื่อนำไปวางใน Suno AI"
                      >
                        {copiedPromptId === g.id ? (
                          <>
                            <Check size={13} className="text-green-900" />
                            <span>คัดลอกพรอมต์แล้ว!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} />
                            <span>คัดลอกสไตล์พรอมต์</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px]">
                      <div className="p-2.5 rounded-lg bg-[#091611] border border-[#193a2c]">
                        <span className="text-[#e5c382] font-bold block mb-1">🎸 เครื่องดนตรี & ซาวด์ดีไซน์:</span>
                        <p className="text-[#cde0d7]">{g.instrumentation}</p>
                      </div>

                      <div className="p-2.5 rounded-lg bg-[#091611] border border-[#193a2c]">
                        <span className="text-[#e5c382] font-bold block mb-1">🎤 เทคนิคเสียงร้อง:</span>
                        <p className="text-[#cde0d7]">{g.vocalStyle}</p>
                      </div>

                      <div className="p-2.5 rounded-lg bg-[#091611] border border-[#193a2c]">
                        <span className="text-[#52b788] font-bold block mb-1">📖 แก่นความคิด & เรื่องราว (Story Concept):</span>
                        <p className="text-[#cde0d7]">{g.concept}</p>
                      </div>

                      <div className="p-2.5 rounded-lg bg-[#091611] border border-[#193a2c]">
                        <span className="text-[#52b788] font-bold block mb-1">📐 เทคนิคการจัดเรียงท่อน:</span>
                        <p className="text-[#cde0d7]">{g.structureTips}</p>
                      </div>
                    </div>

                    {/* Prompts Section */}
                    <div className="space-y-1.5 pt-1">
                      <div className="p-2.5 rounded-lg bg-[#06110d] border border-[#18362a] font-mono text-[10.5px]">
                        <div className="flex justify-between items-center text-[#8cb8a6] mb-1 font-sans text-[10px]">
                          <span className="font-bold text-[#e5c382]">💡 Suno AI Style Prompt:</span>
                          <span>(นำไปวางในช่อง Style of Music)</span>
                        </div>
                        <p className="text-[#faebd0] select-all leading-relaxed">{g.stylePrompt}</p>
                      </div>

                      <div className="p-2 rounded-lg bg-[#06110d] border border-[#18362a] font-mono text-[10px]">
                        <span className="text-[#e57373] font-sans font-bold mr-1.5">🚫 Exclude Styles (สิ่งที่ต้องตัดออก):</span>
                        <span className="text-[#cde0d7] select-all">{g.excludePrompt}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: CHECKLIST & TAGS */}
          {activeTab === 'checklist' && (
            <div className="space-y-4">
              <div className="skeuo-inset p-4 rounded-xl space-y-2 border border-[#1e4838]">
                <h4 className="text-sm font-bold text-[#e5c382] flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  <span>เช็กลิสต์ 10 ข้อสู่เพลงฮิต 100% & สารบัญแท็กวงเล็บ [Bracket Cues]</span>
                </h4>
                <p className="text-[#a7d3c0] leading-relaxed">
                  ตรวจสอบก่อนกดสร้างเพลงบน Suno AI เพื่อให้มั่นใจว่าจะได้ผลงานระดับสตูดิโอในเทคแรก:
                </p>
              </div>

              {/* Bracket Tags Table */}
              <div className="skeuo-card p-4 rounded-xl border border-[#275947] space-y-2.5">
                <h5 className="font-bold text-white text-xs flex items-center gap-1.5">
                  <Award size={14} className="text-[#e5c382]" />
                  <span>สารบัญแท็กวงเล็บสั่งการ AI (Suno Meta-Tags)</span>
                </h5>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                    <code className="text-[#e5c382] font-bold block mb-0.5">[Intro]</code>
                    <span className="text-[#cde0d7]">กำหนดให้ดนตรีขึ้นนำก่อน เพื่อปูมู้ดและคีย์</span>
                  </div>
                  <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                    <code className="text-[#e5c382] font-bold block mb-0.5">[Verse]</code>
                    <span className="text-[#cde0d7]">ท่อนเนื้อร้องบรรยายเรื่องราว พลังเสียงปานกลาง</span>
                  </div>
                  <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                    <code className="text-[#e5c382] font-bold block mb-0.5">[Pre-Chorus / Build]</code>
                    <span className="text-[#cde0d7]">เร่งบีต ดันคอร์ดและอารมณ์ส่งเข้าท่อนฮุค</span>
                  </div>
                  <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                    <code className="text-[#e5c382] font-bold block mb-0.5">[Chorus / Hook]</code>
                    <span className="text-[#cde0d7]">ท่อนฮุคหมัดเด็ด พลังเสียงสูงสุด คอรัสแน่น</span>
                  </div>
                  <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                    <code className="text-[#e5c382] font-bold block mb-0.5">[Phin Solo / Guitar Solo]</code>
                    <span className="text-[#cde0d7]">สั่งให้พักเสียงร้อง แล้วเล่นโซโล่เครื่องดนตรีเดี่ยว</span>
                  </div>
                  <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                    <code className="text-[#e5c382] font-bold block mb-0.5">[Bridge / Breakdown]</code>
                    <span className="text-[#cde0d7]">เปลี่ยนมู้ดดนตรี ดร็อปเสียงกลอง หรือสลับคีย์</span>
                  </div>
                  <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                    <code className="text-[#e5c382] font-bold block mb-0.5">[Vocal Ad-lib]</code>
                    <span className="text-[#cde0d7]">สั่งให้นักร้องร้องลูกเอื้อน หรือใส่ลูกคอเสริม</span>
                  </div>
                  <div className="p-2 rounded bg-[#091510] border border-[#193a2c]">
                    <code className="text-[#e5c382] font-bold block mb-0.5">[Outro / Fade Out]</code>
                    <span className="text-[#cde0d7]">ท่อนส่งท้าย ปิดเพลงอย่างเรียบร้อย ไม่ให้วนลูป</span>
                  </div>
                </div>
              </div>

              {/* 10 Point Checklist */}
              <div className="space-y-2">
                {[
                  { n: '01', title: 'ตั้ง Variety = 0% (Off) & สไลเดอร์ตามแนวเพลง', d: 'กฎเหล็ก Suno v6.1: ปิด Variety (0%) เมื่อใช้ Prompt ละเอียด และตั้ง Weirdness / Style Influence ให้ตรงแนวเพลง (ไม่ฟิกซ์ 50/50)' },
                  { n: '02', title: 'ตรวจแท็ก [...] vs (...) แยกชัดเจน', d: 'ใช้ [...] ขึ้นบรรทัดใหม่สำหรับโครงสร้าง/ดนตรี/การร้อง และใช้ (...) เฉพาะเสียงร้องหรือคอรัสเท่านั้น' },
                  { n: '03', title: 'คุมพยางค์ตาม BPM (5–7 ช้า / 6–8 กลาง-เร็ว)', d: 'ไม่เกิน 9 พยางค์ต่อบรรทัด รักษาความสมมาตรบรรทัดคู่ และเพลงช้า ≤80 BPM ให้ตั้ง Duration: Custom 5:00' },
                  { n: '04', title: 'เลี่ยงกับดักวรรณยุกต์ & ใช้สระเปิดในท่อนพีค', d: 'เลี่ยงคำบาลี-สันสกฤตซ้อนยาวและไม้โทบนโน้ตสูง ใช้สระยาวเปิด (อา, ออ, โอ, แอ, เออ) บนคำพีคของฮุก' },
                  { n: '05', title: 'Melodic Weight + No Verse-Chorus Echo', d: 'วางประโยคฮุกหลักไว้บรรทัดที่ 1 ของ [Chorus] และห้ามสปอยล์คำฮุกใน 2 บรรทัดท้ายของ Verse / Pre-Chorus' },
                  { n: '06', title: 'Style Prompt 7 ชั้น (150–600 ตัวอักษร)', d: 'เอา Primary Genre + Vocal ไว้ใน 60 ตัวอักษรแรก ใช้คำกริยาความสัมพันธ์ของมิกซ์ และใช้ Acoustic Material Pairing สำหรับเครื่องดนตรีไทย' },
                  { n: '07', title: 'Negative Isolation (ห้ามเขียน no/without ใน Style)', d: 'ย้ายสิ่งที่ไม่ต้องการทั้งหมดไปไว้ช่อง Exclude Styles เป็นคำนามล้วน 2–4 รายการเท่านั้น' },
                  { n: '08', title: 'เนื้อเพลง 2 เวอร์ชัน (Publish vs Suno v6.1 System)', d: 'สะกดถูกสำหรับเผยแพร่ และแก้คำอ่านเฉพาะจุดเสี่ยง + จุดหายใจในเวอร์ชันสำหรับ Suno v6.1' },
                  { n: '09', title: 'กฎ "ลบก่อนเพิ่ม" (Energy Arc 1–5)', d: 'Verse โปร่งเก็บแรง (1–2) → Pre-Chorus ไต่ระดับ (3) → Chorus เปิดกว้าง (4) → Bridge เปลี่ยนมุม → Final Chorus พีคสุด (5)' },
                  { n: '10', title: 'เขียน [Chorus] เต็มทุกครั้งและปิดด้วย [End]', d: 'ห้ามย่อ [Repeat Chorus] และปิดท้ายด้วย [Outro] → [Fade Out]/[Final Chord] → [End] เพื่อกันเพลงวนลูปไม่จบ' }
                ].map(item => (
                  <div key={item.n} className="p-2.5 rounded-xl bg-[#0d211a] border border-[#1f4a3a] flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-[#1a382c] text-[#e5c382] font-bold font-mono flex items-center justify-center shrink-0 text-xs">
                      {item.n}
                    </span>
                    <div>
                      <strong className="text-white block text-xs">{item.title}</strong>
                      <span className="text-[11px] text-[#8cb8a6]">{item.d}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#3b321c] flex-none">
          <div className="flex items-center gap-2 text-xs text-[#8cb8a6]">
            <CheckCircle2 size={15} className="text-[#52b788]" />
            <span>เอกสารนี้ถูกรวบรวมเป็นไฟล์ PDF ทางการแล้ว สามารถดาวน์โหลดไปเก็บไว้อ้างอิงได้ตลอดเวลา</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleOpenPdfNewTab}
              className="flex-1 sm:flex-none px-3 py-2 rounded-xl skeuo-btn-dark text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <ExternalLink size={14} />
              <span>เปิดดูไฟล์ PDF</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl skeuo-btn-gold text-[#1a1205] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-lg hover:scale-102"
            >
              <Download size={14} />
              <span>{downloadSuccess ? 'ดาวน์โหลดสำเร็จ!' : 'ดาวน์โหลด PDF (101 KB)'}</span>
            </button>
          </div>
        </div>

      </motion.div>
    </div>
  );
};
