import type { MessageTable } from '../locale.ts'

export const downloadMessages = {
  'download.windows': { 'zh-CN': 'Windows 下载', 'zh-TW': 'Windows 下載', en: 'Download for Windows', ja: 'Windows 版', ko: 'Windows 다운로드' },
  'download.arm': { 'zh-CN': 'Apple Silicon', 'zh-TW': 'Apple Silicon', en: 'Apple Silicon', ja: 'Apple Silicon', ko: 'Apple Silicon' },
  'download.intel': { 'zh-CN': 'Intel', 'zh-TW': 'Intel', en: 'Intel', ja: 'Intel', ko: 'Intel' },
  'download.alternatives': { 'zh-CN': '{platform} 备用下载渠道', 'zh-TW': '{platform} 備用下載管道', en: 'Alternative {platform} downloads', ja: '{platform} の別のダウンロード先', ko: '{platform} 다른 다운로드 경로' },
  'download.channels': { 'zh-CN': '选择下载渠道', 'zh-TW': '選擇下載管道', en: 'Choose a download source', ja: 'ダウンロード先を選択', ko: '다운로드 경로 선택' },
  'download.recommended': { 'zh-CN': '推荐', 'zh-TW': '推薦', en: 'Recommended', ja: 'おすすめ', ko: '권장' },
  'download.version': { 'zh-CN': '版本 {version}', 'zh-TW': '版本 {version}', en: 'Version {version}', ja: 'バージョン {version}', ko: '버전 {version}' },
  'download.free': { 'zh-CN': '免费下载', 'zh-TW': '免費下載', en: 'Free download', ja: '無料ダウンロード', ko: '무료 다운로드' },
  'download.windowsSupport': { 'zh-CN': 'Windows 10 / 11 · 64 位', 'zh-TW': 'Windows 10 / 11 · 64 位元', en: 'Windows 10 / 11 · 64-bit', ja: 'Windows 10 / 11 · 64 ビット', ko: 'Windows 10 / 11 · 64비트' },
  'download.macSupport': { 'zh-CN': 'macOS · 请按 Mac 芯片选择', 'zh-TW': 'macOS · 請依 Mac 晶片選擇', en: 'macOS · Choose your Mac chip', ja: 'macOS · Mac のチップに合わせて選択', ko: 'macOS · Mac 칩에 맞게 선택하세요' },
  'download.otherSupport': { 'zh-CN': '支持 Windows 与 macOS，选择电脑对应版本', 'zh-TW': '支援 Windows 與 macOS，選擇電腦對應版本', en: 'Available for Windows and macOS. Choose your computer’s version.', ja: 'Windows・macOS 対応。お使いのパソコンのバージョンを選択。', ko: 'Windows와 macOS를 지원합니다. 컴퓨터에 맞는 버전을 선택하세요.' },
  'download.platforms': { 'zh-CN': '选择电脑系统', 'zh-TW': '選擇電腦系統', en: 'Choose your operating system', ja: 'OS を選択', ko: '운영 체제 선택' },
  'download.all': { 'zh-CN': '全部版本', 'zh-TW': '全部版本', en: 'All versions', ja: 'すべて', ko: '전체 버전' },
  'download.unavailable': { 'zh-CN': '暂不可用', 'zh-TW': '暫時無法使用', en: 'Unavailable', ja: '利用できません', ko: '이용 불가' },
  'channel.gitee': { 'zh-CN': '中国大陆 · Gitee', 'zh-TW': '中國大陸 · Gitee', en: 'Mainland China · Gitee', ja: '中国本土 · Gitee', ko: '중국 본토 · Gitee' },
  'channel.gitcode': { 'zh-CN': '中国大陆 · GitCode', 'zh-TW': '中國大陸 · GitCode', en: 'Mainland China · GitCode', ja: '中国本土 · GitCode', ko: '중국 본토 · GitCode' },
  'channel.github': { 'zh-CN': '国际 · GitHub', 'zh-TW': '國際 · GitHub', en: 'International · GitHub', ja: 'グローバル · GitHub', ko: '글로벌 · GitHub' },
  'error.title': { 'zh-CN': '这个下载渠道暂时不可用', 'zh-TW': '此下載管道暫時無法使用', en: 'This download source is unavailable', ja: 'このダウンロード先は現在利用できません', ko: '이 다운로드 경로를 사용할 수 없습니다' },
  'error.description': { 'zh-CN': '请返回下载页，选择另一个渠道。', 'zh-TW': '請返回下載頁，選擇另一個管道。', en: 'Return to the download page and choose another source.', ja: 'ダウンロードページに戻り、別のダウンロード先をお選びください。', ko: '다운로드 페이지로 돌아가 다른 경로를 선택하세요.' },
  'error.back': { 'zh-CN': '返回下载页', 'zh-TW': '返回下載頁', en: 'Back to downloads', ja: 'ダウンロードページに戻る', ko: '다운로드 페이지로 돌아가기' },
} as const satisfies MessageTable
