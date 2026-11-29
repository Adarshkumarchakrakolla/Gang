export type QuestionType = 'MCQ' | 'SHORT' | 'LONG';

export interface VibeQuestion {
  id: string;
  order_index: number;
  question_type: QuestionType;
  prompt: string;
  options?: string[]; // strictly for MCQ (4 options)
  min_length?: number;
  max_length?: number;
}

export const DEFAULT_VIBE_QUESTIONS: VibeQuestion[] = [
  // 4 MCQs
  {
    id: 'q1',
    order_index: 1,
    question_type: 'MCQ',
    prompt: "What's your perfect way to spend a weekend?",
    options: ['Movies', 'Gaming', 'Travel', 'Chill at hostel'],
  },
  {
    id: 'q2',
    order_index: 2,
    question_type: 'MCQ',
    prompt: 'Which genre of movies do you enjoy the most?',
    options: ['Action', 'Comedy', 'Drama', 'Sci-Fi'],
  },
  {
    id: 'q3',
    order_index: 3,
    question_type: 'MCQ',
    prompt: 'How do you usually spend your free time?',
    options: ['Music', 'Reading', 'Sports', 'Coding'],
  },
  {
    id: 'q4',
    order_index: 4,
    question_type: 'MCQ',
    prompt: 'Which of these best describes your vibe?',
    options: ['Calm', 'Energetic', 'Funny', 'Thoughtful'],
  },

  // 3 Short Answers
  {
    id: 'q5',
    order_index: 5,
    question_type: 'SHORT',
    prompt: 'What are your main hobbies or interests?',
    min_length: 5,
    max_length: 120,
  },
  {
    id: 'q6',
    order_index: 6,
    question_type: 'SHORT',
    prompt: 'What kind of people do you enjoy hanging out with?',
    min_length: 5,
    max_length: 120,
  },
  {
    id: 'q7',
    order_index: 7,
    question_type: 'SHORT',
    prompt: 'What do you usually talk about with your friends?',
    min_length: 5,
    max_length: 120,
  },

  // 3 Long Answers
  {
    id: 'q8',
    order_index: 8,
    question_type: 'LONG',
    prompt: 'Describe your idea of a fun and memorable gang.',
    min_length: 20,
    max_length: 300,
  },
  {
    id: 'q9',
    order_index: 9,
    question_type: 'LONG',
    prompt: 'How do you handle disagreements in a group?',
    min_length: 20,
    max_length: 300,
  },
  {
    id: 'q10',
    order_index: 10,
    question_type: 'LONG',
    prompt: 'Why do you want to be part of this gang?',
    min_length: 20,
    max_length: 300,
  },
];
