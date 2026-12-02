// ===== الجمل الشائعة (مصنفة موضوعياً) =====
export interface Sentence {
  en: string
  ar: string
}

export interface SentenceCategory {
  id: string
  title: string
  icon: string
  sentences: Sentence[]
}

export const SENTENCE_CATEGORIES: SentenceCategory[] = [
  {
    id: 'greetings',
    title: 'التحيات',
    icon: '👋',
    sentences: [
      { en: 'Hello!', ar: 'مرحباً!' },
      { en: 'Good morning', ar: 'صباح الخير' },
      { en: 'Good evening', ar: 'مساء الخير' },
      { en: 'Good night', ar: 'تصبح على خير' },
      { en: 'How are you?', ar: 'كيف حالك؟' },
      { en: "I'm fine, thank you", ar: 'أنا بخير، شكراً' },
      { en: 'Nice to meet you', ar: 'سعيد بلقائك' },
      { en: 'See you later', ar: 'أراك لاحقاً' },
      { en: 'Welcome!', ar: 'أهلاً وسهلاً!' },
      { en: 'Goodbye', ar: 'وداعاً' },
    ],
  },
  {
    id: 'intro',
    title: 'التعريف بالنفس',
    icon: '🙂',
    sentences: [
      { en: 'My name is Ali', ar: 'اسمي علي' },
      { en: 'I am from Libya', ar: 'أنا من ليبيا' },
      { en: 'I am 25 years old', ar: 'عمري 25 سنة' },
      { en: 'I live in Tripoli', ar: 'أعيش في طرابلس' },
      { en: 'I study English', ar: 'أدرس الإنجليزية' },
      { en: 'I work as a teacher', ar: 'أعمل معلماً' },
      { en: 'What is your name?', ar: 'ما اسمك؟' },
      { en: 'Where are you from?', ar: 'من أين أنت؟' },
      { en: 'I speak Arabic and English', ar: 'أتحدث العربية والإنجليزية' },
      { en: 'Pleased to meet you', ar: 'تشرفت بمعرفتك' },
    ],
  },
  {
    id: 'restaurant',
    title: 'في المطعم',
    icon: '🍽️',
    sentences: [
      { en: 'I would like a coffee, please', ar: 'أريد قهوة من فضلك' },
      { en: 'The menu, please', ar: 'القائمة من فضلك' },
      { en: 'How much is it?', ar: 'كم السعر؟' },
      { en: 'The food is delicious', ar: 'الطعام لذيذ' },
      { en: 'Can I have the bill?', ar: 'هل يمكنني الحصول على الفاتورة؟' },
      { en: 'I am hungry', ar: 'أنا جائع' },
      { en: 'A table for two, please', ar: 'طاولة لشخصين من فضلك' },
      { en: 'Waiter!', ar: 'أيها النادل!' },
    ],
  },
  {
    id: 'shopping',
    title: 'التسوق',
    icon: '🛍️',
    sentences: [
      { en: 'How much does this cost?', ar: 'كم يكلف هذا؟' },
      { en: 'It is too expensive', ar: 'إنه غالٍ جداً' },
      { en: 'Do you have a bigger size?', ar: 'هل لديك مقاس أكبر؟' },
      { en: 'I want to buy this', ar: 'أريد شراء هذا' },
      { en: 'Where is the fitting room?', ar: 'أين غرفة القياس؟' },
      { en: 'Can I pay by card?', ar: 'هل يمكنني الدفع بالبطاقة؟' },
      { en: "I'm just looking, thanks", ar: 'أتفرج فقط، شكراً' },
      { en: "That's a good price", ar: 'هذا سعر جيد' },
    ],
  },
  {
    id: 'travel',
    title: 'السفر',
    icon: '✈️',
    sentences: [
      { en: 'Where is the airport?', ar: 'أين المطار؟' },
      { en: 'I need a taxi', ar: 'أحتاج سيارة أجرة' },
      { en: 'One ticket to London, please', ar: 'تذكرة واحدة إلى لندن من فضلك' },
      { en: 'What time is the flight?', ar: 'متى موعد الرحلة؟' },
      { en: 'I lost my passport', ar: 'فقدت جواز سفري' },
      { en: 'Is this seat free?', ar: 'هل هذا المقعد فارغ؟' },
      { en: 'Where is the bus station?', ar: 'أين محطة الحافلات؟' },
      { en: 'The train is late', ar: 'القطار متأخر' },
    ],
  },
  {
    id: 'help',
    title: 'طلب المساعدة',
    icon: '🆘',
    sentences: [
      { en: 'Can you help me?', ar: 'هل يمكنك مساعدتي؟' },
      { en: "I don't understand", ar: 'لا أفهم' },
      { en: 'Please speak slowly', ar: 'تكلّم ببطء من فضلك' },
      { en: 'Can you repeat that?', ar: 'هل يمكنك إعادة ذلك؟' },
      { en: 'I need a doctor', ar: 'أحتاج طبيباً' },
      { en: 'Call the police!', ar: 'اتصل بالشرطة!' },
      { en: 'Where is the pharmacy?', ar: 'أين الصيدلية؟' },
      { en: "It's an emergency", ar: 'إنها حالة طارئة' },
    ],
  },
  {
    id: 'time',
    title: 'الوقت',
    icon: '⏰',
    sentences: [
      { en: 'What time is it?', ar: 'كم الساعة؟' },
      { en: "It is three o'clock", ar: 'الساعة الثالثة' },
      { en: 'Today is Monday', ar: 'اليوم هو الاثنين' },
      { en: 'I will come tomorrow', ar: 'سآتي غداً' },
      { en: 'See you next week', ar: 'أراك الأسبوع القادم' },
      { en: 'The meeting is at nine', ar: 'الاجتماع في التاسعة' },
      { en: 'I wake up early', ar: 'أستيقظ مبكراً' },
      { en: 'Time flies!', ar: 'الوقت يمر بسرعة!' },
    ],
  },
  {
    id: 'feelings',
    title: 'المشاعر',
    icon: '😊',
    sentences: [
      { en: 'I am happy', ar: 'أنا سعيد' },
      { en: 'I am tired', ar: 'أنا متعب' },
      { en: 'I am sad', ar: 'أنا حزين' },
      { en: 'I am excited', ar: 'أنا متحمس' },
      { en: 'I am afraid', ar: 'أنا خائف' },
      { en: 'I am angry', ar: 'أنا غاضب' },
      { en: "Don't worry", ar: 'لا تقلق' },
      { en: 'Everything will be fine', ar: 'كل شيء سيكون بخير' },
    ],
  },
]
