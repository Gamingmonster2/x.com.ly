// ===== سيناريوهات المحادثة (تدريب تفاعلي) =====
export interface ChatOption {
  text: string
  correct: boolean
}

export interface ChatStep {
  bot: string
  botAr: string
  options: ChatOption[]
}

export interface Scenario {
  id: string
  title: string
  icon: string
  color: string
  steps: ChatStep[]
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'airport',
    title: 'في المطار',
    icon: '✈️',
    color: '#2d7ff9',
    steps: [
      {
        bot: 'Good morning! Where are you flying to today?',
        botAr: 'صباح الخير! إلى أين تسافر اليوم؟',
        options: [
          { text: 'I am flying to London.', correct: true },
          { text: 'I like pizza.', correct: false },
          { text: 'My name is Ahmed.', correct: false },
        ],
      },
      {
        bot: 'May I see your passport, please?',
        botAr: 'هل يمكنني رؤية جواز سفرك من فضلك؟',
        options: [
          { text: 'It is raining.', correct: false },
          { text: 'Here you are.', correct: true },
          { text: 'Good night.', correct: false },
        ],
      },
      {
        bot: 'How many bags are you checking in?',
        botAr: 'كم حقيبة ستسجل؟',
        options: [
          { text: 'Just one bag.', correct: true },
          { text: 'I am 30 years old.', correct: false },
          { text: 'Yes, please.', correct: false },
        ],
      },
      {
        bot: 'Your seat is 14A, next to the window.',
        botAr: 'مقعدك 14A بجانب النافذة.',
        options: [
          { text: 'Where is the beach?', correct: false },
          { text: "I don't like tea.", correct: false },
          { text: 'Thank you very much.', correct: true },
        ],
      },
      {
        bot: 'Have a nice flight!',
        botAr: 'رحلة سعيدة!',
        options: [
          { text: 'Thanks, goodbye!', correct: true },
          { text: 'What time is it?', correct: false },
          { text: 'I am hungry.', correct: false },
        ],
      },
    ],
  },
  {
    id: 'restaurant',
    title: 'في المطعم',
    icon: '🍽️',
    color: '#ff7043',
    steps: [
      {
        bot: 'Hello! Welcome to our restaurant.',
        botAr: 'مرحباً! أهلاً بك في مطعمنا.',
        options: [
          { text: 'Hello! A table for two, please.', correct: true },
          { text: 'I have a dog.', correct: false },
          { text: 'It is very cold.', correct: false },
        ],
      },
      {
        bot: 'Here is the menu. What would you like to drink?',
        botAr: 'هذه القائمة. ماذا تريد أن تشرب؟',
        options: [
          { text: 'I would like some water, please.', correct: true },
          { text: 'The train is late.', correct: false },
          { text: 'See you tomorrow.', correct: false },
        ],
      },
      {
        bot: 'Are you ready to order?',
        botAr: 'هل أنت جاهز للطلب؟',
        options: [
          { text: 'No, I am sleeping.', correct: false },
          { text: 'Yes, I would like the grilled chicken.', correct: true },
          { text: 'Where is the bank?', correct: false },
        ],
      },
      {
        bot: 'How is the food?',
        botAr: 'كيف الطعام؟',
        options: [
          { text: 'It is delicious, thank you!', correct: true },
          { text: 'My name is Sarah.', correct: false },
          { text: 'I lost my keys.', correct: false },
        ],
      },
      {
        bot: 'Would you like dessert?',
        botAr: 'هل تريد حلوى؟',
        options: [
          { text: 'No, thank you. The bill, please.', correct: true },
          { text: 'Yes, I have two brothers.', correct: false },
          { text: 'It is Monday today.', correct: false },
        ],
      },
    ],
  },
  {
    id: 'friend',
    title: 'التعارف',
    icon: '🤝',
    color: '#58cc02',
    steps: [
      {
        bot: 'Hi! I am Sarah. What is your name?',
        botAr: 'مرحباً! أنا سارة. ما اسمك؟',
        options: [
          { text: 'Nice to meet you, I am Ali.', correct: true },
          { text: 'The food is hot.', correct: false },
          { text: 'I am from the airport.', correct: false },
        ],
      },
      {
        bot: 'Where are you from, Ali?',
        botAr: 'من أين أنت يا علي؟',
        options: [
          { text: 'I am from Libya.', correct: true },
          { text: 'I am a doctor.', correct: false },
          { text: 'It is three o\'clock.', correct: false },
        ],
      },
      {
        bot: 'Do you speak English?',
        botAr: 'هل تتحدث الإنجليزية؟',
        options: [
          { text: 'Yes, a little. I am learning.', correct: true },
          { text: 'No, I am a cat.', correct: false },
          { text: 'The sky is blue.', correct: false },
        ],
      },
      {
        bot: "That's great! What do you do?",
        botAr: 'هذا رائع! ماذا تعمل؟',
        options: [
          { text: 'I work as an engineer.', correct: true },
          { text: 'I am very tired.', correct: false },
          { text: 'Good morning.', correct: false },
        ],
      },
      {
        bot: 'Do you like music?',
        botAr: 'هل تحب الموسيقى؟',
        options: [
          { text: 'Yes, I love it!', correct: true },
          { text: 'The bus is late.', correct: false },
          { text: 'I need water.', correct: false },
        ],
      },
    ],
  },
  {
    id: 'hotel',
    title: 'في الفندق',
    icon: '🏨',
    color: '#7c4dff',
    steps: [
      {
        bot: 'Good evening! How can I help you?',
        botAr: 'مساء الخير! كيف أساعدك؟',
        options: [
          { text: 'I have a reservation for tonight.', correct: true },
          { text: 'I like football.', correct: false },
          { text: 'The coffee is cold.', correct: false },
        ],
      },
      {
        bot: 'What is your name, please?',
        botAr: 'ما اسمك من فضلك؟',
        options: [
          { text: 'My name is Ali Hassan.', correct: true },
          { text: 'I am very happy.', correct: false },
          { text: 'It is raining today.', correct: false },
        ],
      },
      {
        bot: 'Here is your key. Room 305.',
        botAr: 'هذا مفتاحك. غرفة 305.',
        options: [
          { text: 'Thank you. What time is breakfast?', correct: true },
          { text: 'Goodbye forever.', correct: false },
          { text: 'I lost my shoe.', correct: false },
        ],
      },
      {
        bot: 'Breakfast is from 7 to 10.',
        botAr: 'الفطور من 7 إلى 10.',
        options: [
          { text: 'Great, thank you!', correct: true },
          { text: 'No, I am sleeping.', correct: false },
          { text: 'Where is the moon?', correct: false },
        ],
      },
      {
        bot: 'Enjoy your stay!',
        botAr: 'استمتع بإقامتك!',
        options: [
          { text: 'Thank you, good night!', correct: true },
          { text: 'I am angry.', correct: false },
          { text: 'The window is open.', correct: false },
        ],
      },
    ],
  },
]
