import type { MessageTable } from '../locale.ts'

export const privacyMessages = {
  'privacy.title': {
    'zh-CN': '隐私政策', 'zh-TW': '隱私權政策', en: 'Privacy policy', ja: 'プライバシーポリシー', ko: '개인정보 처리방침',
  },
  'privacy.pageTitle': {
    'zh-CN': '隐私政策 · OC2 MOD 管理器', 'zh-TW': '隱私權政策 · OC2 MOD 管理器',
    en: 'Privacy policy · OC2 MOD Manager', ja: 'プライバシーポリシー · OC2 MOD マネージャー', ko: '개인정보 처리방침 · OC2 MOD 매니저',
  },
  'privacy.home': {
    'zh-CN': '返回首页', 'zh-TW': '返回首頁', en: 'Back to home', ja: 'ホームに戻る', ko: '홈으로 돌아가기',
  },
  'privacy.skip': {
    'zh-CN': '跳转到隐私政策', 'zh-TW': '跳至隱私權政策', en: 'Skip to privacy policy', ja: 'プライバシーポリシーへ移動', ko: '개인정보 처리방침으로 건너뛰기',
  },
  'privacy.updated': {
    'zh-CN': '最后更新', 'zh-TW': '最後更新', en: 'Last updated', ja: '最終更新日', ko: '최종 수정일',
  },
  'privacy.author': {
    'zh-CN': '作者', 'zh-TW': '作者', en: 'Author', ja: '作者', ko: '개발자',
  },
  'privacy.email': {
    'zh-CN': '联系邮箱', 'zh-TW': '聯絡信箱', en: 'Contact email', ja: '連絡先メール', ko: '연락 이메일',
  },
  'privacy.intro': {
    'zh-CN': '本政策适用于 OC2 MOD 管理器及其官方网站，说明个人文件、本地偏好和网络访问的处理方式。',
    'zh-TW': '本政策適用於 OC2 MOD 管理器及其官方網站，說明個人檔案、本機偏好設定與網路存取的處理方式。',
    en: 'This policy covers OC2 MOD Manager and its official website. It explains how personal files, local preferences and network access are handled.',
    ja: '本ポリシーは OC2 MOD マネージャーと公式サイトに適用され、個人ファイル、ローカル設定、ネットワーク通信の取り扱いを説明します。',
    ko: '이 방침은 OC2 MOD 매니저와 공식 웹사이트에 적용되며, 개인 파일, 로컬 설정 및 네트워크 통신의 처리 방식을 설명합니다.',
  },
  'privacy.promise': {
    'zh-CN': '管理器不会上传任何个人文件，用户主动上传地图的情况除外。',
    'zh-TW': '管理器不會上傳任何個人檔案，使用者主動上傳地圖的情況除外。',
    en: 'The manager does not upload any personal files, except maps that you explicitly choose to upload.',
    ja: 'マネージャーが個人ファイルをアップロードすることはありません。ただし、ユーザーが自ら選択してアップロードするマップは除きます。',
    ko: '매니저는 어떠한 개인 파일도 업로드하지 않습니다. 단, 사용자가 직접 선택하여 업로드하는 맵은 예외입니다.',
  },
  'privacy.files.title': {
    'zh-CN': '个人文件与本地操作', 'zh-TW': '個人檔案與本機操作', en: 'Personal files and local operations', ja: '個人ファイルとローカル操作', ko: '개인 파일 및 로컬 작업',
  },
  'privacy.files.body': {
    'zh-CN': '管理器根据你使用的功能在本机读取、写入或管理游戏目录、MOD、地图及配置文件。这些本地操作不代表文件被上传；除你主动发起地图上传外，管理器不会将任何个人文件上传给作者或其他服务。',
    'zh-TW': '管理器依你使用的功能，在本機讀取、寫入或管理遊戲目錄、MOD、地圖與設定檔。這些本機操作不代表檔案被上傳；除你主動發起地圖上傳外，管理器不會將任何個人檔案上傳給作者或其他服務。',
    en: 'Depending on the features you use, the manager reads, writes or manages game directories, mods, maps and configuration files on your device. These local operations do not upload files. Apart from map uploads you initiate, the manager does not upload any personal files to the author or other services.',
    ja: '利用する機能に応じて、マネージャーは端末内のゲームフォルダー、MOD、マップ、設定ファイルを読み取り、書き込み、管理します。これらのローカル操作でファイルがアップロードされることはありません。ユーザー自身が開始するマップのアップロードを除き、個人ファイルを作者や他のサービスへアップロードしません。',
    ko: '매니저는 사용하는 기능에 따라 기기의 게임 폴더, MOD, 맵 및 설정 파일을 읽고 쓰거나 관리합니다. 이러한 로컬 작업은 파일 업로드를 의미하지 않습니다. 사용자가 직접 시작하는 맵 업로드를 제외하고, 매니저는 어떠한 개인 파일도 개발자나 다른 서비스에 업로드하지 않습니다.',
  },
  'privacy.maps.title': {
    'zh-CN': '主动上传地图', 'zh-TW': '主動上傳地圖', en: 'Maps you choose to upload', ja: 'ユーザーが選択するマップのアップロード', ko: '사용자가 직접 업로드하는 맵',
  },
  'privacy.maps.body': {
    'zh-CN': '当你主动使用地图上传或发布功能时，你选择的地图文件和填写的发布信息会发送至对应的地图托管或发布服务，用于完成你请求的操作。发布内容可能对其他用户可见，请在上传前检查地图包，避免包含与地图无关的个人文件或敏感信息。',
    'zh-TW': '當你主動使用地圖上傳或發布功能時，你選擇的地圖檔案與填寫的發布資訊會傳送至對應的地圖託管或發布服務，以完成你要求的操作。發布內容可能對其他使用者可見，請在上傳前檢查地圖封裝，避免包含與地圖無關的個人檔案或敏感資訊。',
    en: 'When you choose to upload or publish a map, the map files you select and the publication details you enter are sent to the relevant map hosting or publishing service to complete your request. Published content may be visible to other users. Check your map package before uploading and remove unrelated personal files or sensitive information.',
    ja: 'マップのアップロードや公開機能を自ら利用した場合、選択したマップファイルと入力した公開情報が、操作を実行するために対応するホスティング・公開サービスへ送信されます。公開内容は他のユーザーに表示される場合があります。アップロード前にマップのパッケージを確認し、無関係な個人ファイルや機密情報を含めないでください。',
    ko: '맵 업로드 또는 게시 기능을 직접 사용하면 선택한 맵 파일과 입력한 게시 정보가 요청한 작업을 수행하기 위해 해당 맵 호스팅 또는 게시 서비스로 전송됩니다. 게시한 콘텐츠는 다른 사용자에게 공개될 수 있습니다. 업로드 전에 맵 패키지를 확인하고 관련 없는 개인 파일이나 민감한 정보를 제거해 주세요.',
  },
  'privacy.network.title': {
    'zh-CN': '网络请求与第三方服务', 'zh-TW': '網路請求與第三方服務', en: 'Network requests and third-party services', ja: 'ネットワーク通信と第三者サービス', ko: '네트워크 요청 및 외부 서비스',
  },
  'privacy.network.body': {
    'zh-CN': '访问网站、检查更新、获取资源列表或下载安装包、MOD 和地图需要网络连接。网站托管方以及 GitHub、Gitee、GitCode 等资源平台可能接收 IP 地址、请求时间等完成连接所需的信息，并按各自的隐私政策处理。普通更新与下载请求不涉及上传你的个人文件。',
    'zh-TW': '瀏覽網站、檢查更新、取得資源清單或下載安裝程式、MOD 與地圖需要網路連線。網站託管方以及 GitHub、Gitee、GitCode 等資源平台可能接收 IP 位址、請求時間等完成連線所需的資訊，並依各自的隱私權政策處理。一般更新與下載請求不涉及上傳你的個人檔案。',
    en: 'Visiting the website, checking for updates, retrieving resource lists and downloading installers, mods or maps require a network connection. The website host and resource platforms such as GitHub, Gitee and GitCode may receive connection information such as your IP address and request time, subject to their own privacy policies. Ordinary update and download requests do not upload your personal files.',
    ja: 'サイトの閲覧、更新確認、リソース一覧の取得、インストーラー・MOD・マップのダウンロードには通信が必要です。サイトのホスティング事業者や GitHub、Gitee、GitCode などの配信サービスは、IP アドレスやリクエスト時刻などの接続情報を受け取り、各社のプライバシーポリシーに従って処理する場合があります。通常の更新・ダウンロード要求で個人ファイルがアップロードされることはありません。',
    ko: '웹사이트 방문, 업데이트 확인, 리소스 목록 조회, 설치 프로그램·MOD·맵 다운로드에는 네트워크 연결이 필요합니다. 웹사이트 호스팅 제공업체와 GitHub, Gitee, GitCode 등의 리소스 플랫폼은 IP 주소, 요청 시간 등의 연결 정보를 수신하고 각자의 개인정보 처리방침에 따라 처리할 수 있습니다. 일반적인 업데이트 및 다운로드 요청으로 개인 파일이 업로드되지는 않습니다.',
  },
  'privacy.preferences.title': {
    'zh-CN': '网站本地偏好', 'zh-TW': '網站本機偏好設定', en: 'Local website preferences', ja: 'サイトのローカル設定', ko: '웹사이트 로컬 설정',
  },
  'privacy.preferences.body': {
    'zh-CN': '网站使用浏览器本地存储保存你选择的显示语言，方便下次访问时沿用。你可以通过浏览器设置清除此偏好；清除后，网站会重新根据浏览器语言选择默认显示语言。',
    'zh-TW': '網站使用瀏覽器本機儲存空間保存你選擇的顯示語言，方便下次瀏覽時沿用。你可以透過瀏覽器設定清除此偏好；清除後，網站會重新依瀏覽器語言選擇預設顯示語言。',
    en: 'The website uses browser local storage to remember your chosen display language for future visits. You can clear this preference in your browser settings. After clearing it, the website uses your browser language to select the default display language again.',
    ja: 'サイトはブラウザーのローカルストレージに表示言語の選択を保存し、次回の閲覧時に使用します。この設定はブラウザーの設定から削除できます。削除後は、ブラウザーの言語に基づいて既定の表示言語を選択します。',
    ko: '웹사이트는 다음 방문에도 선택한 표시 언어를 사용할 수 있도록 브라우저의 로컬 저장소에 언어 설정을 저장합니다. 브라우저 설정에서 이 정보를 삭제할 수 있습니다. 삭제 후에는 브라우저 언어를 기준으로 기본 표시 언어를 다시 선택합니다.',
  },
  'privacy.contact.title': {
    'zh-CN': '联系作者', 'zh-TW': '聯絡作者', en: 'Contact the author', ja: '作者へのお問い合わせ', ko: '개발자에게 문의',
  },
  'privacy.contact.body': {
    'zh-CN': '如对本政策或隐私处理有疑问，请通过上方邮箱联系作者。发送邮件或提交反馈时，由你决定提供哪些信息；请只提供处理问题所需的内容，避免发送密码、访问令牌或无关的个人文件。',
    'zh-TW': '如對本政策或隱私處理有疑問，請透過上方信箱聯絡作者。寄送郵件或提交回饋時，由你決定提供哪些資訊；請只提供處理問題所需的內容，避免傳送密碼、存取權杖或無關的個人檔案。',
    en: 'For questions about this policy or privacy practices, contact the author at the email address above. You decide what information to include in emails or feedback. Provide only what is needed to address your question, and avoid sending passwords, access tokens or unrelated personal files.',
    ja: '本ポリシーやプライバシーの取り扱いに関するご質問は、上記のメールアドレスから作者へお問い合わせください。メールやフィードバックに含める情報はご自身で選択できます。問題の解決に必要な情報のみを提供し、パスワード、アクセストークン、無関係な個人ファイルは送信しないでください。',
    ko: '이 방침이나 개인정보 처리에 관한 질문은 위 이메일 주소로 개발자에게 문의해 주세요. 이메일이나 피드백에 포함할 정보는 사용자가 직접 결정합니다. 문제 해결에 필요한 내용만 제공하고 비밀번호, 액세스 토큰 또는 관련 없는 개인 파일은 보내지 마세요.',
  },
  'privacy.changes.title': {
    'zh-CN': '政策更新', 'zh-TW': '政策更新', en: 'Policy updates', ja: 'ポリシーの更新', ko: '방침 변경',
  },
  'privacy.changes.body': {
    'zh-CN': '功能或信息处理方式发生变化时，本政策会相应更新，并在本页标明最后更新日期。你可以随时通过网站页脚的“隐私政策”链接查看当前版本。',
    'zh-TW': '功能或資訊處理方式發生變化時，本政策會相應更新，並在本頁標示最後更新日期。你可以隨時透過網站頁尾的「隱私權政策」連結查看目前版本。',
    en: 'This policy will be updated when features or information handling practices change. The last updated date is shown on this page. You can find the current version at any time through the privacy policy link in the website footer.',
    ja: '機能や情報の取り扱いに変更があった場合、本ポリシーを更新し、このページに最終更新日を表示します。サイトのフッターにあるプライバシーポリシーのリンクから、いつでも最新版を確認できます。',
    ko: '기능이나 정보 처리 방식이 변경되면 이 방침을 업데이트하고 이 페이지에 최종 수정일을 표시합니다. 웹사이트 하단의 개인정보 처리방침 링크에서 언제든지 현재 버전을 확인할 수 있습니다.',
  },
} as const satisfies MessageTable
