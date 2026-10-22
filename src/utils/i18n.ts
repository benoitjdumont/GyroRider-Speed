/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type LanguageCode = 'en' | 'fr' | 'es' | 'de' | 'zh' | 'ja' | 'pt' | 'it' | 'ru' | 'ar';

export interface LanguageDef {
  code: LanguageCode;
  name: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageDef[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'Français', flag: '🇨🇦' },
  { code: 'es', name: 'Español', flag: '🇲🇽' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
];

export const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    app_title: 'RideHorn',
    app_subtitle: 'Custom Sound Horn for Kids & Riders',
    sound_horn: 'SOUND HORN!',
    hold_to_honk: 'Hold or Tap to Honk!',
    blasting: 'BLASTING!',
    upload_prompt_title: 'No Sound File Uploaded',
    upload_prompt_desc: 'Tap below to select your sound file (MP3, WAV, OGG, M4A)',
    upload_sound_btn: 'Upload Sound File',
    add_another_sound: '+ Upload Another Sound',
    active_sound: 'Active Sound',
    loop_on_hold: 'Loop Sound while Holding',
    delete_sound: 'Delete',
    
    // Remote & RideHorn features
    remote_connected: 'Bluetooth Remote / Controller Connected',
    remote_hint: 'Press any button on your handlebar remote to honk',
    keep_awake: 'Keep Screen Awake (WakeLock)',
    
    // Background Customization
    theme_heading: 'Background Customization',
    bg_color: 'Background Color',
    pick_any_color: 'Pick Any Color',
    bg_image: 'Background Image',
    upload_bg_image: 'Upload Background Image',
    remove_bg_image: 'Remove Image',
    bg_dim: 'Background Dimming',
    reset_theme: 'Reset to Default',

    // Settings
    settings_title: 'RideHorn Settings',
    settings_volume: 'Horn Volume & Boost',
    settings_language: 'Language',
    settings_shake: 'Shake Phone to Honk',
    settings_tap_screen: 'Tap Anywhere on Screen to Honk',
    settings_haptics: 'Vibration & Haptics',
    settings_install_app: 'Install as App (1-Tap Free)',
    settings_close: 'Done',
    settings_privacy: 'Privacy Policy',

    // Credits
    credits: 'Created by AI with the help of EUC Rider',
    free_unlocked: '100% Free · Custom Sounds Only',
  },

  fr: {
    app_title: 'RideHorn',
    app_subtitle: 'Klaxon Personnalisé pour Enfants & Cyclistes',
    sound_horn: 'KLAXONNER !',
    hold_to_honk: 'Maintiens ou tape pour sonner !',
    blasting: 'EN COURS !',
    upload_prompt_title: 'Aucun son téléversé',
    upload_prompt_desc: 'Cliquez ci-dessous pour choisir votre fichier audio (MP3, WAV, OGG, M4A)',
    upload_sound_btn: 'Téléverser un fichier audio',
    add_another_sound: '+ Ajouter un autre son',
    active_sound: 'Son actif',
    loop_on_hold: 'Répéter le son en maintenant',
    delete_sound: 'Supprimer',

    remote_connected: 'Télécommande Bluetooth connectée',
    remote_hint: 'Appuyez sur un bouton de votre manette pour klaxonner',
    keep_awake: 'Garder l’écran allumé en roulant',

    theme_heading: 'Personnalisation de l’arrière-plan',
    bg_color: 'Couleur d’arrière-plan',
    pick_any_color: 'Choisir n’importe quelle couleur',
    bg_image: 'Image d’arrière-plan',
    upload_bg_image: 'Téléverser une image de fond',
    remove_bg_image: 'Supprimer l’image',
    bg_dim: 'Assombrissement de l’image',
    reset_theme: 'Réinitialiser',

    settings_title: 'Réglages de RideHorn',
    settings_volume: 'Volume et amplification',
    settings_language: 'Langue',
    settings_shake: 'Secouer pour klaxonner',
    settings_tap_screen: 'Toucher l’écran pour sonner',
    settings_haptics: 'Vibrations tactiles',
    settings_install_app: 'Installer l’application (Gratuit)',
    settings_close: 'Fermer',
    settings_privacy: 'Politique de confidentialité',

    credits: 'Created by AI with the help of EUC Rider',
    free_unlocked: '100% Gratuit · Sons personnalisés uniquement',
  },

  es: {
    app_title: 'RideHorn',
    app_subtitle: 'Bocina Personalizada para Niños y Rodadores',
    sound_horn: '¡TOCAR BOCINA!',
    hold_to_honk: '¡Mantén o toca para sonar!',
    blasting: '¡SONANDO!',
    upload_prompt_title: 'Sin sonido cargado',
    upload_prompt_desc: 'Toca abajo para seleccionar tu archivo de sonido (MP3, WAV, OGG, M4A)',
    upload_sound_btn: 'Subir archivo de sonido',
    add_another_sound: '+ Subir otro sonido',
    active_sound: 'Sonido activo',
    loop_on_hold: 'Repetir sonido al mantener presionado',
    delete_sound: 'Eliminar',

    remote_connected: 'Control remoto Bluetooth conectado',
    remote_hint: 'Presiona cualquier botón en el control para sonar',
    keep_awake: 'Mantener pantalla encendida',

    theme_heading: 'Personalizar fondo',
    bg_color: 'Color de fondo',
    pick_any_color: 'Elegir cualquier color',
    bg_image: 'Imagen de fondo',
    upload_bg_image: 'Subir imagen de fondo',
    remove_bg_image: 'Quitar imagen',
    bg_dim: 'Oscurecimiento de imagen',
    reset_theme: 'Restablecer fondo',

    settings_title: 'Ajustes de RideHorn',
    settings_volume: 'Volumen y amplificación',
    settings_language: 'Idioma',
    settings_shake: 'Agitar celular para sonar',
    settings_tap_screen: 'Tocar pantalla en cualquier lugar',
    settings_haptics: 'Vibración y rebote táctil',
    settings_install_app: 'Instalar App (1-Toque Gratis)',
    settings_close: 'Listo',
    settings_privacy: 'Política de privacidad',

    credits: 'Created by AI with the help of EUC Rider',
    free_unlocked: '100% Gratis · Solo sonidos propios',
  },

  de: {
    app_title: 'RideHorn',
    app_subtitle: 'Eigene Hupe für Kinder & Fahrer',
    sound_horn: 'HUPEN!',
    hold_to_honk: 'Halten oder tippen zum Hupen!',
    blasting: 'HUPT!',
    upload_prompt_title: 'Kein Ton hochgeladen',
    upload_prompt_desc: 'Wähle unten deine Tondatei aus (MP3, WAV, OGG, M4A)',
    upload_sound_btn: 'Tondatei hochladen',
    add_another_sound: '+ Weiteren Ton hochladen',
    active_sound: 'Aktiver Ton',
    loop_on_hold: 'Ton beim Halten wiederholen',
    delete_sound: 'Löschen',

    remote_connected: 'Bluetooth-Fernbedienung verbunden',
    remote_hint: 'Drücke eine Taste auf der Fernbedienung zum Hupen',
    keep_awake: 'Bildschirm eingeschaltet lassen',

    theme_heading: 'Hintergrund anpassen',
    bg_color: 'Hintergrundfarbe',
    pick_any_color: 'Beliebige Farbe wählen',
    bg_image: 'Hintergrundbild',
    upload_bg_image: 'Hintergrundbild hochladen',
    remove_bg_image: 'Bild entfernen',
    bg_dim: 'Bild abdunkeln',
    reset_theme: 'Zurücksetzen',

    settings_title: 'RideHorn Einstellungen',
    settings_volume: 'Lautstärke & Verstärkung',
    settings_language: 'Sprache',
    settings_shake: 'Schütteln zum Hupen',
    settings_tap_screen: 'Überall auf Bildschirm tippen',
    settings_haptics: 'Vibration & Haptik',
    settings_install_app: 'App installieren (Gratis)',
    settings_close: 'Fertig',
    settings_privacy: 'Datenschutz',

    credits: 'Created by AI with the help of EUC Rider',
    free_unlocked: '100% Kostenlos · Nur eigene Töne',
  },

  zh: {
    app_title: 'RideHorn',
    app_subtitle: '儿童与骑行者专属自定义喇叭',
    sound_horn: '按喇叭！',
    hold_to_honk: '长按或轻点发声！',
    blasting: '正在鸣响！',
    upload_prompt_title: '尚未上传声音文件',
    upload_prompt_desc: '点击下方选择您喜欢的音频文件（支持 MP3、WAV、OGG、M4A）',
    upload_sound_btn: '上传自定义音频',
    add_another_sound: '+ 上传另一个声音',
    active_sound: '当前声音',
    loop_on_hold: '长按时循环播放',
    delete_sound: '删除',

    remote_connected: '蓝牙遥控手柄已连接',
    remote_hint: '按手柄上的任意按键即可触发喇叭',
    keep_awake: '骑行时保持屏幕常亮',

    theme_heading: '个性化背景定制',
    bg_color: '背景颜色',
    pick_any_color: '任选任何颜色',
    bg_image: '背景图片',
    upload_bg_image: '上传自定义背景图',
    remove_bg_image: '移除背景图',
    bg_dim: '背景图片变暗遮罩',
    reset_theme: '重置默认背景',

    settings_title: 'RideHorn 设置',
    settings_volume: '喇叭音量增强',
    settings_language: '语言选择',
    settings_shake: '摇晃手机鸣响',
    settings_tap_screen: '点击全屏任意位置发声',
    settings_haptics: '触感震动反馈',
    settings_install_app: '一键免费安装手机应用',
    settings_close: '完成',
    settings_privacy: '隐私政策',

    credits: 'Created by AI with the help of EUC Rider',
    free_unlocked: '100% 完全免费 · 纯自定义声音',
  },

  ja: {
    app_title: 'RideHorn',
    app_subtitle: '子供とライダーのためのカスタムホーン',
    sound_horn: 'ホーンを鳴らす！',
    hold_to_honk: '長押しまたはタップで鳴ります！',
    blasting: '鳴動中！',
    upload_prompt_title: '音声ファイルが未選択です',
    upload_prompt_desc: '下をタップしてお好みの音声（MP3, WAV, OGG, M4A）を選択してください',
    upload_sound_btn: '音声ファイルをアップロード',
    add_another_sound: '+ 別の音声をアップロード',
    active_sound: '選択中のサウンド',
    loop_on_hold: '長押し中にループ再生',
    delete_sound: '削除',

    remote_connected: 'Bluetoothリモコン接続中',
    remote_hint: 'ハンドルのリモコンボタンを押してホーンを鳴らせます',
    keep_awake: '走行中に画面を常時点灯',

    theme_heading: '背景のカスタマイズ',
    bg_color: '背景色',
    pick_any_color: '好きな色を選択',
    bg_image: '背景画像',
    upload_bg_image: '背景画像をアップロード',
    remove_bg_image: '画像を削除',
    bg_dim: '画像の明るさ調整',
    reset_theme: 'リセット',

    settings_title: 'RideHorn 設定',
    settings_volume: '音量とブースト',
    settings_language: '言語',
    settings_shake: 'スマホを振って鳴らす',
    settings_tap_screen: '画面のどこでもタップで鳴らす',
    settings_haptics: '振動フィードバック',
    settings_install_app: 'アプリをインストール（無料）',
    settings_close: '完了',
    settings_privacy: 'プライバシーポリシー',

    credits: 'Created by AI with the help of EUC Rider',
    free_unlocked: '100% 完全無料 · カスタムサウンド専用',
  },

  pt: {
    app_title: 'RideHorn',
    app_subtitle: 'Buzina Personalizada para Crianças & Rodas',
    sound_horn: 'TOCAR BUZINA!',
    hold_to_honk: 'Segure ou toque para buzinar!',
    blasting: 'TOCANDO!',
    upload_prompt_title: 'Nenhum som enviado',
    upload_prompt_desc: 'Toque abaixo para selecionar seu arquivo de áudio (MP3, WAV, OGG, M4A)',
    upload_sound_btn: 'Enviar arquivo de som',
    add_another_sound: '+ Enviar outro som',
    active_sound: 'Som ativo',
    loop_on_hold: 'Repetir enquanto segurar',
    delete_sound: 'Excluir',

    remote_connected: 'Controle Bluetooth conectado',
    remote_hint: 'Pressione qualquer botão no controle para buzinar',
    keep_awake: 'Manter tela ligada ao pedalar',

    theme_heading: 'Personalização de Fundo',
    bg_color: 'Cor de fundo',
    pick_any_color: 'Escolha qualquer cor',
    bg_image: 'Imagem de fundo',
    upload_bg_image: 'Enviar imagem de fundo',
    remove_bg_image: 'Remover imagem',
    bg_dim: 'Escurecimento do fundo',
    reset_theme: 'Restaurar padrão',

    settings_title: 'Configurações do RideHorn',
    settings_volume: 'Volume e amplificação',
    settings_language: 'Idioma',
    settings_shake: 'Sacudir o celular para buzinar',
    settings_tap_screen: 'Tocar em qualquer lugar da tela',
    settings_haptics: 'Vibração tátil',
    settings_install_app: 'Instalar App (Grátis)',
    settings_close: 'Pronto',
    settings_privacy: 'Política de privacidade',

    credits: 'Created by AI with the help of EUC Rider',
    free_unlocked: '100% Gratuito · Sons próprios',
  },

  it: {
    app_title: 'RideHorn',
    app_subtitle: 'Clacson Personalizzato per Bambini & Bici',
    sound_horn: 'SUONA IL CLACSON!',
    hold_to_honk: 'Tieni premuto o tocca per suonare!',
    blasting: 'IN AZIONE!',
    upload_prompt_title: 'Nessun suono caricato',
    upload_prompt_desc: 'Tocca sotto per selezionare il file audio (MP3, WAV, OGG, M4A)',
    upload_sound_btn: 'Carica file audio',
    add_another_sound: '+ Carica un altro suono',
    active_sound: 'Suono attivo',
    loop_on_hold: 'Ripeti suono tenendo premuto',
    delete_sound: 'Elimina',

    remote_connected: 'Telecomando Bluetooth connesso',
    remote_hint: 'Premi qualsiasi pulsante sul telecomando per suonare',
    keep_awake: 'Mantieni schermo sempre attivo',

    theme_heading: 'Personalizzazione sfondo',
    bg_color: 'Colore di sfondo',
    pick_any_color: 'Scegli qualsiasi colore',
    bg_image: 'Immagine di sfondo',
    upload_bg_image: 'Carica immagine di sfondo',
    remove_bg_image: 'Rimuovi immagine',
    bg_dim: 'Oscuramento sfondo',
    reset_theme: 'Ripristina predefinito',

    settings_title: 'Impostazioni RideHorn',
    settings_volume: 'Volume e amplificazione',
    settings_language: 'Lingua',
    settings_shake: 'Scuoti il telefono per suonare',
    settings_tap_screen: 'Tocca lo schermo ovunque',
    settings_haptics: 'Feedback vibrazione',
    settings_install_app: 'Installa App (Gratis)',
    settings_close: 'Fatto',
    settings_privacy: 'Informativa sulla privacy',

    credits: 'Created by AI with the help of EUC Rider',
    free_unlocked: '100% Gratuito · Solo suoni personalizzati',
  },

  ru: {
    app_title: 'RideHorn',
    app_subtitle: 'Свой гудок для детей и райдеров',
    sound_horn: 'ПОГУДЕТЬ!',
    hold_to_honk: 'Удерживай или нажимай!',
    blasting: 'ГУДИТ!',
    upload_prompt_title: 'Звуковой файл не загружен',
    upload_prompt_desc: 'Нажмите ниже, чтобы выбрать аудиофайл (MP3, WAV, OGG, M4A)',
    upload_sound_btn: 'Загрузить свой звук',
    add_another_sound: '+ Добавить еще звук',
    active_sound: 'Текущий звук',
    loop_on_hold: 'Зацикливать при удержании',
    delete_sound: 'Удалить',

    remote_connected: 'Bluetooth-пульт подключен',
    remote_hint: 'Нажмите любую кнопку на пульте для гудка',
    keep_awake: 'Не выключать экран во время езды',

    theme_heading: 'Настройка фона',
    bg_color: 'Цвет фона',
    pick_any_color: 'Выбрать любой цвет',
    bg_image: 'Фоновое изображение',
    upload_bg_image: 'Загрузить фоновую картинку',
    remove_bg_image: 'Удалить картинку',
    bg_dim: 'Затемнение фона',
    reset_theme: 'Сбросить фон',

    settings_title: 'Настройки RideHorn',
    settings_volume: 'Громкость и усиление',
    settings_language: 'Язык',
    settings_shake: 'Встряхнуть телефон для гудка',
    settings_tap_screen: 'Касание экрана в любом месте',
    settings_haptics: 'Вибрация и тактильный отклик',
    settings_install_app: 'Установить приложение (Бесплатно)',
    settings_close: 'Готово',
    settings_privacy: 'Политика конфиденциальности',

    credits: 'Created by AI with the help of EUC Rider',
    free_unlocked: '100% Бесплатно · Только ваши звуки',
  },

  ar: {
    app_title: 'RideHorn',
    app_subtitle: 'بوق مخصص للأطفال والفرسان',
    sound_horn: 'إطلاق البوق!',
    hold_to_honk: 'اضغط أو استمر بالضغط لإطلاق الصوت!',
    blasting: 'يطلق الآن!',
    upload_prompt_title: 'لم يتم رفع ملف صوتي',
    upload_prompt_desc: 'انقر بالأسفل لاختيار ملف الصوت المفضل لديك (MP3, WAV, OGG, M4A)',
    upload_sound_btn: 'رفع ملف صوتي مخصص',
    add_another_sound: '+ رفع صوت آخر',
    active_sound: 'الصوت النشط',
    loop_on_hold: 'تكرار الصوت أثناء الضغط',
    delete_sound: 'حذف',

    remote_connected: 'جهاز التحكم عن بعد متصل',
    remote_hint: 'اضغط على أي زر في جهاز التحكم لإطلاق الصوت',
    keep_awake: 'إبقاء الشاشة مضاءة أثناء الركوب',

    theme_heading: 'تخصيص الخلفية',
    bg_color: 'لون الخلفية',
    pick_any_color: 'اختر أي لون تريده',
    bg_image: 'صورة الخلفية',
    upload_bg_image: 'رفع صورة للخلفية',
    remove_bg_image: 'حذف الصورة',
    bg_dim: 'تعتيم صورة الخلفية',
    reset_theme: 'استعادة الافتراضي',

    settings_title: 'إعدادات RideHorn',
    settings_volume: 'مستوى الصوت والتضخيم',
    settings_language: 'اللغة',
    settings_shake: 'هز الهاتف لإطلاق الصوت',
    settings_tap_screen: 'النقر في أي مكان بالشاشة',
    settings_haptics: 'الاهتزاز والتفاعل اللمسي',
    settings_install_app: 'تثبيت التطبيق بنقرة واحدة',
    settings_close: 'تم',
    settings_privacy: 'سياسة الخصوصية',

    credits: 'Created by AI with the help of EUC Rider',
    free_unlocked: '100% مجاني بالكامل · أصوات مخصصة فقط',
  },
};

export function getInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem('ridehorn_language');
    if (saved && saved in TRANSLATIONS) return saved as LanguageCode;

    const navLang = navigator.language?.toLowerCase() || 'en';
    if (navLang.startsWith('fr')) return 'fr';
    if (navLang.startsWith('es')) return 'es';
    if (navLang.startsWith('de')) return 'de';
    if (navLang.startsWith('zh')) return 'zh';
    if (navLang.startsWith('ja')) return 'ja';
    if (navLang.startsWith('pt')) return 'pt';
    if (navLang.startsWith('it')) return 'it';
    if (navLang.startsWith('ru')) return 'ru';
    if (navLang.startsWith('ar')) return 'ar';
  } catch {
    // fallback
  }
  return 'en';
}

export function translate(lang: LanguageCode, key: string): string {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key] || key;
}
