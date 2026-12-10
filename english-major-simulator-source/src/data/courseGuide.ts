export type CoursePillarIcon = 'westernLit' | 'introLit' | 'phonetics';

export interface CoursePillar {
  icon: CoursePillarIcon;
  title: string;
  myth: string;
  reality: string;
}

export const COURSE_PILLARS: readonly CoursePillar[] = [
  {
    icon: 'westernLit',
    title: '01. 西洋文學概論 (Introduction to Western Literature)',
    myth: '以為只是聽聽古希臘神話故事、背背劇名和人名？',
    reality:
      '從索福克勒斯的《伊底帕斯王 (Oedipus the King)》與《安蒂岡妮 (Antigone)》等經典悲劇出發，探討命運與自由意志、神法與人法衝突、戲劇反諷 (dramatic irony) 與悲劇缺陷 (hamartia)，奠定西洋文化與深度文本分析的根基。',
  },
  {
    icon: 'introLit',
    title: '02. 文學作品導讀 (Introduction to Literature)',
    myth: '以為都在看浪漫英文小說、背名人佳句？',
    reality:
      '透過精讀英詩、戲劇獨白與現代作品，學習拆解說話者 (speaker)、語氣 (tone)、措辭 (diction)、視角與場景設定 (setting)，培養「批判性閱讀」與「長篇英文申論寫作」能力。',
  },
  {
    icon: 'phonetics',
    title: '03. 英語語音學 (English Phonetics)',
    myth: '以為這堂課只是教你把英文單字唸得像外國人？',
    reality:
      '其實英語語音學像「口腔與聲音的科學」！會系統性學習 IPA 國際音標、發音部位 (bilabial, alveolar, velar)、發音方法 (stop, fricative, nasal)、母音舌位與重音轉寫（甚至連超長單字火山矽肺症也能拆解轉寫！）。',
  },
];

export const TEAM_CREDITS = {
  department: '國立彰化師範大學 · 文學院 · 英語學系 · 第 11 組',
  members:
    '組長：許凱欣 (S1441060) · 組員：連御崴 (S1541003)、施惟翔 (S1541013)、古秉裕 (S1541001)、陳禹州 (S1541033)',
};
