import type { MessageTable } from '../locale.ts'

export const privacyMessages = {
  'privacy.title': {
    'zh-CN': '隐私政策', 'zh-TW': '隱私權政策', en: 'Privacy policy', ja: 'プライバシーポリシー', ko: '개인정보 처리방침',
    de: 'Datenschutzerklärung', fr: 'Politique de confidentialité', it: 'Informativa sulla privacy',
    'es-ES': 'Política de privacidad', ru: 'Политика конфиденциальности',
    pl: 'Polityka prywatności', 'pt-BR': 'Política de privacidade',
  },
  'privacy.pageTitle': {
    'zh-CN': '隐私政策 · OC2 MOD 管理器', 'zh-TW': '隱私權政策 · OC2 MOD 管理器',
    en: 'Privacy policy · OC2 MOD Manager', ja: 'プライバシーポリシー · OC2 MOD マネージャー', ko: '개인정보 처리방침 · OC2 MOD 매니저',
    de: 'Datenschutzerklärung · OC2 MOD Manager', fr: 'Politique de confidentialité · OC2 MOD Manager',
    it: 'Informativa sulla privacy · OC2 MOD Manager', 'es-ES': 'Política de privacidad · OC2 MOD Manager',
    ru: 'Политика конфиденциальности · OC2 MOD Manager', pl: 'Polityka prywatności · OC2 MOD Manager',
    'pt-BR': 'Política de privacidade · OC2 MOD Manager',
  },
  'privacy.home': {
    'zh-CN': '返回首页', 'zh-TW': '返回首頁', en: 'Back to home', ja: 'ホームに戻る', ko: '홈으로 돌아가기',
    de: 'Zurück zur Startseite', fr: 'Retour à l’accueil', it: 'Torna alla pagina iniziale',
    'es-ES': 'Volver al inicio', ru: 'На главную', pl: 'Wróć na stronę główną', 'pt-BR': 'Voltar ao início',
  },
  'privacy.updated': {
    'zh-CN': '最后更新', 'zh-TW': '最後更新', en: 'Last updated', ja: '最終更新日', ko: '최종 수정일',
    de: 'Zuletzt aktualisiert', fr: 'Dernière mise à jour', it: 'Ultimo aggiornamento',
    'es-ES': 'Última actualización', ru: 'Последнее обновление', pl: 'Ostatnia aktualizacja',
    'pt-BR': 'Última atualização',
  },
  'privacy.author': {
    'zh-CN': '作者', 'zh-TW': '作者', en: 'Author', ja: '作者', ko: '개발자',
    de: 'Autor', fr: 'Auteur', it: 'Autore', 'es-ES': 'Autor', ru: 'Автор', pl: 'Autor', 'pt-BR': 'Autor',
  },
  'privacy.email': {
    'zh-CN': '联系邮箱', 'zh-TW': '聯絡信箱', en: 'Contact email', ja: '連絡先メール', ko: '연락 이메일',
    de: 'Kontakt-E-Mail-Adresse', fr: 'Adresse e-mail de contact', it: 'Email di contatto',
    'es-ES': 'Correo electrónico de contacto', ru: 'Электронная почта для связи',
    pl: 'Adres e-mail do kontaktu', 'pt-BR': 'E-mail de contato',
  },
  'privacy.intro': {
    'zh-CN': '本政策适用于 OC2 MOD 管理器及其官方网站，说明个人文件、本地偏好和网络访问的处理方式。',
    'zh-TW': '本政策適用於 OC2 MOD 管理器及其官方網站，說明個人檔案、本機偏好設定與網路存取的處理方式。',
    en: 'This policy covers OC2 MOD Manager and its official website. It explains how personal files, local preferences and network access are handled.',
    ja: '本ポリシーは OC2 MOD マネージャーと公式サイトに適用され、個人ファイル、ローカル設定、ネットワーク通信の取り扱いを説明します。',
    ko: '이 방침은 OC2 MOD 매니저와 공식 웹사이트에 적용되며, 개인 파일, 로컬 설정 및 네트워크 통신의 처리 방식을 설명합니다.',
    de: 'Diese Datenschutzerklärung gilt für den OC2 MOD Manager und seine offizielle Website. ' +
      'Sie erläutert den Umgang mit persönlichen Dateien, lokalen Einstellungen und Netzwerkzugriffen.',
    fr: 'Cette politique s’applique à OC2 MOD Manager et à son site officiel. Elle explique comment sont gérés ' +
      'les fichiers personnels, les préférences locales et l’accès au réseau.',
    it: 'Questa informativa si applica a OC2 MOD Manager e al suo sito ufficiale. Spiega come vengono gestiti ' +
      'i file personali, le preferenze locali e l’accesso alla rete.',
    'es-ES': 'Esta política se aplica a OC2 MOD Manager y a su sitio web oficial. Explica cómo se gestionan ' +
      'los archivos personales, las preferencias locales y el acceso a la red.',
    ru: 'Эта политика распространяется на OC2 MOD Manager и его официальный сайт. В ней описано, ' +
      'как обрабатываются личные файлы и локальные настройки и как используется подключение к сети.',
    pl: 'Niniejsza polityka dotyczy OC2 MOD Manager i jego oficjalnej witryny. Wyjaśnia, jak obsługiwane są ' +
      'pliki osobiste i ustawienia lokalne oraz jak wykorzystywany jest dostęp do sieci.',
    'pt-BR': 'Esta política se aplica ao OC2 MOD Manager e ao seu site oficial. Ela explica como são tratados ' +
      'os arquivos pessoais, as preferências locais e o acesso à rede.',
  },
  'privacy.promise': {
    'zh-CN': '管理器不会上传任何个人文件，用户主动上传地图的情况除外。',
    'zh-TW': '管理器不會上傳任何個人檔案，使用者主動上傳地圖的情況除外。',
    en: 'The manager does not upload any personal files, except maps that you explicitly choose to upload.',
    ja: 'マネージャーが個人ファイルをアップロードすることはありません。ただし、ユーザーが自ら選択してアップロードするマップは除きます。',
    ko: '매니저는 어떠한 개인 파일도 업로드하지 않습니다. 단, 사용자가 직접 선택하여 업로드하는 맵은 예외입니다.',
    de: 'Der Manager lädt keine persönlichen Dateien hoch. Ausgenommen sind nur Karten, ' +
      'die Sie ausdrücklich zum Hochladen auswählen.',
    fr: 'Le gestionnaire ne téléverse aucun fichier personnel, sauf les cartes que vous choisissez ' +
      'explicitement de téléverser.',
    it: 'Il gestore non carica alcun file personale, tranne le mappe che scegli esplicitamente di caricare.',
    'es-ES': 'El gestor no sube ningún archivo personal, salvo los mapas que decidas subir expresamente.',
    ru: 'Менеджер не отправляет личные файлы. Исключение — карты, которые вы сами выбираете для загрузки на сервер.',
    pl: 'Menedżer nie przesyła żadnych plików osobistych poza mapami, które samodzielnie wybierzesz do przesłania.',
    'pt-BR': 'O gerenciador não envia nenhum arquivo pessoal, exceto os mapas que você escolhe explicitamente enviar.',
  },
  'privacy.files.title': {
    'zh-CN': '个人文件与本地操作', 'zh-TW': '個人檔案與本機操作', en: 'Personal files and local operations', ja: '個人ファイルとローカル操作', ko: '개인 파일 및 로컬 작업',
    de: 'Persönliche Dateien und lokale Vorgänge', fr: 'Fichiers personnels et opérations locales',
    it: 'File personali e operazioni locali', 'es-ES': 'Archivos personales y operaciones locales',
    ru: 'Личные файлы и локальные операции', pl: 'Pliki osobiste i operacje lokalne',
    'pt-BR': 'Arquivos pessoais e operações locais',
  },
  'privacy.files.body': {
    'zh-CN': '管理器根据你使用的功能在本机读取、写入或管理游戏目录、MOD、地图及配置文件。这些本地操作不代表文件被上传；除你主动发起地图上传外，管理器不会将任何个人文件上传给作者或其他服务。',
    'zh-TW': '管理器依你使用的功能，在本機讀取、寫入或管理遊戲目錄、MOD、地圖與設定檔。這些本機操作不代表檔案被上傳；除你主動發起地圖上傳外，管理器不會將任何個人檔案上傳給作者或其他服務。',
    en: 'Depending on the features you use, the manager reads, writes or manages game directories, mods, maps and configuration files on your device. These local operations do not upload files. Apart from map uploads you initiate, the manager does not upload any personal files to the author or other services.',
    ja: '利用する機能に応じて、マネージャーは端末内のゲームフォルダー、MOD、マップ、設定ファイルを読み取り、書き込み、管理します。これらのローカル操作でファイルがアップロードされることはありません。ユーザー自身が開始するマップのアップロードを除き、個人ファイルを作者や他のサービスへアップロードしません。',
    ko: '매니저는 사용하는 기능에 따라 기기의 게임 폴더, MOD, 맵 및 설정 파일을 읽고 쓰거나 관리합니다. 이러한 로컬 작업은 파일 업로드를 의미하지 않습니다. 사용자가 직접 시작하는 맵 업로드를 제외하고, 매니저는 어떠한 개인 파일도 개발자나 다른 서비스에 업로드하지 않습니다.',
    de: 'Je nach genutzter Funktion liest, schreibt oder verwaltet der Manager Daten auf Ihrem Gerät. ' +
      'Das betrifft Spielverzeichnisse, Mods, Karten und Konfigurationsdateien. Bei diesen lokalen Vorgängen ' +
      'werden keine Dateien hochgeladen. Außer wenn Sie selbst Karten hochladen, übermittelt der Manager ' +
      'keine persönlichen Dateien an den Autor oder an andere Dienste.',
    fr: 'Selon les fonctionnalités que vous utilisez, le gestionnaire lit, écrit ou gère sur votre appareil ' +
      'les dossiers du jeu, les mods, les cartes et les fichiers de configuration. Ces opérations locales ' +
      'n’entraînent aucun téléversement de fichiers. Hormis les téléversements de cartes que vous lancez, ' +
      'le gestionnaire n’envoie aucun fichier personnel à l’auteur ni à d’autres services.',
    it: 'A seconda delle funzioni che usi, il gestore legge, scrive o gestisce sul tuo dispositivo ' +
      'le cartelle del gioco, le mod, le mappe e i file di configurazione. Queste operazioni locali non ' +
      'comportano il caricamento di file. A parte le mappe che scegli tu di caricare, il gestore non invia ' +
      'alcun file personale all’autore o ad altri servizi.',
    'es-ES': 'Según las funciones que utilices, el gestor lee, escribe o gestiona en tu dispositivo ' +
      'las carpetas del juego, los mods, los mapas y los archivos de configuración. Estas operaciones locales ' +
      'no implican la subida de archivos. Salvo cuando inicias la subida de mapas, el gestor no envía ningún ' +
      'archivo personal al autor ni a otros servicios.',
    ru: 'В зависимости от используемых функций менеджер читает и записывает данные на вашем устройстве ' +
      'или управляет ими. Это касается папок игры, модов, карт и файлов конфигурации. При этих локальных ' +
      'операциях файлы не отправляются. Менеджер не отправляет личные файлы автору или другим сервисам, ' +
      'за исключением карт, загрузку которых на сервер вы запускаете сами.',
    pl: 'W zależności od używanych funkcji menedżer odczytuje lub zapisuje dane na twoim urządzeniu albo ' +
      'nimi zarządza. Dotyczy to katalogów gry, modów, map i plików konfiguracyjnych. Te operacje lokalne nie ' +
      'powodują przesyłania plików. Poza przesyłaniem map z twojej inicjatywy menedżer nie przesyła żadnych ' +
      'plików osobistych ani do autora, ani do innych usług.',
    'pt-BR': 'Conforme os recursos que você usa, o gerenciador lê, grava ou gerencia no seu dispositivo ' +
      'as pastas do jogo, mods, mapas e arquivos de configuração. Essas operações locais não enviam arquivos. ' +
      'Com exceção dos envios de mapas iniciados por você, o gerenciador não envia nenhum arquivo pessoal ' +
      'ao autor nem a outros serviços.',
  },
  'privacy.maps.title': {
    'zh-CN': '主动上传地图', 'zh-TW': '主動上傳地圖', en: 'Maps you choose to upload', ja: 'ユーザーが選択するマップのアップロード', ko: '사용자가 직접 업로드하는 맵',
    de: 'Karten, die Sie selbst hochladen', fr: 'Cartes que vous choisissez de téléverser',
    it: 'Mappe che scegli di caricare', 'es-ES': 'Mapas que decides subir',
    ru: 'Карты, которые вы загружаете сами', pl: 'Mapy przesyłane z twojej inicjatywy',
    'pt-BR': 'Mapas que você escolhe enviar',
  },
  'privacy.maps.body': {
    'zh-CN': '当你主动使用地图上传或发布功能时，你选择的地图文件和填写的发布信息会发送至对应的地图托管或发布服务，用于完成你请求的操作。发布内容可能对其他用户可见，请在上传前检查地图包，避免包含与地图无关的个人文件或敏感信息。',
    'zh-TW': '當你主動使用地圖上傳或發布功能時，你選擇的地圖檔案與填寫的發布資訊會傳送至對應的地圖託管或發布服務，以完成你要求的操作。發布內容可能對其他使用者可見，請在上傳前檢查地圖封裝，避免包含與地圖無關的個人檔案或敏感資訊。',
    en: 'When you choose to upload or publish a map, the map files you select and the publication details you enter are sent to the relevant map hosting or publishing service to complete your request. Published content may be visible to other users. Check your map package before uploading and remove unrelated personal files or sensitive information.',
    ja: 'マップのアップロードや公開機能を自ら利用した場合、選択したマップファイルと入力した公開情報が、操作を実行するために対応するホスティング・公開サービスへ送信されます。公開内容は他のユーザーに表示される場合があります。アップロード前にマップのパッケージを確認し、無関係な個人ファイルや機密情報を含めないでください。',
    ko: '맵 업로드 또는 게시 기능을 직접 사용하면 선택한 맵 파일과 입력한 게시 정보가 요청한 작업을 수행하기 위해 해당 맵 호스팅 또는 게시 서비스로 전송됩니다. 게시한 콘텐츠는 다른 사용자에게 공개될 수 있습니다. 업로드 전에 맵 패키지를 확인하고 관련 없는 개인 파일이나 민감한 정보를 제거해 주세요.',
    de: 'Wenn Sie die Funktion zum Hochladen oder Veröffentlichen einer Karte nutzen, werden die von Ihnen ' +
      'ausgewählten Kartendateien und die eingegebenen Angaben zur Veröffentlichung an den zuständigen Hosting- oder ' +
      'Veröffentlichungsdienst für Karten übermittelt, damit Ihre Anfrage ausgeführt werden kann. Veröffentlichte ' +
      'Inhalte können für andere Nutzer sichtbar sein. Prüfen Sie vor dem Hochladen Ihr Kartenpaket und entfernen ' +
      'Sie persönliche Dateien, die nicht zur Karte gehören, sowie sensible Informationen.',
    fr: 'Lorsque vous choisissez de téléverser ou de publier une carte, les fichiers de carte sélectionnés ' +
      'et les informations de publication que vous saisissez sont envoyés au service d’hébergement ou de ' +
      'publication de cartes concerné pour traiter votre demande. Le contenu publié peut être visible par ' +
      'd’autres utilisateurs. Vérifiez le contenu de votre paquet de carte avant de le téléverser et retirez ' +
      'les fichiers personnels sans rapport avec la carte et les informations sensibles.',
    it: 'Quando scegli di caricare o pubblicare una mappa, i file della mappa che selezioni e i dati di ' +
      'pubblicazione che inserisci vengono inviati al servizio di hosting o di pubblicazione delle mappe ' +
      'per completare l’operazione richiesta. I contenuti pubblicati potrebbero essere visibili ad altri utenti. ' +
      'Prima del caricamento, controlla il pacchetto della mappa e rimuovi i file personali non pertinenti ' +
      'e le informazioni sensibili.',
    'es-ES': 'Cuando decides subir o publicar un mapa, los archivos del mapa que selecciones y los datos ' +
      'de publicación que introduzcas se envían al servicio de alojamiento o publicación de mapas correspondiente ' +
      'para completar la operación que has solicitado. Es posible que otros usuarios vean el contenido publicado. ' +
      'Antes de subir el paquete del mapa, revísalo y elimina los archivos personales que no tengan relación ' +
      'con el mapa y cualquier información sensible.',
    ru: 'Когда вы решаете загрузить карту на сервер или опубликовать её, выбранные вами файлы карты ' +
      'и указанные вами сведения о публикации отправляются в соответствующий сервис размещения или публикации ' +
      'карт, чтобы выполнить ваш запрос. Опубликованные материалы могут быть видны другим пользователям. ' +
      'Перед загрузкой проверьте пакет карты и удалите из него личные файлы, не относящиеся к карте, ' +
      'и конфиденциальную информацию.',
    pl: 'Gdy zdecydujesz się przesłać lub opublikować mapę, wybrane przez ciebie pliki mapy oraz podane ' +
      'informacje dotyczące publikacji są wysyłane do odpowiedniej usługi hostingu lub publikowania map, ' +
      'aby wykonać żądaną operację. Opublikowane materiały mogą być widoczne dla innych użytkowników. ' +
      'Przed przesłaniem sprawdź pakiet mapy i usuń z niego pliki osobiste niezwiązane z mapą ' +
      'oraz informacje wrażliwe.',
    'pt-BR': 'Quando você escolhe enviar ou publicar um mapa, os arquivos do mapa que você seleciona e as ' +
      'informações de publicação que você fornece são enviados ao serviço de hospedagem ou publicação de mapas ' +
      'correspondente para concluir a operação solicitada. Outros usuários podem ver o conteúdo publicado. ' +
      'Antes de enviar o pacote do mapa, confira seu conteúdo e remova arquivos pessoais que não tenham relação ' +
      'com o mapa e quaisquer informações sensíveis.',
  },
  'privacy.network.title': {
    'zh-CN': '网络请求与第三方服务', 'zh-TW': '網路請求與第三方服務', en: 'Network requests and third-party services', ja: 'ネットワーク通信と第三者サービス', ko: '네트워크 요청 및 외부 서비스',
    de: 'Netzwerkanfragen und Dienste Dritter', fr: 'Requêtes réseau et services tiers',
    it: 'Richieste di rete e servizi di terze parti', 'es-ES': 'Solicitudes de red y servicios de terceros',
    ru: 'Сетевые запросы и сторонние сервисы', pl: 'Żądania sieciowe i usługi zewnętrzne',
    'pt-BR': 'Solicitações de rede e serviços de terceiros',
  },
  'privacy.network.body': {
    'zh-CN': '访问网站、检查更新、获取资源列表或下载安装包、MOD 和地图需要网络连接。网站托管方以及 GitHub、Gitee、GitCode 等资源平台可能接收 IP 地址、请求时间等完成连接所需的信息，并按各自的隐私政策处理。普通更新与下载请求不涉及上传你的个人文件。',
    'zh-TW': '瀏覽網站、檢查更新、取得資源清單或下載安裝程式、MOD 與地圖需要網路連線。網站託管方以及 GitHub、Gitee、GitCode 等資源平台可能接收 IP 位址、請求時間等完成連線所需的資訊，並依各自的隱私權政策處理。一般更新與下載請求不涉及上傳你的個人檔案。',
    en: 'Visiting the website, checking for updates, retrieving resource lists and downloading installers, mods or maps require a network connection. The website host and resource platforms such as GitHub, Gitee and GitCode may receive connection information such as your IP address and request time, subject to their own privacy policies. Ordinary update and download requests do not upload your personal files.',
    ja: 'サイトの閲覧、更新確認、リソース一覧の取得、インストーラー・MOD・マップのダウンロードには通信が必要です。サイトのホスティング事業者や GitHub、Gitee、GitCode などの配信サービスは、IP アドレスやリクエスト時刻などの接続情報を受け取り、各社のプライバシーポリシーに従って処理する場合があります。通常の更新・ダウンロード要求で個人ファイルがアップロードされることはありません。',
    ko: '웹사이트 방문, 업데이트 확인, 리소스 목록 조회, 설치 프로그램·MOD·맵 다운로드에는 네트워크 연결이 필요합니다. 웹사이트 호스팅 제공업체와 GitHub, Gitee, GitCode 등의 리소스 플랫폼은 IP 주소, 요청 시간 등의 연결 정보를 수신하고 각자의 개인정보 처리방침에 따라 처리할 수 있습니다. 일반적인 업데이트 및 다운로드 요청으로 개인 파일이 업로드되지는 않습니다.',
    de: 'Für den Besuch der Website, die Suche nach Updates, den Abruf von Ressourcenlisten und das Herunterladen ' +
      'von Installationsprogrammen, Mods oder Karten ist eine Netzwerkverbindung erforderlich. Der Webhoster ' +
      'und Ressourcenplattformen wie GitHub, Gitee und GitCode können Verbindungsdaten wie Ihre IP-Adresse ' +
      'und den Zeitpunkt der Anfrage erhalten und gemäß ihren jeweiligen Datenschutzerklärungen verarbeiten. ' +
      'Bei gewöhnlichen Update- und Downloadanfragen werden keine persönlichen Dateien hochgeladen.',
    fr: 'Une connexion réseau est nécessaire pour consulter le site, rechercher des mises à jour, récupérer ' +
      'les listes de ressources ou télécharger des programmes d’installation, des mods ou des cartes. ' +
      'L’hébergeur du site et les plateformes qui fournissent les ressources, comme GitHub, Gitee et GitCode, ' +
      'peuvent recevoir des données de connexion telles que votre adresse IP et l’heure de la requête, et les ' +
      'traiter selon leurs politiques de confidentialité respectives. Les requêtes ordinaires de mise à jour et ' +
      'de téléchargement n’entraînent aucun téléversement de vos fichiers personnels.',
    it: 'Per visitare il sito, verificare la disponibilità di aggiornamenti, ottenere gli elenchi delle risorse ' +
      'e scaricare programmi di installazione, mod o mappe serve una connessione di rete. Il fornitore di hosting ' +
      'del sito e le piattaforme che offrono le risorse, come GitHub, Gitee e GitCode, possono ricevere dati ' +
      'di connessione, come il tuo indirizzo IP e l’ora della richiesta, e trattarli secondo le rispettive ' +
      'informative sulla privacy. Le normali richieste di aggiornamento e download non comportano il caricamento ' +
      'dei tuoi file personali.',
    'es-ES': 'Para visitar el sitio web, comprobar si hay actualizaciones, consultar las listas de recursos ' +
      'o descargar instaladores, mods o mapas se necesita una conexión de red. El proveedor de alojamiento ' +
      'del sitio y las plataformas que ofrecen los recursos, como GitHub, Gitee y GitCode, pueden recibir ' +
      'datos de conexión, como tu dirección IP y la hora de la solicitud, y tratarlos de acuerdo con sus ' +
      'respectivas políticas de privacidad. Las solicitudes habituales de actualización y descarga no implican ' +
      'la subida de tus archivos personales.',
    ru: 'Для посещения сайта, проверки обновлений, получения списков ресурсов и скачивания установщиков, ' +
      'модов или карт требуется подключение к сети. Хостинг-провайдер сайта и платформы, на которых размещены ' +
      'ресурсы, например GitHub, Gitee и GitCode, могут получать сведения о подключении, такие как ваш IP-адрес ' +
      'и время запроса, и обрабатывать их в соответствии со своими политиками конфиденциальности. ' +
      'При обычных запросах на обновление и скачивание ваши личные файлы не отправляются.',
    pl: 'Do odwiedzania witryny, sprawdzania aktualizacji oraz pobierania list zasobów, instalatorów, modów ' +
      'lub map potrzebne jest połączenie z siecią. Dostawca hostingu witryny oraz platformy ' +
      'udostępniające zasoby, takie jak GitHub, Gitee i GitCode, mogą otrzymywać informacje o połączeniu, ' +
      'na przykład twój adres IP i czas żądania, oraz przetwarzać je zgodnie ze swoimi politykami prywatności. ' +
      'Zwykłe żądania aktualizacji i pobierania nie powodują przesyłania twoich plików osobistych.',
    'pt-BR': 'Visitar o site, verificar se há atualizações, consultar listas de recursos e baixar instaladores, ' +
      'mods ou mapas exige uma conexão de rede. O provedor de hospedagem do site e as plataformas que oferecem ' +
      'os recursos, como GitHub, Gitee e GitCode, podem receber informações de conexão, como seu endereço IP ' +
      'e o horário da solicitação, e tratá-las conforme suas respectivas políticas de privacidade. Solicitações ' +
      'comuns de atualização e download não enviam seus arquivos pessoais.',
  },
  'privacy.preferences.title': {
    'zh-CN': '网站本地偏好', 'zh-TW': '網站本機偏好設定', en: 'Local website preferences', ja: 'サイトのローカル設定', ko: '웹사이트 로컬 설정',
    de: 'Lokale Website-Einstellungen', fr: 'Préférences locales du site', it: 'Preferenze locali del sito',
    'es-ES': 'Preferencias locales del sitio web', ru: 'Локальные настройки сайта',
    pl: 'Lokalne ustawienia witryny', 'pt-BR': 'Preferências locais do site',
  },
  'privacy.preferences.body': {
    'zh-CN': '网站使用浏览器本地存储保存你选择的显示语言，方便下次访问时沿用。你可以通过浏览器设置清除此偏好；清除后，网站会重新根据浏览器语言选择默认显示语言。',
    'zh-TW': '網站使用瀏覽器本機儲存空間保存你選擇的顯示語言，方便下次瀏覽時沿用。你可以透過瀏覽器設定清除此偏好；清除後，網站會重新依瀏覽器語言選擇預設顯示語言。',
    en: 'The website uses browser local storage to remember your chosen display language for future visits. You can clear this preference in your browser settings. After clearing it, the website uses your browser language to select the default display language again.',
    ja: 'サイトはブラウザーのローカルストレージに表示言語の選択を保存し、次回の閲覧時に使用します。この設定はブラウザーの設定から削除できます。削除後は、ブラウザーの言語に基づいて既定の表示言語を選択します。',
    ko: '웹사이트는 다음 방문에도 선택한 표시 언어를 사용할 수 있도록 브라우저의 로컬 저장소에 언어 설정을 저장합니다. 브라우저 설정에서 이 정보를 삭제할 수 있습니다. 삭제 후에는 브라우저 언어를 기준으로 기본 표시 언어를 다시 선택합니다.',
    de: 'Die Website speichert die von Ihnen gewählte Anzeigesprache im lokalen Speicher Ihres Browsers, ' +
      'um sie bei späteren Besuchen wiederzuverwenden. Sie können diese Einstellung in den Browsereinstellungen ' +
      'löschen. Danach wählt die Website die Standardanzeigesprache wieder anhand Ihrer Browsersprache aus.',
    fr: 'Le site utilise le stockage local du navigateur pour mémoriser la langue d’affichage que vous avez ' +
      'choisie pour vos prochaines visites. Vous pouvez effacer cette préférence dans les paramètres de votre ' +
      'navigateur. Le site choisira alors à nouveau la langue d’affichage par défaut d’après celle du navigateur.',
    it: 'Il sito usa l’archiviazione locale del browser per ricordare la lingua di visualizzazione che hai ' +
      'scelto e usarla nelle visite successive. Puoi cancellare questa preferenza dalle impostazioni del browser. ' +
      'Il sito tornerà quindi a scegliere la lingua di visualizzazione predefinita in base alla lingua del browser.',
    'es-ES': 'El sitio web guarda el idioma de visualización que has elegido en el almacenamiento local del ' +
      'navegador para usarlo en futuras visitas. Puedes borrar esta preferencia en los ajustes de tu navegador. ' +
      'Después de borrarla, el sitio web volverá a elegir el idioma predeterminado según el idioma del navegador.',
    ru: 'Сайт сохраняет выбранный вами язык интерфейса в локальном хранилище браузера, чтобы использовать его ' +
      'при следующих посещениях. Вы можете удалить сохранённый выбор в настройках браузера. После удаления сайт ' +
      'снова будет выбирать язык интерфейса по умолчанию на основе языка браузера.',
    pl: 'Witryna zapamiętuje wybrany przez ciebie język wyświetlania w pamięci lokalnej przeglądarki, ' +
      'aby używać go podczas kolejnych wizyt. Możesz usunąć tę preferencję w ustawieniach przeglądarki. ' +
      'Po jej usunięciu witryna znów będzie wybierać domyślny język wyświetlania na podstawie języka przeglądarki.',
    'pt-BR': 'O site usa o armazenamento local do navegador para lembrar o idioma de exibição que você escolheu ' +
      'e usá-lo em visitas futuras. Você pode apagar essa preferência nas configurações do navegador. ' +
      'Depois disso, o site voltará a escolher o idioma de exibição padrão com base no idioma do navegador.',
  },
  'privacy.contact.title': {
    'zh-CN': '联系作者', 'zh-TW': '聯絡作者', en: 'Contact the author', ja: '作者へのお問い合わせ', ko: '개발자에게 문의',
    de: 'Kontakt zum Autor', fr: 'Contacter l’auteur', it: 'Contattare l’autore', 'es-ES': 'Contactar con el autor',
    ru: 'Связь с автором', pl: 'Kontakt z autorem', 'pt-BR': 'Contato com o autor',
  },
  'privacy.contact.body': {
    'zh-CN': '如对本政策或隐私处理有疑问，请通过上方邮箱联系作者。发送邮件或提交反馈时，由你决定提供哪些信息；请只提供处理问题所需的内容，避免发送密码、访问令牌或无关的个人文件。',
    'zh-TW': '如對本政策或隱私處理有疑問，請透過上方信箱聯絡作者。寄送郵件或提交回饋時，由你決定提供哪些資訊；請只提供處理問題所需的內容，避免傳送密碼、存取權杖或無關的個人檔案。',
    en: 'For questions about this policy or privacy practices, contact the author at the email address above. You decide what information to include in emails or feedback. Provide only what is needed to address your question, and avoid sending passwords, access tokens or unrelated personal files.',
    ja: '本ポリシーやプライバシーの取り扱いに関するご質問は、上記のメールアドレスから作者へお問い合わせください。メールやフィードバックに含める情報はご自身で選択できます。問題の解決に必要な情報のみを提供し、パスワード、アクセストークン、無関係な個人ファイルは送信しないでください。',
    ko: '이 방침이나 개인정보 처리에 관한 질문은 위 이메일 주소로 개발자에게 문의해 주세요. 이메일이나 피드백에 포함할 정보는 사용자가 직접 결정합니다. 문제 해결에 필요한 내용만 제공하고 비밀번호, 액세스 토큰 또는 관련 없는 개인 파일은 보내지 마세요.',
    de: 'Bei Fragen zu dieser Datenschutzerklärung oder zum Umgang mit Ihren Daten wenden Sie sich über die ' +
      'oben genannte E-Mail-Adresse an den Autor. Sie entscheiden, welche Informationen Sie per E-Mail oder ' +
      'in einer Rückmeldung mitteilen. Geben Sie nur an, was zur Klärung Ihres Anliegens erforderlich ist, ' +
      'und senden Sie keine Passwörter, Zugriffstoken oder persönlichen Dateien, die nichts damit zu tun haben.',
    fr: 'Pour toute question sur cette politique ou sur le traitement de vos données, contactez l’auteur à ' +
      'l’adresse e-mail indiquée ci-dessus. Vous choisissez les informations à inclure dans vos e-mails ou ' +
      'vos retours. Ne communiquez que les éléments nécessaires pour traiter votre demande et évitez d’envoyer ' +
      'des mots de passe, des jetons d’accès ou des fichiers personnels sans rapport avec votre demande.',
    it: 'Per domande su questa informativa o sul trattamento dei dati, contatta l’autore all’indirizzo email ' +
      'indicato sopra. Sta a te decidere quali informazioni includere nelle email o nelle segnalazioni. ' +
      'Fornisci solo ciò che serve per rispondere alla tua domanda ed evita di inviare password, token di accesso ' +
      'o file personali non pertinenti.',
    'es-ES': 'Si tienes dudas sobre esta política o sobre el tratamiento de tus datos, ponte en contacto ' +
      'con el autor en la dirección de correo electrónico indicada arriba. Tú decides qué información incluir ' +
      'en tus correos o comentarios. Facilita solo lo necesario para atender tu consulta y evita enviar ' +
      'contraseñas, tokens de acceso o archivos personales que no tengan relación con ella.',
    ru: 'Если у вас есть вопросы об этой политике или о том, как обрабатываются ваши данные, напишите автору ' +
      'по указанному выше адресу электронной почты. Вы сами решаете, какие сведения включить в письма или отзывы. ' +
      'Сообщайте только то, что необходимо для ответа на ваш вопрос, и не отправляйте пароли, токены доступа ' +
      'или личные файлы, не относящиеся к вашему обращению.',
    pl: 'Jeśli masz pytania dotyczące tej polityki lub sposobu postępowania z danymi, skontaktuj się z autorem ' +
      'pod podanym wyżej adresem e-mail. To ty decydujesz, jakie informacje podasz w wiadomości lub opinii. ' +
      'Podaj tylko to, co jest potrzebne do rozpatrzenia sprawy, i nie wysyłaj haseł, tokenów dostępu ani ' +
      'plików osobistych niezwiązanych ze sprawą.',
    'pt-BR': 'Se você tiver dúvidas sobre esta política ou sobre o tratamento dos seus dados, entre em contato ' +
      'com o autor pelo endereço de e-mail acima. Você decide quais informações incluir em e-mails ou no feedback. ' +
      'Forneça apenas o necessário para que sua dúvida seja respondida e evite enviar senhas, tokens de acesso ' +
      'ou arquivos pessoais que não tenham relação com a sua dúvida.',
  },
  'privacy.changes.title': {
    'zh-CN': '政策更新', 'zh-TW': '政策更新', en: 'Policy updates', ja: 'ポリシーの更新', ko: '방침 변경',
    de: 'Änderungen der Datenschutzerklärung', fr: 'Mises à jour de la politique',
    it: 'Aggiornamenti dell’informativa', 'es-ES': 'Actualizaciones de la política',
    ru: 'Обновления политики', pl: 'Aktualizacje polityki', 'pt-BR': 'Atualizações da política',
  },
  'privacy.changes.body': {
    'zh-CN': '功能或信息处理方式发生变化时，本政策会相应更新，并在本页标明最后更新日期。你可以随时通过网站页脚的“隐私政策”链接查看当前版本。',
    'zh-TW': '功能或資訊處理方式發生變化時，本政策會相應更新，並在本頁標示最後更新日期。你可以隨時透過網站頁尾的「隱私權政策」連結查看目前版本。',
    en: 'This policy will be updated when features or information handling practices change. The last updated date is shown on this page. You can find the current version at any time through the privacy policy link in the website footer.',
    ja: '機能や情報の取り扱いに変更があった場合、本ポリシーを更新し、このページに最終更新日を表示します。サイトのフッターにあるプライバシーポリシーのリンクから、いつでも最新版を確認できます。',
    ko: '기능이나 정보 처리 방식이 변경되면 이 방침을 업데이트하고 이 페이지에 최종 수정일을 표시합니다. 웹사이트 하단의 개인정보 처리방침 링크에서 언제든지 현재 버전을 확인할 수 있습니다.',
    de: 'Diese Datenschutzerklärung wird aktualisiert, wenn sich Funktionen oder der Umgang mit Informationen ' +
      'ändern. Das Datum der letzten Aktualisierung steht auf dieser Seite. Die aktuelle Fassung finden Sie ' +
      'jederzeit über den Link „Datenschutzerklärung“ in der Fußzeile der Website.',
    fr: 'Cette politique est mise à jour si les fonctionnalités ou les pratiques de traitement des informations ' +
      'changent. La date de la dernière mise à jour figure sur cette page. Vous pouvez consulter à tout moment ' +
      'la version en vigueur via le lien « Politique de confidentialité » en pied de page du site.',
    it: 'Questa informativa verrà aggiornata se cambiano le funzionalità o il modo in cui vengono trattate ' +
      'le informazioni. La data dell’ultimo aggiornamento è indicata in questa pagina. Puoi consultare in qualsiasi ' +
      'momento la versione corrente tramite il link «Informativa sulla privacy» in fondo al sito.',
    'es-ES': 'Esta política se actualizará cuando cambien las funciones o la forma de tratar la información. ' +
      'La fecha de la última actualización se indica en esta página. Puedes consultar la versión vigente en ' +
      'cualquier momento a través del enlace «Política de privacidad» en el pie de página del sitio.',
    ru: 'Эта политика будет обновляться при изменении функций или порядка обработки информации. Дата последнего ' +
      'обновления указана на этой странице. Актуальная версия всегда доступна по ссылке ' +
      '«Политика конфиденциальности» в нижней части сайта.',
    pl: 'Polityka zostanie zaktualizowana, gdy zmienią się funkcje lub sposób postępowania z informacjami. ' +
      'Data ostatniej aktualizacji jest podana na tej stronie. Aktualną wersję możesz w dowolnym momencie ' +
      'znaleźć pod linkiem „Polityka prywatności” w stopce witryny.',
    'pt-BR': 'Esta política será atualizada se os recursos ou as práticas de tratamento de informações mudarem. ' +
      'A data da última atualização aparece nesta página. Você pode consultar a versão atual a qualquer momento ' +
      'pelo link “Política de privacidade” no rodapé do site.',
  },
} as const satisfies MessageTable
