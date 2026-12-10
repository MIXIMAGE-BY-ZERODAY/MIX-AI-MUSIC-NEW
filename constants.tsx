
import React from 'react';

export const ARTIST_STYLES = [
  'Warm Acoustic Male (อบอุ่น นุ่มนวล)',
  'Ethereal Neo-Soul Female (เสียงร้องมีเสน่ห์)',
  'Luk Thung Isan Vocalist (ลูกทุ่งอีสาน / หมอลำทรงพลัง)',
  'Modern Luk Thung Pop (ลูกทุ่งป๊อปสมัยใหม่)',
  '80s City Pop Synthesizer Diva (สดใสยุค 80s)',
  'Gravely Alternative Rocker (เข้ม ดุดัน)',
  'Breathy Bedroom Pop Vocalist (กระซิบ ฟุ้งฝัน)',
  'Melancholic Ballad Tenor (เสียงสูง โศกเศร้า)',
  'Modern Trap Auto-Tuned Rapper (จังหวะแน่น แร็ปจูน)',
  'Groovy Soul & R&B Vocal (ร้องหลบพริ้วไหว)',
  'Sultry Jazz Chanteuse (ทุ้มลึก คลาสสิก)',
  'Indie Folk Acoustic Storyteller (เล่าเรื่องฟังสบาย)',
  'Grand Symphonic Choir & Tenor (ออร์เคสตรา / คลาสสิกทรงพลัง)',
  'Traditional Thai Chant Vocalist (เอื้อนเสภา / เพลงไทยเดิมดั้งเดิม)',
  'Traditional Japanese Min\'yo Vocalist (เสียงร้องญี่ปุ่นดั้งเดิม Min\'yo)',
  'Operatic Dramatic Soprano (โอเปร่าทรงพลัง)',
  'Bossa Nova Gentle Vocalist (บอสซาโนวานุ่มนวล)',
  'Celtic Folk Enchanting Vocal (เสียงร้องสไตล์เคลติกฝันหวาน)'
];

export const GENRES = [
  'Pop', 
  'Symphony & Orchestra (ซิมโฟนี่ / ออร์เคสตรา)', 
  'Traditional Thai (ดนตรีไทยโบราณ / เดิม)', 
  'Traditional Japanese (ดนตรีญี่ปุ่นดั้งเดิม)', 
  'Traditional Chinese (ดนตรีจีนดั้งเดิม)', 
  'Epic Cinematic (มหากาพย์ภาพยนตร์)', 
  'Classical Opera (โอเปร่า / คลาสสิก)', 
  'Luk Thung (ลูกทุ่ง)', 
  'Molam (หมอลำ)', 
  'Isan Indie', 
  'R&B', 
  'Hip-hop', 
  'Synthwave', 
  'Ballad', 
  'Rock', 
  'City Pop', 
  'Electronic', 
  'Jazz', 
  'Soul', 
  'Bossa Nova (บอสซาโนวา)', 
  'Reggae & Ska (เร็กเก้ / สกา)', 
  'Celtic & Folk (เคลติก / โฟล์คสากล)', 
  'Heavy Metal (เฮฟวี่เมทัล)', 
  'Ambient & New Age (แอมเบียนต์ / นิวเอจ)', 
  'Indie', 
  'Lo-fi', 
  'Trap', 
  'Disco', 
  'Acoustic', 
  'Funk', 
  'Dreampop', 
  'Alternative'
];

export const MOODS = [
  // --- Emotional & Sad ---
  'เศร้า (Sad)', 'เหงา (Lonely)', 'อกหัก (Broken Heart)', 'โหยหา (Nostalgic)', 
  'เสียดาย (Regretful)', 'เจ็บปวด (Painful)', 'ตัดพ้อ (Sarcastic)', 'เหงาจับใจ (Deep Loneliness)',
  'หม่นหมอง (Gloomy)', 'ผิดหวัง (Disappointed)', 'ลืมไม่ลง (Unforgettable)', 'อ้างว้าง (Solitary)',
  
  // --- Romantic & Sweet ---
  'รักแรก (First Love)', 'คลั่งรัก (In Love)', 'แอบรัก (Crush)', 'ฝันหวาน (Dreamy)', 
  'อบอุ่น (Warm)', 'ใจฟู (Heart-warming)', 'ห่วงใย (Caring)', 'คิดถึง (Missing You)',
  'โรแมนติก (Romantic)', 'นุ่มนวล (Gentle)', 'พรหมลิขิต (Destiny)',
  
  // --- Energetic & Positive ---
  'มีความหวัง (Hopeful)', 'สนุกสนาน (Energetic)', 'ร่าเริง (Cheerful)', 'ตื่นเต้น (Excited)', 
  'สดใส (Bright)', 'มั่นใจ (Confident)', 'เข้มแข็ง (Strong)', 'เร้าใจ (Thrilling)',
  'ทรงพลัง (Powerful)', 'อิสระ (Free-spirited)',
  
  // --- Vibe & Atmosphere ---
  'สบายๆ (Chill)', 'เซ็กซี่ (Sexy)', 'ลึกลับ (Mysterious)', 'กวนๆ (Playful)', 
  'ปล่อยวาง (Peaceful)', 'เคลิ้ม (Trance)', 'เท่ (Cool)', 'หรูหรา (Elegant)',
  'ล้ำสมัย (Futuristic)', 'วินเทจ (Vintage)', 'มืดมน (Dark)', 'หลอน (Eerie)',
  'ชวนฝัน (Ethereal)', 'ติดหู (Catchy)', 'ฟุ้งซ่าน (Distracted)', 'เหว่ว้า (Desolate)'
];

export const THEME_SUGGESTIONS = [
  'ฝนที่ตกไม่หยุด',
  'โลกคู่ขนาน',
  'เบอร์ที่ไม่มีคนรับ',
  'ร้านกาแฟที่เคยไปบ่อยๆ',
  'ข้อความที่ไม่ได้กดส่ง',
  'ความฝันในตอนกลางวัน',
  'สถานีรถไฟตอนเที่ยงคืน',
  'เงาในกระจก',
  'จดหมายจากอดีต',
  'แสงสุดท้ายของวัน',
  'วงกลมที่ไม่มีจุดจบ',
  'กลิ่นหอมที่คุ้นเคย'
];

export const KEYWORD_SUGGESTIONS: Record<string, string[]> = {
  'Sad': ['น้ำตา', 'เงา', 'จากลา', 'ความทรงจำ', 'เจ็บ', 'คืนที่เหน็บหนาว'],
  'Lonely': ['ดวงดาว', 'ท้องฟ้า', 'โทรศัพท์', 'นาฬิกา', 'เสียงเงียบ', 'รอคอย'],
  'In Love': ['รอยยิ้ม', 'หัวใจ', 'ความสุข', 'พรหมลิขิต', 'โชคดี', 'ตลอดไป'],
};
