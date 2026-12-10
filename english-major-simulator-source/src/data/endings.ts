import { EndingInfo, PlayerStats } from '@/types/game';

export const ENDINGS: Record<string, EndingInfo> = {
  gpa_zero: {
    id: 'gpa_zero',
    isVictory: false,
    badgeText: 'ACADEMIC PROBATION · 二一危機',
    title: '白沙湖畔的暑修預約者',
    subtitle: 'GPA 歸零：教授忍痛在成績單上按下 F',
    description: '雖然你過得非常快樂（或睡得很飽），但欠下的文學讀本與英語語音學小考終究要還。學期結束時，系統寄來了親切的「暑修選課通知」。',
    freshmanAdvice: '英語系其實不怕英文底子普通，最怕完全不碰文本！善用讀書會和教授 Office Hour，及格比你想像中容易很多。',
    character: 'system_crash',
  },
  sanity_zero: {
    id: 'sanity_zero',
    isVictory: false,
    badgeText: 'SANITY DEPLETED · 理智蒸發',
    title: '文學院頂樓的吟遊詩人',
    subtitle: '理智歸零：你開始用古英文跟學餐阿姨點滷味',
    description: '連續啃完三本原文小說、又畫了十張句法樹後，你的大腦徹底切換成莎士比亞模式。"To eat or not to eat, that is the lunch question."',
    freshmanAdvice: '讀英語系一定要學會自嘲跟適度放空！把專業當工具而不是枷鎖，適時看個迷因、找同學吐槽，才是長久生存之道。',
    character: 'shakespeare_ghost',
  },
  stamina_zero: {
    id: 'stamina_zero',
    isVictory: false,
    badgeText: 'EXHAUSTION COLLAPSE · 爆肝住院',
    title: '冰美式靜脈注射代言人',
    subtitle: '體力歸零：你的血液裡已經只剩下咖啡因',
    description: '為了趕死線和幫雷包組員擦屁股，你連續三天只睡四小時，終於在期末考前一天光榮倒在圖書館沙發上。',
    freshmanAdvice: '報告不要拖到最後一晚！英文長文與口說都需要清醒的腦袋，提早列大綱、睡飽比硬熬夜有用一百倍。',
    character: 'coffee_spirit',
  },
  social_zero: {
    id: 'social_zero',
    isVictory: false,
    badgeText: 'GROUP PROJECT ORPHAN · 分組幽靈',
    title: '永遠待定中的第 11 組幽靈',
    subtitle: '存在感歸零：分組名單上找不到你的學號',
    description: '因為太常缺席討論或獨來獨往，期末分組報告時所有組別都滿員了，你只好一個人演完《哈姆雷特》五個角色。',
    freshmanAdvice: '英語系有大量小組討論、戲劇和口說互評！主動跟旁邊同學借支筆或聊兩句教授的冷笑話，戰友很快就會出現。',
    character: 'slacker_teammate',
  },
  victory_honor: {
    id: 'victory_honor',
    isVictory: true,
    badgeText: 'SUMMA CUM LAUDE · 英語系卷王',
    title: '全能雙語生存大師',
    subtitle: '順利挺過 16 週，教授問你要不要順便當助教',
    description: '你成功在古希臘悲劇、文學作品精讀、IPA 音標地獄與突發暴雨中保持優雅！不僅 GPA 亮眼，還順便拯救了迷茫的學弟妹。',
    freshmanAdvice: '你完美展現了英語學系的核心能力：閱讀深度、語言分析、跨文化表達與抗壓幽默感！歡迎加入彰師英語系！',
    character: 'freshman_creature',
  },
  victory_allpass: {
    id: 'victory_allpass',
    isVictory: true,
    badgeText: 'ALL PASS LEGEND · 佛系過關傳說',
    title: '低空飛過的學分魔術師',
    subtitle: '第 16 週順利存活，60 分萬歲！',
    description: '雖然過程中有好幾次差點被期末考跟雷包組員送走，但你憑藉著驚人的臨場反應與自嘲幽默，成功拿到所有學分！',
    freshmanAdvice: '你看，連看似混亂的挑戰都能笑著走完！選科系不用要求自己樣樣滿分，敢開口、願意嘗試，你就已經贏過一半焦慮了。',
    character: 'senior_mentor',
  },
};

export function resolveEnding(stats: PlayerStats): EndingInfo {
  if (stats.gpa <= 0) return ENDINGS.gpa_zero;
  if (stats.sanity <= 0) return ENDINGS.sanity_zero;
  if (stats.stamina <= 0) return ENDINGS.stamina_zero;
  if (stats.social <= 0) return ENDINGS.social_zero;

  const avg = (stats.gpa + stats.sanity + stats.stamina + stats.social) / 4;
  if (stats.gpa >= 70 && avg >= 60) {
    return ENDINGS.victory_honor;
  }
  return ENDINGS.victory_allpass;
}
