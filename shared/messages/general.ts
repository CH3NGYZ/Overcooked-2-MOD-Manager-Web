import type { MessageTable } from '../locale.ts'

export const generalMessages = {
  'product.name': { 'zh-CN': 'OC2 MOD 管理器', 'zh-TW': 'OC2 MOD 管理器', en: 'OC2 MOD Manager', ja: 'OC2 MOD マネージャー', ko: 'OC2 MOD 매니저' },
  'page.title': { 'zh-CN': 'OC2 MOD 管理器 · 官方下载', 'zh-TW': 'OC2 MOD 管理器 · 官方下載', en: 'OC2 MOD Manager · Official download', ja: 'OC2 MOD マネージャー · 公式ダウンロード', ko: 'OC2 MOD 매니저 · 공식 다운로드' },
  'page.description': { 'zh-CN': '一站式管理《胡闹厨房2》的 MOD、自制地图、多彩名与厨师装扮，支持 Windows 和 macOS。', 'zh-TW': '一站式管理《胡鬧廚房2》的 MOD、自製地圖、彩色名稱與廚師造型，支援 Windows 和 macOS。', en: 'Manage Overcooked! 2 mods, custom maps, colorful names and chef outfits in one place. Available for Windows and macOS.', ja: 'Overcooked! 2 の MOD、カスタムマップ、カラーネーム、シェフの衣装をまとめて管理。Windows・macOS 対応。', ko: 'Overcooked! 2의 MOD, 커스텀 맵, 컬러 닉네임과 셰프 의상을 한곳에서 관리하세요. Windows와 macOS를 지원합니다.' },
  'nav.features': { 'zh-CN': '功能介绍', 'zh-TW': '功能介紹', en: 'Features', ja: '機能', ko: '기능' },
  'nav.download': { 'zh-CN': '下载', 'zh-TW': '下載', en: 'Download', ja: 'ダウンロード', ko: '다운로드' },
  'nav.help': { 'zh-CN': '常见问题', 'zh-TW': '常見問題', en: 'FAQ', ja: 'よくある質問', ko: '자주 묻는 질문' },
  'nav.source': { 'zh-CN': '查看源码', 'zh-TW': '檢視原始碼', en: 'View source', ja: 'ソースを見る', ko: '소스 보기' },
  'nav.language': { 'zh-CN': '网页语言', 'zh-TW': '網頁語言', en: 'Website language', ja: '表示言語', ko: '표시 언어' },
  'nav.skip': { 'zh-CN': '跳转到下载', 'zh-TW': '跳至下載', en: 'Skip to downloads', ja: 'ダウンロードへ移動', ko: '다운로드로 건너뛰기' },
  'nav.skipMain': { 'zh-CN': '跳转到正文', 'zh-TW': '跳至本文', en: 'Skip to main content', ja: '本文へ移動', ko: '본문으로 건너뛰기' },
  'hero.title': { 'zh-CN': '一站式MOD管理，全免费、超便捷', 'zh-TW': '一站式MOD管理，全免費、超便利', en: 'All your mods. All free. All in one.', ja: 'MOD 管理をひとつに。無料で、手軽に。', ko: 'MOD 관리를 한곳에서, 무료로 간편하게' },
  'hero.description': { 'zh-CN': '专为《胡闹厨房2》打造，让每一次联机都轻松开场。', 'zh-TW': '專為《胡鬧廚房2》打造，讓每一次連線都輕鬆開場。', en: 'Made for Overcooked! 2. Less setup, more time cooking together.', ja: 'Overcooked! 2 のために。準備は手軽に、みんなで料理を楽しもう。', ko: 'Overcooked! 2를 위해 만들었습니다. 준비는 간단하게, 함께 요리하는 시간은 더 길게.' },
  'preview.alt': { 'zh-CN': 'OC2 MOD 管理器总览，展示 MOD 框架、自制地图框架及在线和本地内容管理', 'zh-TW': 'OC2 MOD 管理器總覽，顯示 MOD 框架、自製地圖框架及線上與本機內容管理', en: 'OC2 MOD Manager overview with mod and custom map frameworks, online downloads and local content', ja: 'MOD とカスタムマップのフレームワーク、オンライン・ローカルコンテンツを表示した管理画面', ko: 'MOD 및 커스텀 맵 프레임워크, 온라인 다운로드와 로컬 콘텐츠가 표시된 관리 화면' },
  'preview.caption': { 'zh-CN': '从安装到管理，一眼看清。', 'zh-TW': '從安裝到管理，一目了然。', en: 'From installation to your collection. Everything at a glance.', ja: 'インストールから管理まで、ひと目でわかる。', ko: '설치부터 관리까지 한눈에.' },
  'footer.description': { 'zh-CN': '为热爱《胡闹厨房2》的玩家而做。', 'zh-TW': '為熱愛《胡鬧廚房2》的玩家而做。', en: 'Made for people who love Overcooked! 2.', ja: 'Overcooked! 2 を愛するプレイヤーのために。', ko: 'Overcooked! 2를 사랑하는 플레이어를 위해.' },
  'footer.releases': { 'zh-CN': '更新记录', 'zh-TW': '更新紀錄', en: 'Release notes', ja: '更新履歴', ko: '업데이트 내역' },
  'footer.free': { 'zh-CN': '免费使用 · 开源共建', 'zh-TW': '免費使用 · 開源共建', en: 'Free to use. Built in the open.', ja: '無料で使える、オープンソース。', ko: '무료로 사용하는 오픈 소스.' },
} as const satisfies MessageTable
