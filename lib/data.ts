export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'
export type MissionContext = 'Social' | 'Café' | 'Street' | 'Shop' | 'Restaurant'
export type AccentId = 'american' | 'british' | 'australian' | 'singaporean'
export type VoiceProfile = 'feminine' | 'masculine'
export type MissionIconKey = 'hand' | 'coffee' | 'map-pin' | 'shopping-bag' | 'utensils' | 'receipt'
export type Rating = 'great' | 'good' | 'basic'
export type Lines = string | Record<AccentId, string>
export type MissionVenue = 'local' | 'partner'

export type PracticeOption = {
  text: string
  rating: Rating
  feedback: string
}

export type PracticeTurn = {
  ai: Lines
  goal: string
  keywords: string[]
  tip: string
  options: PracticeOption[]
}

export type MissionPartner = {
  name: string
  address: string
  neighborhood: string
  description: string
  missionTitle: string
  visitInstructions: string
  practiceSummary: string
  practiceRole: string
  openingLine?: Lines
  openingReplies: string[]
  objectives?: string[]
  phrases?: { text: string; note: string }[]
  dialogue: { speaker: 'them' | 'you'; text: string }[]
  offer: { headline: string; redemptionInstructions?: string; theme?: 'plum' | 'jade' }
}

export type Mission = {
  id: string
  levelId: number
  title: string
  summary: string
  context: MissionContext
  place: string
  difficulty: Difficulty
  xp: number
  minutes: number
  icon: MissionIconKey
  persona: { name: string; role: string; voiceProfile: VoiceProfile }
  objectives: string[]
  phrases: { text: string; note: string }[]
  dialogue: { speaker: 'them' | 'you'; text: string }[]
  practice: PracticeTurn[]
  closing: Lines
  partner?: MissionPartner
}

export type Level = {
  id: number
  name: string
  tagline: string
  xpRequired: number
  badge: string
}

export const USER = {
  name: 'Alex',
  language: 'English',
}

export const BASE_XP = 85
export const PRACTICE_XP = 15

export const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced']
export const CONTEXTS: MissionContext[] = ['Café', 'Street', 'Shop', 'Restaurant', 'Social']

export const ACCENTS: { id: AccentId; label: string; lang: string; filler: string }[] = [
  { id: 'american', label: 'American', lang: 'en-US', filler: 'Awesome.' },
  { id: 'british', label: 'British', lang: 'en-GB', filler: 'Lovely.' },
  { id: 'australian', label: 'Australian', lang: 'en-AU', filler: 'Too easy.' },
  { id: 'singaporean', label: 'Singaporean', lang: 'en-SG', filler: 'Okay, can.' },
]

export const LEVELS: Level[] = [
  { id: 1, name: 'First Words', tagline: 'Everyday basics', xpRequired: 0, badge: 'First Steps' },
  { id: 2, name: 'Out and About', tagline: 'Getting what you need', xpRequired: 250, badge: 'Ice Breaker' },
  { id: 3, name: 'Smooth Talker', tagline: 'Handling tricky moments', xpRequired: 420, badge: 'City Navigator' },
  { id: 4, name: 'Local Legend', tagline: 'More missions coming soon', xpRequired: 570, badge: 'Local Legend' },
]

export const MISSIONS: Mission[] = [
  {
    id: 'introduce-yourself',
    levelId: 1,
    title: 'Introduce Yourself',
    summary: 'Meet a classmate and keep a short, friendly chat going.',
    context: 'Social',
    place: 'your class or dorm',
    difficulty: 'Beginner',
    xp: 40,
    minutes: 5,
    icon: 'hand',
    persona: { name: 'Sam', role: 'classmate', voiceProfile: 'feminine' },
    objectives: [
      'Say your name and where you are from',
      'Ask one question back',
      'End the chat politely',
    ],
    phrases: [
      { text: "Hi, I'm Alex. Nice to meet you.", note: 'A simple, friendly opener' },
      { text: "I'm from Brazil. How about you?", note: 'Returns the question' },
      { text: 'What are you studying?', note: 'Keeps the chat going' },
      { text: 'It was nice talking to you.', note: 'A polite way to finish' },
    ],
    dialogue: [
      { speaker: 'them', text: "Hey, I don't think we've met. I'm Sam." },
      { speaker: 'you', text: "Hi Sam, I'm Alex. Nice to meet you." },
      { speaker: 'them', text: 'Where are you from?' },
      { speaker: 'you', text: "I'm from São Paulo. How about you?" },
    ],
    practice: [
      {
        ai: "Hey! I don't think we've met yet. I'm Sam.",
        goal: 'Introduce yourself',
        keywords: ["i'm", 'my name', 'nice to meet'],
        tip: 'Add "Nice to meet you" to make a short intro feel warm.',
        options: [
          { text: "Hi Sam, I'm Alex. Nice to meet you!", rating: 'great', feedback: 'Your name plus a warm closer. Exactly right.' },
          { text: "I'm Alex.", rating: 'good', feedback: 'Clear. Add "Nice to meet you" to sound friendlier.' },
          { text: 'Hello.', rating: 'basic', feedback: 'Share your name so Sam can keep the chat going.' },
        ],
      },
      {
        ai: 'Nice to meet you too! Where are you from?',
        goal: 'Say where you are from and ask back',
        keywords: ['from', 'how about you', 'and you'],
        tip: 'Return the question with "How about you?" to keep it flowing.',
        options: [
          { text: "I'm from São Paulo, in Brazil. How about you?", rating: 'great', feedback: 'You answered and handed the question back.' },
          { text: "I'm from Brazil.", rating: 'good', feedback: 'Good answer. Ask a question back to keep it going.' },
          { text: 'Brazil.', rating: 'basic', feedback: 'A full sentence sounds more confident.' },
        ],
      },
      {
        ai: 'I grew up around here. Anyway, I should head to class!',
        goal: 'End the chat politely',
        keywords: ['nice', 'see you', 'talking'],
        tip: '"It was nice talking to you" is a safe, polite ending.',
        options: [
          { text: 'It was nice talking to you. See you around!', rating: 'great', feedback: 'Warm and natural. A great ending.' },
          { text: 'See you!', rating: 'good', feedback: 'Friendly. Adding "Nice talking to you" makes it warmer.' },
          { text: 'Okay, bye.', rating: 'basic', feedback: 'It works, but it can sound abrupt.' },
        ],
      },
    ],
    closing: 'See you around, Alex!',
  },
  {
    id: 'ask-directions',
    levelId: 1,
    title: 'Ask for Directions',
    summary: 'Stop someone politely and find your way to the library.',
    context: 'Street',
    place: 'a busy street or campus',
    difficulty: 'Beginner',
    xp: 60,
    minutes: 10,
    icon: 'map-pin',
    persona: { name: 'Jordan', role: 'passer-by', voiceProfile: 'feminine' },
    objectives: [
      "Get someone's attention politely",
      'Ask how to get to a specific place',
      'Repeat the directions back to confirm',
    ],
    phrases: [
      { text: 'Excuse me, could you help me?', note: 'Getting attention politely' },
      { text: 'How do I get to the library?', note: 'Asking the way' },
      { text: 'Is it far from here?', note: 'Checking the distance' },
      { text: 'So I turn left at the lights, right?', note: 'Confirming what you heard' },
    ],
    dialogue: [
      { speaker: 'you', text: 'Excuse me, how do I get to the library?' },
      { speaker: 'them', text: 'Go straight and turn left at the lights.' },
      { speaker: 'you', text: 'Is it far from here?' },
      { speaker: 'them', text: 'About five minutes on foot.' },
      { speaker: 'you', text: 'So straight, then left at the lights. Thank you!' },
    ],
    practice: [
      {
        ai: 'Oh, hi! Are you looking for something?',
        goal: 'Ask how to get to the library',
        keywords: ['excuse', 'library', 'how do i', 'could you'],
        tip: 'Open with "Excuse me" before your question to soften the interruption.',
        options: [
          { text: 'Excuse me, could you tell me how to get to the library?', rating: 'great', feedback: 'Polite opener and a clear question.' },
          { text: 'Where is the library?', rating: 'good', feedback: 'Clear. "Could you tell me…" sounds more polite to a stranger.' },
          { text: 'Library?', rating: 'basic', feedback: 'Use a full question so they know what you need.' },
        ],
      },
      {
        ai: 'Sure! Go straight for two blocks, then turn left at the traffic lights.',
        goal: 'Check the distance',
        keywords: ['far', 'how long', 'minutes', 'walk'],
        tip: '"Is it far from here?" is the quickest way to check walking distance.',
        options: [
          { text: 'Thanks! Is it far from here?', rating: 'great', feedback: 'A natural follow-up that gets useful detail.' },
          { text: 'How many minutes?', rating: 'good', feedback: 'Understood. "How long does it take to walk?" is more natural.' },
          { text: 'Okay.', rating: 'basic', feedback: 'Ask a follow-up so you do not get lost halfway.' },
        ],
      },
      {
        ai: 'Not at all. About five minutes on foot.',
        goal: 'Repeat the directions back',
        keywords: ['straight', 'left', 'lights', 'thank'],
        tip: 'Repeating directions back catches mistakes before you start walking.',
        options: [
          { text: 'So straight for two blocks, then left at the lights. Thank you so much!', rating: 'great', feedback: 'You confirmed every step and thanked them.' },
          { text: 'Straight, then left. Thanks!', rating: 'good', feedback: 'Nice confirmation. Adding "two blocks" makes it complete.' },
          { text: 'Thank you.', rating: 'basic', feedback: 'Polite! Try repeating the directions to confirm them.' },
        ],
      },
    ],
    closing: "That's it. You can't miss it!",
  },
  {
    id: 'order-coffee',
    levelId: 1,
    title: 'Order a Snack or Drink',
    summary: 'Order at a counter, ask one follow-up question, and confirm the total.',
    context: 'Café',
    place: 'a local café or bakery',
    partner: {
      name: '46 Mott Deli',
      address: '46 Mott St, New York, NY 10013',
      neighborhood: 'Chinatown, Manhattan',
      description: 'A Cantonese bakery in Manhattan’s Chinatown serving snacks like tofu pudding and fresh soy milk.',
      missionTitle: 'Order at 46 Mott Deli',
      visitInstructions: 'Place an order in English at the counter. After your visit, check off what you did.',
      practiceSummary: 'Practice ordering a snack or drink at a Cantonese bakery counter.',
      practiceRole: 'bakery counter worker',
      openingReplies: [
        'Could I get a tofu pudding, please?',
        'I’d like some soy milk, please.',
        'What snacks would you recommend?',
      ],
      objectives: [
        'Order a drink or snack in English',
        'Ask one question about your order, such as how it’s served',
        'Confirm your order or the total and thank the staff',
      ],
      phrases: [
        { text: 'Could I get a tofu pudding, please?', note: 'Order a snack politely' },
        { text: 'Is the soy milk sweetened?', note: 'Ask about a drink' },
        { text: 'Can I get that to go?', note: 'Ask for takeaway' },
        { text: 'How much is that altogether?', note: 'Confirm the total' },
      ],
      dialogue: [
        { speaker: 'them', text: 'Hi! What can I get for you?' },
        { speaker: 'you', text: 'Could I get some soy milk, please?' },
        { speaker: 'them', text: 'Of course. Anything else?' },
        { speaker: 'you', text: 'Is the soy milk sweetened?' },
        { speaker: 'them', text: 'Let me check that for you.' },
        { speaker: 'you', text: 'Thanks. How much is that altogether?' },
      ],
      offer: { headline: '10% off' },
    },
    difficulty: 'Beginner',
    xp: 50,
    minutes: 10,
    icon: 'coffee',
    persona: { name: 'Maya', role: 'counter server', voiceProfile: 'feminine' },
    objectives: [
      'Order a drink or snack by name',
      'Ask one question about the item or request a change',
      'Confirm the price or your order',
    ],
    phrases: [
      { text: 'Could I get a tea and a pastry, please?', note: 'Order a drink or snack politely' },
      { text: 'What kinds of pastries do you have?', note: 'Ask what is available' },
      { text: 'Can I get that to go?', note: 'Ask for takeaway' },
      { text: 'How much is that altogether?', note: 'Confirm the total' },
      { text: "That's everything, thank you.", note: 'Finishing your order' },
    ],
    dialogue: [
      { speaker: 'them', text: 'Hi! What can I get for you?' },
      { speaker: 'you', text: 'Could I get a tea and a pastry, please?' },
      { speaker: 'them', text: 'Sure. We have croissants and muffins.' },
      { speaker: 'you', text: 'A croissant, please. Can I get that to go?' },
      { speaker: 'them', text: 'Of course. A tea and a croissant to go.' },
      { speaker: 'you', text: 'That’s right, thank you.' },
    ],
    practice: [
      {
        ai: {
          american: 'Hey there! What can I get started for you?',
          british: 'Hiya! What can I get you?',
          australian: "G'day! What are you after today?",
          singaporean: 'Hello! What would you like to order?',
        },
        goal: 'Order a drink or snack',
        keywords: ['tea', 'coffee', 'pastry', 'croissant', 'please'],
        tip: 'Start with "Could I get…" because it is polite and works in any café.',
        options: [
          { text: 'Could I get a tea and a pastry, please?', rating: 'great', feedback: 'A clear, polite order.' },
          { text: 'A croissant, please.', rating: 'great', feedback: 'Short and polite.' },
          { text: 'What snacks do you have today?', rating: 'great', feedback: 'A useful question before ordering.' },
        ],
      },
      {
        ai: {
          american: 'Sure! We have croissants and muffins.',
          british: 'Lovely. There are croissants and muffins today.',
          australian: 'Too easy. We’ve got croissants and muffins.',
          singaporean: 'Sure, can. We have croissants and muffins today.',
        },
        goal: 'Ask a follow-up question about your order',
        keywords: ['croissant', 'muffin', 'warm', 'size', 'extra'],
        tip: 'Ask a short question about the item, such as "Can you warm it up?"',
        options: [
          { text: 'A croissant, please. Can you warm it up?', rating: 'great', feedback: 'You chose an item and asked for a change.' },
          { text: 'I’ll take a muffin, please.', rating: 'good', feedback: 'Clear choice. Try asking one thing about it.' },
          { text: 'That one.', rating: 'basic', feedback: 'Name the item so the server can confirm it.' },
        ],
      },
      {
        ai: {
          american: 'Of course. Is that for here or to go?',
          british: 'Of course. Is that to have in or take away?',
          australian: 'No worries. Having here or takeaway?',
          singaporean: 'Sure. Having here or takeaway?',
        },
        goal: 'Confirm and finish your order',
        keywords: ['to go', 'takeaway', 'take away', 'here', 'total', 'thank'],
        tip: '"To go" and "takeaway" mean the same thing, so listen for the local one.',
        options: [
          { text: 'To go, please. How much is that altogether?', rating: 'great', feedback: 'You answered clearly and checked the total.' },
          { text: 'To go, please.', rating: 'good', feedback: 'Good answer. You can also confirm the total.' },
          { text: 'Yes.', rating: 'basic', feedback: 'Which one? Answer with "For here" or "To go".' },
        ],
      },
    ],
    closing: {
      american: 'Got it. Your order will be ready shortly!',
      british: 'Lovely. Your order won’t be a minute!',
      australian: 'No worries. Your order is coming right up!',
      singaporean: 'Okay, your order will be ready in a while!',
    },
  },
  {
    id: 'restaurant-recommendation',
    levelId: 2,
    title: 'Ask for a Menu Recommendation',
    summary: 'Ask a restaurant server what they recommend and find a dish that suits you.',
    context: 'Restaurant',
    place: 'any restaurant',
    partner: {
      name: 'Ziggle Tofu & Grill',
      address: '149-06 41st Ave, Flushing, NY 11355',
      neighborhood: 'Flushing, Queens',
      description: 'A Korean restaurant serving soft tofu stew, bibimbap, and Korean barbecue.',
      missionTitle: 'Ask for a Menu Recommendation at Ziggle',
      visitInstructions: 'Ask a staff member at Ziggle what they recommend from the menu. Share a preference and ask a follow-up about the dish.',
      practiceSummary: 'Ask a server at Ziggle for a dish recommendation and follow up about the menu.',
      practiceRole: 'restaurant server',
      openingLine: 'Welcome to Ziggle! Have you been here before, or can I recommend something?',
      openingReplies: [
        'It’s my first time. What dish would you recommend?',
        'I like tofu. What would you suggest?',
        'Could you recommend something mild?',
      ],
      dialogue: [
        { speaker: 'them', text: 'Welcome to Ziggle! Can I recommend something?' },
        { speaker: 'you', text: 'Yes, please. I like tofu. What would you suggest?' },
        { speaker: 'them', text: 'You might like the soft tofu stew.' },
        { speaker: 'you', text: 'How spicy is it?' },
        { speaker: 'them', text: 'Let me tell you a little more about it.' },
        { speaker: 'you', text: 'Thanks for the recommendation!' },
      ],
      offer: { headline: 'Free dessert', theme: 'jade' },
    },
    difficulty: 'Intermediate',
    xp: 90,
    minutes: 15,
    icon: 'utensils',
    persona: { name: 'Leo', role: 'restaurant server', voiceProfile: 'masculine' },
    objectives: [
      'Ask a staff member to recommend a dish',
      'Share a preference, such as what you like or how spicy you want it',
      'Ask a follow-up question about the dish',
    ],
    phrases: [
      { text: 'What dish would you recommend for a first visit?', note: 'Ask for a recommendation' },
      { text: 'I’d like something mild. What would you recommend?', note: 'Share a preference' },
      { text: 'How spicy is that dish?', note: 'Ask a follow-up question' },
      { text: 'That sounds great. Thanks for the recommendation!', note: 'Thank the server' },
    ],
    dialogue: [
      { speaker: 'them', text: 'Welcome! Can I help you with the menu?' },
      { speaker: 'you', text: 'Yes, please. What dish would you recommend?' },
      { speaker: 'them', text: 'What kind of food do you like?' },
      { speaker: 'you', text: 'I like noodles, and I’d prefer something mild.' },
      { speaker: 'them', text: 'I’d suggest our ginger noodles.' },
      { speaker: 'you', text: 'What vegetables come with the noodles?' },
      { speaker: 'them', text: 'They come with mushrooms and bok choy.' },
      { speaker: 'you', text: 'That sounds great. Thanks for the recommendation!' },
    ],
    practice: [
      {
        ai: 'Welcome! Can I help you with the menu?',
        goal: 'Ask for a dish recommendation',
        keywords: ['recommend', 'suggest', 'dish', 'menu'],
        tip: 'Ask what the server recommends from the menu.',
        options: [
          { text: 'Yes, please. What dish would you recommend?', rating: 'great', feedback: 'A polite and clear question about the menu.' },
          { text: 'What’s good?', rating: 'good', feedback: 'Clear in context. Mentioning a dish helps you ask a more specific question.' },
          { text: 'I’m hungry.', rating: 'basic', feedback: 'Ask the server for a specific recommendation.' },
        ],
      },
      {
        ai: 'Of course! What kind of food do you like?',
        goal: 'Share a food preference',
        keywords: ['mild', 'spicy', 'vegetarian', 'noodles', 'prefer', 'like'],
        tip: 'Name something you like or say how spicy you want it.',
        options: [
          { text: 'I like noodles, and I’d prefer something mild.', rating: 'great', feedback: 'The type of dish and spice level help the server choose.' },
          { text: 'Anything is fine.', rating: 'good', feedback: 'Friendly. Giving one preference would help the server narrow it down.' },
          { text: 'Food.', rating: 'basic', feedback: 'Give an example of a dish or flavor you like.' },
        ],
      },
      {
        ai: 'I’d suggest our ginger noodles.',
        goal: 'Ask a follow-up about the dish',
        keywords: ['vegetables', 'ingredients', 'spicy', 'portion', 'come with'],
        tip: 'Ask about the ingredients, spice level, or portion size.',
        options: [
          { text: 'That sounds good. What vegetables come with the noodles?', rating: 'great', feedback: 'You named the dish and asked a clear follow-up.' },
          { text: 'What’s in it?', rating: 'good', feedback: 'The server can answer. Asking about a specific ingredient would get you more detail.' },
          { text: 'Thanks!', rating: 'basic', feedback: 'That’s polite. Ask one follow-up about the dish before you wrap up.' },
        ],
      },
    ],
    closing: 'You’re welcome. Let me know if you have any other questions about the menu.',
  },
  {
    id: 'find-product',
    levelId: 2,
    title: 'Find a Product at a Store',
    summary: 'Ask a store associate to help you find a phone charger.',
    context: 'Shop',
    place: 'any shop or supermarket',
    difficulty: 'Intermediate',
    xp: 80,
    minutes: 15,
    icon: 'shopping-bag',
    persona: { name: 'Priya', role: 'store associate', voiceProfile: 'feminine' },
    objectives: [
      'Ask where a product is',
      'Describe what you need without the exact word',
      'Ask about the price or an alternative',
    ],
    phrases: [
      { text: 'Excuse me, do you sell phone chargers?', note: 'Checking they stock it' },
      { text: 'Which aisle is it in?', note: 'Finding the location' },
      { text: "I'm looking for something like…", note: 'Describing without the word' },
      { text: 'Do you have a cheaper one?', note: 'Asking for an alternative' },
    ],
    dialogue: [
      { speaker: 'you', text: 'Excuse me, do you sell phone chargers?' },
      { speaker: 'them', text: 'We do. Aisle seven, near the electronics.' },
      { speaker: 'you', text: 'I need one with a long cable. Do you have that?' },
      { speaker: 'them', text: "Yes, there's a two-metre one for fifteen dollars." },
      { speaker: 'you', text: 'Do you have a cheaper one?' },
    ],
    practice: [
      {
        ai: 'Hi there! Can I help you find anything?',
        goal: 'Say what you are looking for',
        keywords: ['charger', 'looking for', 'do you sell', 'do you have'],
        tip: '"I\'m looking for…" is the most natural way to start in a shop.',
        options: [
          { text: "Yes, please. I'm looking for a phone charger.", rating: 'great', feedback: 'Polite and specific. Easy to help.' },
          { text: 'Phone charger?', rating: 'good', feedback: 'It works. A full sentence sounds more confident.' },
          { text: 'No, thanks.', rating: 'basic', feedback: 'Staff are happy to help. Tell them what you need.' },
        ],
      },
      {
        ai: "Sure, they're in aisle seven. Which type do you need?",
        goal: 'Describe it without the exact word',
        keywords: ['long', 'cable', 'the one with', 'like', 'for my'],
        tip: 'Missing the word? Describe it: "the one with…" or "something like…".',
        options: [
          { text: 'I need the one with a long cable, for an iPhone.', rating: 'great', feedback: 'Two clear details. That is all they need.' },
          { text: 'A long one.', rating: 'good', feedback: 'Add what it is for so they can pick the right one.' },
          { text: "I don't know.", rating: 'basic', feedback: 'Describe what you do know: length, colour, or what it is for.' },
        ],
      },
      {
        ai: 'Got it. We have a two-metre one for fifteen dollars.',
        goal: 'Ask about the price or an alternative',
        keywords: ['cheaper', 'another', 'price', 'only option', 'less'],
        tip: '"Do you have a cheaper one?" is direct but perfectly polite.',
        options: [
          { text: 'Thanks. Do you have a cheaper one, or is that the only option?', rating: 'great', feedback: 'Polite, direct, and it invites alternatives.' },
          { text: 'Too expensive.', rating: 'good', feedback: 'Honest! Follow up by asking for another option.' },
          { text: 'Okay.', rating: 'basic', feedback: 'If the price does not suit you, it is fine to ask for alternatives.' },
        ],
      },
    ],
    closing: "There's a one-metre one for nine dollars. I'll show you where it is.",
  },
  {
    id: 'ask-about-a-local-event',
    levelId: 2,
    title: 'Ask About a Local Event',
    summary: 'Ask about a local event, when it starts, and whether you need to sign up.',
    context: 'Social',
    place: 'a library or community center',
    difficulty: 'Intermediate',
    xp: 80,
    minutes: 10,
    icon: 'hand',
    persona: { name: 'Nora', role: 'event coordinator', voiceProfile: 'feminine' },
    objectives: [
      'Say which event you are interested in',
      'Ask when and where the event takes place',
      'Check whether you need to register or pay',
    ],
    phrases: [
      { text: 'Could you tell me a bit about the board game night?', note: 'Name the event you are asking about' },
      { text: 'What time does it start, and where is it held?', note: 'Check the time and place' },
      { text: 'Do I need to sign up in advance?', note: 'Find out how to join' },
      { text: 'Is there a fee to attend?', note: 'Ask about the cost' },
    ],
    dialogue: [
      { speaker: 'them', text: 'Hi! Are you looking for information about one of our events?' },
      { speaker: 'you', text: 'Yes, could you tell me a bit about the board game night?' },
      { speaker: 'them', text: 'Sure! It’s an open meetup for anyone who wants to play.' },
      { speaker: 'you', text: 'What time does it start, and where is it held?' },
      { speaker: 'them', text: 'It starts at six on Friday in the meeting room upstairs.' },
      { speaker: 'you', text: 'Do I need to sign up in advance?' },
      { speaker: 'them', text: 'No, you can just drop in.' },
    ],
    practice: [
      {
        ai: 'Hi! Are you looking for information about one of our events?',
        goal: 'Say which event you are interested in',
        keywords: ['event', 'board game', 'meetup', 'interested'],
        tip: 'Name an event or describe the kind of activity you are looking for.',
        options: [
          { text: 'Could you tell me a bit about the board game night?', rating: 'great', feedback: 'You asked politely and named the event.' },
          { text: 'I’m looking for an event I can join this weekend.', rating: 'great', feedback: 'You gave the coordinator a clear time frame.' },
        ],
      },
      {
        ai: 'Sure! It’s an open meetup for anyone who wants to play.',
        goal: 'Ask when and where the event takes place',
        keywords: ['what time', 'when', 'where', 'start'],
        tip: 'Ask for the room or address as well as the start time.',
        options: [
          { text: 'What time does it start, and where is it held?', rating: 'great', feedback: 'You asked for both details in one clear question.' },
          { text: 'Which room should I go to?', rating: 'good', feedback: 'You checked the location. You could also ask when to arrive.' },
        ],
      },
      {
        ai: 'It starts at six on Friday in the meeting room upstairs.',
        goal: 'Check whether you need to register or pay',
        keywords: ['sign up', 'register', 'pay', 'fee', 'free'],
        tip: 'Find out whether you can walk in or need to reserve a place.',
        options: [
          { text: 'Do I need to sign up in advance, or can I just drop in?', rating: 'great', feedback: 'You offered both possibilities and made the question easy to answer.' },
          { text: 'Is there a fee to attend?', rating: 'great', feedback: 'You asked about the cost directly and politely.' },
        ],
      },
    ],
    closing: 'You can drop in for free. Hope to see you there!',
  },
  {
    id: 'ask-about-a-transit-ticket',
    levelId: 2,
    title: 'Ask About a Transit Ticket',
    summary: 'Find out which ticket you need, how much it costs, and where to buy it.',
    context: 'Street',
    place: 'a bus or train station with an information desk',
    difficulty: 'Intermediate',
    xp: 85,
    minutes: 10,
    icon: 'map-pin',
    persona: { name: 'Eli', role: 'station clerk', voiceProfile: 'masculine' },
    objectives: [
      'Tell the clerk your destination and ask which ticket you need',
      'Ask how much the ticket costs and where to buy it',
      'Confirm one detail, such as whether the ticket covers a transfer',
    ],
    phrases: [
      { text: 'Which ticket do I need to get to Central Station?', note: 'Ask for the right ticket' },
      { text: 'How much is a one-way ticket?', note: 'Check the fare' },
      { text: 'Can I buy it at the machine?', note: 'Find out where to buy it' },
      { text: 'Does the same ticket cover the transfer?', note: 'Check what the ticket includes' },
    ],
    dialogue: [
      { speaker: 'them', text: 'Hi there. Where are you headed?' },
      { speaker: 'you', text: 'I’m going to Central Station. Which ticket do I need?' },
      { speaker: 'them', text: 'A one-way ticket will work. You’ll change trains at Park Street.' },
      { speaker: 'you', text: 'How much is it, and can I buy it at the machine?' },
      { speaker: 'them', text: 'It’s four dollars, and yes, the machine takes cards.' },
      { speaker: 'you', text: 'Just to check, does the same ticket cover the transfer?' },
      { speaker: 'them', text: 'Yes, keep the ticket with you when you change trains.' },
    ],
    practice: [
      {
        ai: 'Hi there. Where are you headed?',
        goal: 'Tell the clerk your destination and ask which ticket you need',
        keywords: ['ticket', 'central station', 'going to', 'headed'],
        tip: 'Say your destination first so the clerk can suggest a ticket.',
        options: [
          { text: 'I’m going to Central Station. Which ticket do I need?', rating: 'great', feedback: 'You gave the destination and asked a specific question.' },
          { text: 'Could you help me pick a ticket to Central Station?', rating: 'great', feedback: 'You gave the clerk a clear destination and asked politely.' },
        ],
      },
      {
        ai: 'A one-way ticket will work. You’ll change trains at Park Street.',
        goal: 'Ask how much the ticket costs and where to buy it',
        keywords: ['how much', 'cost', 'buy', 'machine', 'counter'],
        tip: 'Ask about the fare and where you can purchase the ticket.',
        options: [
          { text: 'How much is it, and can I buy it at the machine?', rating: 'great', feedback: 'You checked the fare and where to buy the ticket.' },
          { text: 'Where can I buy the ticket?', rating: 'good', feedback: 'That gets you to the right place. You can also check the price.' },
        ],
      },
      {
        ai: 'It’s four dollars, and yes, the machine takes cards.',
        goal: 'Confirm one detail, such as whether the ticket covers a transfer',
        keywords: ['transfer', 'same ticket', 'change trains', 'just to check'],
        tip: 'Use “Just to check…” to confirm something you are unsure about.',
        options: [
          { text: 'Just to check, does the same ticket cover the transfer?', rating: 'great', feedback: 'You confirmed an important detail before the trip.' },
          { text: 'So I can pay by card at the machine, right?', rating: 'great', feedback: 'Repeating the detail is a natural way to confirm it.' },
        ],
      },
    ],
    closing: 'That’s right. Keep the ticket with you when you change trains.',
  },
  {
    id: 'billing-mixup',
    levelId: 3,
    title: 'Resolve a Billing Mix-Up',
    summary: 'Politely point out a mistake on your bill and get it fixed.',
    context: 'Restaurant',
    place: 'a café or restaurant',
    difficulty: 'Advanced',
    xp: 150,
    minutes: 20,
    icon: 'receipt',
    persona: { name: 'Dana', role: 'cashier', voiceProfile: 'feminine' },
    objectives: [
      'Point out the mistake without blaming',
      'Explain what you actually ordered',
      'Agree on a fix and thank them',
    ],
    phrases: [
      { text: 'Sorry, I think there might be a mistake on my bill.', note: 'Raising it gently' },
      { text: 'I only ordered one, but I was charged for two.', note: 'Stating the facts' },
      { text: 'Could you take that off, please?', note: 'Asking for the fix' },
      { text: 'Thanks for sorting that out.', note: 'Ending on good terms' },
    ],
    dialogue: [
      { speaker: 'them', text: 'That comes to twenty-four fifty.' },
      { speaker: 'you', text: 'Sorry, I think there might be a mistake on my bill.' },
      { speaker: 'them', text: 'Let me take a look. What seems to be wrong?' },
      { speaker: 'you', text: 'I only ordered one sandwich, but I was charged for two.' },
      { speaker: 'them', text: "You're right, sorry about that. I'll take one off." },
      { speaker: 'you', text: 'Thanks for sorting that out.' },
    ],
    practice: [
      {
        ai: "Here's your bill. That comes to twenty-four fifty.",
        goal: 'Point out the mistake politely',
        keywords: ['mistake', 'i think', 'sorry', 'bill', 'charged'],
        tip: 'Soften it with "I think there might be…" to keep things friendly.',
        options: [
          { text: 'Sorry, I think there might be a mistake on my bill.', rating: 'great', feedback: 'Gentle and clear. No blame, just the issue.' },
          { text: 'This is wrong.', rating: 'good', feedback: 'Direct. Softening it gets a more helpful response.' },
          { text: 'Okay.', rating: 'basic', feedback: 'It is fine to question a bill. Say you have spotted a mistake.' },
        ],
      },
      {
        ai: 'Oh, let me take a look. What seems to be wrong?',
        goal: 'Explain what you ordered',
        keywords: ['only ordered', 'one', 'two', 'charged', 'twice'],
        tip: 'State the facts: what you ordered, then what you were charged.',
        options: [
          { text: 'I only ordered one sandwich, but I was charged for two.', rating: 'great', feedback: 'Facts first. Easy to check and fix.' },
          { text: 'Two sandwiches is wrong.', rating: 'good', feedback: 'Understood. "I only ordered…" makes it clearer.' },
          { text: "I don't know.", rating: 'basic', feedback: 'Point to the line on the bill and say what you ordered.' },
        ],
      },
      {
        ai: "You're right, I'm so sorry about that. I can take one off for you.",
        goal: 'Agree on the fix and thank them',
        keywords: ['thank', 'please', 'sorting', 'appreciate', 'no problem'],
        tip: 'Finish warmly. "Thanks for sorting that out" ends it on good terms.',
        options: [
          { text: 'Yes, please. Thanks for sorting that out!', rating: 'great', feedback: 'You accepted the fix and ended warmly.' },
          { text: 'Okay, good.', rating: 'good', feedback: 'Fine. A thank-you leaves a better impression.' },
          { text: 'Finally.', rating: 'basic', feedback: 'Stay friendly. A quick thanks goes a long way.' },
        ],
      },
    ],
    closing: 'No problem at all. Your new total is sixteen fifty.',
  },
  {
    id: 'ask-to-exchange-an-item',
    levelId: 3,
    title: 'Ask to Exchange an Item',
    summary: 'Explain why you need an exchange and ask what your options are if the replacement is unavailable.',
    context: 'Shop',
    place: 'a store with a customer service counter',
    difficulty: 'Advanced',
    xp: 130,
    minutes: 15,
    icon: 'shopping-bag',
    persona: { name: 'Rina', role: 'customer service associate', voiceProfile: 'feminine' },
    objectives: [
      'Describe the item and explain why you might need an exchange',
      'Ask whether a replacement is available or what other options you have',
      'Confirm what you would need to bring or do next',
    ],
    phrases: [
      { text: 'Could I exchange this for a different size?', note: 'Make a polite exchange request' },
      { text: 'I tried it on at home, and it’s a little too small.', note: 'Explain the problem with the item' },
      { text: 'If that size is out of stock, what are my options?', note: 'Ask about alternatives when an item is unavailable' },
      { text: 'Do I need to bring the receipt when I come back?', note: 'Confirm what to bring' },
    ],
    dialogue: [
      { speaker: 'them', text: 'Hi! How can I help you today?' },
      { speaker: 'you', text: 'Could I exchange this shirt for a larger size? It’s a little too small.' },
      { speaker: 'them', text: 'I’ve checked, and we’re out of the larger size in blue.' },
      { speaker: 'you', text: 'Is it available in another color, or could I get store credit?' },
      { speaker: 'them', text: 'We have it in black. I can hold one until tomorrow.' },
      { speaker: 'you', text: 'That works for me. Do I need to bring the receipt when I come back?' },
      { speaker: 'them', text: 'Yes, please bring the receipt and the shirt with its tag.' },
    ],
    practice: [
      {
        ai: 'Hi! How can I help you today?',
        goal: 'Describe the item and explain why you might need an exchange',
        keywords: ['exchange', 'size', 'too small', 'fit', 'shirt'],
        tip: 'Name the item, briefly explain the issue, and ask for the change you want.',
        options: [
          { text: 'Could I exchange this shirt for a larger size? It’s a little too small.', rating: 'great', feedback: 'You identified the shirt, the issue, and the change you want.' },
          { text: 'If this shirt doesn’t fit, could I exchange it for a different size?', rating: 'great', feedback: 'You explained a possible problem and asked about a specific solution.' },
        ],
      },
      {
        ai: 'I’ve checked, and we’re out of the larger size in blue.',
        goal: 'Ask whether a replacement is available or what other options you have',
        keywords: ['another color', 'store credit', 'options', 'available', 'restock'],
        tip: 'Ask about another color, a future restock, or store credit.',
        options: [
          { text: 'Is it available in another color, or could I get store credit?', rating: 'great', feedback: 'You asked about two realistic options in a clear, polite way.' },
          { text: 'Do you know when that size might be back in stock?', rating: 'good', feedback: 'That keeps the original option open. You can also ask what’s available today.' },
        ],
      },
      {
        ai: 'We have it in black. I can hold one until tomorrow.',
        goal: 'Confirm what you would need to bring or do next',
        keywords: ['bring', 'receipt', 'tag', 'when', 'tomorrow'],
        tip: 'Accept the option that works and check the deadline or what to bring.',
        options: [
          { text: 'That works for me. Do I need to bring the receipt when I come back?', rating: 'great', feedback: 'You accepted an option and confirmed what to bring.' },
          { text: 'Thanks. Until what time tomorrow can I pick it up?', rating: 'great', feedback: 'You confirmed the deadline before leaving.' },
        ],
      },
    ],
    closing: 'I’ll set it aside. Please bring the receipt and the shirt with its tag.',
  },
  {
    id: 'reschedule-an-appointment',
    levelId: 3,
    title: 'Reschedule an Appointment',
    summary: 'Move an appointment to a time that works for you, or ask how a change would work.',
    context: 'Social',
    place: 'a salon or another local business that takes appointments',
    difficulty: 'Advanced',
    xp: 140,
    minutes: 15,
    icon: 'receipt',
    persona: { name: 'Owen', role: 'receptionist', voiceProfile: 'masculine' },
    objectives: [
      'Ask to change an appointment and mention the original time',
      'Say when you are available and ask about another time if your first choice is taken',
      'Repeat the proposed new day and time to confirm them',
    ],
    phrases: [
      { text: 'I have an appointment on Friday at two. Could I move it?', note: 'Identify the appointment you want to change' },
      { text: 'I’m free after five on weekdays. Do you have anything then?', note: 'Explain when you are available' },
      { text: 'If Monday is full, would Tuesday work?', note: 'Suggest another time' },
      { text: 'Just to confirm, that’s Tuesday at five thirty, right?', note: 'Confirm the new day and time' },
    ],
    dialogue: [
      { speaker: 'them', text: 'Hi! How can I help with your booking?' },
      { speaker: 'you', text: 'I have a haircut booked for Friday at two. Could I move it?' },
      { speaker: 'them', text: 'Of course. Monday is full, but I have some time on Tuesday.' },
      { speaker: 'you', text: 'I’m free after five on Tuesday. Do you have anything then?' },
      { speaker: 'them', text: 'Yes, I can book you in for five thirty.' },
      { speaker: 'you', text: 'Just to confirm, that’s Tuesday at five thirty, right?' },
      { speaker: 'them', text: 'That’s right. I’ll update the booking for you.' },
    ],
    practice: [
      {
        ai: 'Hi! How can I help with your booking?',
        goal: 'Ask to change an appointment and mention the original time',
        keywords: ['appointment', 'booked', 'reschedule', 'move', 'friday'],
        tip: 'Give the original day and time so the receptionist can find the booking.',
        options: [
          { text: 'I have an appointment on Friday at two. Could I move it?', rating: 'great', feedback: 'You gave the original time and asked for a change politely.' },
          { text: 'Could I reschedule my two o’clock haircut on Friday?', rating: 'great', feedback: 'You named the service and gave enough information to find the booking.' },
        ],
      },
      {
        ai: 'Of course. Monday is full, but I have some time on Tuesday.',
        goal: 'Say when you are available and ask about another time if your first choice is taken',
        keywords: ['free', 'available', 'after five', 'tuesday', 'anything'],
        tip: 'Give a window of time so the receptionist can offer a slot that works.',
        options: [
          { text: 'I’m free after five on Tuesday. Do you have anything then?', rating: 'great', feedback: 'You offered a day and a useful window of time.' },
          { text: 'If Tuesday evening is full, would Wednesday after four work?', rating: 'great', feedback: 'You gave a clear alternative in case your first choice is taken.' },
        ],
      },
      {
        ai: 'I can book you in for five thirty on Tuesday.',
        goal: 'Repeat the proposed new day and time to confirm them',
        keywords: ['confirm', 'tuesday', 'five thirty', '5:30', 'right'],
        tip: 'Repeat both the day and the time to catch any misunderstanding.',
        options: [
          { text: 'Just to confirm, that’s Tuesday at five thirty, right?', rating: 'great', feedback: 'You repeated both details and gave the receptionist a chance to confirm.' },
          { text: 'Tuesday at five thirty works for me. Thank you!', rating: 'great', feedback: 'You confirmed both details and ended the conversation warmly.' },
        ],
      },
    ],
    closing: 'You’re all set for Tuesday at five thirty. See you then!',
  },
]

export const DEFAULT_PRACTICE_MISSION_ID = 'order-coffee'

export function getMission(id: string): Mission | undefined {
  return MISSIONS.find((mission) => mission.id === id)
}

export function getLevel(id: number): Level {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0]
}

export function getAccent(id: AccentId) {
  return ACCENTS.find((accent) => accent.id === id) ?? ACCENTS[0]
}

export function resolveLine(line: Lines, accent: AccentId): string {
  return typeof line === 'string' ? line : line[accent]
}

export function getClosingLine(mission: Mission, accent: AccentId): string {
  return typeof mission.closing === 'string'
    ? `${getAccent(accent).filler} ${mission.closing}`
    : mission.closing[accent]
}

export function parseMissionVenue(value: unknown): MissionVenue {
  return value === 'partner' ? 'partner' : 'local'
}

export function getMissionScenario(mission: Mission, venue: MissionVenue) {
  const partner = venue === 'partner' ? mission.partner : undefined
  return {
    partner,
    title: partner?.missionTitle ?? mission.title,
    place: partner?.name ?? mission.place,
    summary: partner?.practiceSummary ?? mission.summary,
    persona: { ...mission.persona, role: partner?.practiceRole ?? mission.persona.role },
    objectives: partner?.objectives ?? mission.objectives,
    phrases: partner?.phrases ?? mission.phrases,
    dialogue: partner?.dialogue ?? mission.dialogue,
    practiceGoals: partner?.objectives ?? mission.practice.map(({ goal }) => goal),
    openingLine: partner?.openingLine ?? mission.practice[0].ai,
    openingReplies: partner?.openingReplies ?? mission.practice[0].options.map(({ text }) => text),
  }
}

export function getMissionLinks(missionId: string, venue: MissionVenue = 'local') {
  const details = `/missions/${missionId}`
  const practice = `/practice?mission=${missionId}`
  const realWorld = `${details}/complete`
  return {
    details,
    practice: venue === 'partner' ? `${practice}&venue=partner` : practice,
    realWorld,
    complete: `${realWorld}?venue=${venue}`,
  }
}

export function getMissionSteps(
  mission: Mission,
  venue: MissionVenue,
  t: (message: string, values?: Record<string, string | number>) => string,
): { title: string; detail: string }[] {
  const { persona, place, partner } = getMissionScenario(mission, venue)
  return [
    {
      title: t('Warm up with AI practice'),
      detail: t('Rehearse with {name}, your AI {role}. Optional, but it helps.', { name: persona.name, role: t(persona.role) }),
    },
    {
      title: t('Go to {place}', { place: t(place) }),
      detail: t('Pick a calm moment so you are not rushed.'),
    },
    {
      title: t('Have the conversation'),
      detail: t('Put your phone away and use your phrases.'),
    },
    {
      title: t('Check off and confirm'),
      detail: partner ? t('Confirm your visit to unlock the partner coupon.') : t('Tick your objectives and add a short reflection.'),
    },
  ]
}
