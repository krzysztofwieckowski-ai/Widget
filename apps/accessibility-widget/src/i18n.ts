import type { Language } from './types';

const en = {
  widgetTitle: 'Accessibility assistance',
  closeWidget: 'Close assistance widget',
  changeLanguage: 'Change language',
  back: 'Back',

  welcomeTitle: 'Do you need assistance?',
  welcomeDescription: 'We can help you connect with a partner and a sign language translator.',
  nameLabel: 'Your name',
  nameError: 'Please enter your name.',
  welcomeButton: 'Request assistance',

  requestTitle: 'How the assistance works',
  requestDescription: 'One request connects you with both of these people in the same video call:',
  partner: 'Partner',
  partnerName: 'Khalid Al-Harbi',
  partnerDescription: 'A representative who helps you with your request.',
  translator: 'Translator',
  translatorDescription: 'Helps you communicate with the partner.',
  communicationMethod: 'Communication method',
  videoCall: 'Video call',
  startCall: 'Start video call',

  unavailableTitle: 'Assistance is not available right now',
  unavailableDescription:
    'We could not find an available partner and translator for you at the moment. Please try again in a few minutes.',
  unavailableNote: 'No call was started.',
  tryAgain: 'Try again',

  offlineTitle: 'Support is currently unavailable',
  offlineDescription:
    'Our partners and sign language translators are not available at the moment, so a video call cannot be started. Please come back later.',
  offlineNote: 'You do not need to do anything now.',

  callTitle: 'Assistance call',
  callParticipants: '3 participants',
  callSharedNote: 'You, the partner and the translator',
  callDuration: 'Call duration',
  callNotStarted: 'Not started',
  waitingForParticipants: 'Waiting for everyone to join',
  lobbyNote: 'The call starts, with video, when your partner and the translator have joined.',
  lobbySearching: 'Looking for an available partner and translator...',
  lobbyTranslatorConnecting: 'Translator found. Connecting...',
  lobbyPartnerSearching: 'The translator joined. Waiting for your partner...',
  lobbyPartnerConnecting: 'Your partner was found. Connecting...',
  callStarted: 'Everyone joined. The call has started.',
  stateConnected: 'Connected',
  stateSearching: 'Searching...',
  stateConnecting: 'Connecting...',
  leaveCall: 'Leave',
  you: 'You',
  user: 'User',
  micOff: 'Microphone off',
  cameraOff: 'Camera off',
  callControls: 'Call controls',
  mute: 'Mute',
  camera: 'Camera',
  endCall: 'End call',
  endCallTitle: 'End this call?',
  endCallDescription: 'The call will end for everyone: the translator, the partner and you.',
  leaveCallTitle: 'Leave before the call starts?',
  leaveCallDescription: 'The call has not started yet. If you leave, it will be cancelled for the translator and the partner.',
  cancel: 'Cancel',

  endedTitle: 'Call ended',
  endedDescription: 'Thank you for using the assistance service.',
  rateCall: 'How would you rate this call?',
  starLabel: (stars: number) => `${stars} out of 5`,
  ratingThanks: (stars: number) => `You rated the call ${stars} out of 5. Thank you for your feedback!`,
  close: 'Close',
};

export type Translation = typeof en;

const ar: Translation = {
  widgetTitle: 'خدمة المساعدة',
  closeWidget: 'إغلاق نافذة المساعدة',
  changeLanguage: 'تغيير اللغة',
  back: 'رجوع',

  welcomeTitle: 'هل تحتاج إلى مساعدة؟',
  welcomeDescription: 'يمكننا مساعدتك في التواصل مع الشريك ومترجم لغة الإشارة.',
  nameLabel: 'اسمك',
  nameError: 'يرجى إدخال اسمك.',
  welcomeButton: 'طلب المساعدة',

  requestTitle: 'كيف تعمل المساعدة',
  requestDescription: 'طلب واحد يوصلك بالشخصين التاليين في مكالمة فيديو واحدة:',
  partner: 'الشريك',
  partnerName: 'خالد الحربي',
  partnerDescription: 'ممثل يساعدك في طلبك.',
  translator: 'المترجم',
  translatorDescription: 'يساعدك على التواصل مع الشريك.',
  communicationMethod: 'طريقة التواصل',
  videoCall: 'مكالمة فيديو',
  startCall: 'بدء مكالمة الفيديو',

  unavailableTitle: 'المساعدة غير متاحة حالياً',
  unavailableDescription:
    'لم نتمكن من إيجاد شريك ومترجم متاحين لك في الوقت الحالي. يرجى المحاولة مرة أخرى بعد بضع دقائق.',
  unavailableNote: 'لم تبدأ أي مكالمة.',
  tryAgain: 'حاول مرة أخرى',

  offlineTitle: 'الدعم غير متاح حالياً',
  offlineDescription:
    'الشركاء ومترجمو لغة الإشارة غير متاحين في الوقت الحالي، لذلك لا يمكن بدء مكالمة فيديو. يرجى العودة لاحقاً.',
  offlineNote: 'لا تحتاج إلى القيام بأي شيء الآن.',

  callTitle: 'مكالمة المساعدة',
  callParticipants: '3 مشاركين',
  callSharedNote: 'أنت والشريك والمترجم',
  callDuration: 'مدة المكالمة',
  callNotStarted: 'لم تبدأ',
  waitingForParticipants: 'في انتظار انضمام الجميع',
  lobbyNote: 'تبدأ المكالمة، مع الفيديو، عند انضمام الشريك والمترجم.',
  lobbySearching: 'جاري البحث عن شريك ومترجم متاحين...',
  lobbyTranslatorConnecting: 'تم العثور على مترجم. جاري الاتصال...',
  lobbyPartnerSearching: 'انضم المترجم. في انتظار الشريك...',
  lobbyPartnerConnecting: 'تم العثور على الشريك. جاري الاتصال...',
  callStarted: 'انضم الجميع. بدأت المكالمة.',
  stateConnected: 'متصل',
  stateSearching: 'جاري البحث...',
  stateConnecting: 'جاري الاتصال...',
  leaveCall: 'مغادرة',
  you: 'أنت',
  user: 'المستخدم',
  micOff: 'الميكروفون مغلق',
  cameraOff: 'الكاميرا مغلقة',
  callControls: 'أدوات التحكم في المكالمة',
  mute: 'كتم الصوت',
  camera: 'الكاميرا',
  endCall: 'إنهاء المكالمة',
  endCallTitle: 'هل تريد إنهاء هذه المكالمة؟',
  endCallDescription: 'ستنتهي المكالمة للجميع: المترجم، والشريك، وأنت.',
  leaveCallTitle: 'هل تريد المغادرة قبل بدء المكالمة؟',
  leaveCallDescription: 'لم تبدأ المكالمة بعد. إذا غادرت، فسيتم إلغاؤها للمترجم والشريك.',
  cancel: 'إلغاء',

  endedTitle: 'انتهت المكالمة',
  endedDescription: 'شكراً لاستخدام خدمة المساعدة.',
  rateCall: 'كيف تقيّم هذه المكالمة؟',
  starLabel: (stars: number) => `${stars} من 5`,
  ratingThanks: (stars: number) => `قيّمت المكالمة ${stars} من 5. شكراً لملاحظاتك!`,
  close: 'إغلاق',
};

export const translations: Record<Language, Translation> = { ar, en };

export function getDirection(language: Language): 'rtl' | 'ltr' {
  return language === 'ar' ? 'rtl' : 'ltr';
}
