export const QUIZ_THEMES = [
  'Overview & Location',
  'Scale & Engineering',
  'Design & Amenities',
  'Floor Plans, Areas & Standards',
] as const

export type QuizTheme = (typeof QUIZ_THEMES)[number]

export interface QuizQuestion {
  id: number
  theme: QuizTheme
  question: string
  options: [string, string, string, string]
  answer: 0 | 1 | 2 | 3
  explanation: string
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    theme: 'Overview & Location',
    question: 'Which street fronts the K8CT1 project?',
    options: ['Le Duc Anh Street', 'Vo Chi Cong Street', 'Lac Long Quan Street', 'Hoang Hoa Tham Street'],
    answer: 1,
    explanation:
      'K8CT1 fronts Vo Chi Cong Street in Starlake, Tay Ho Tay (Xuan Dinh, Hanoi), beside the West Lake shoreline.',
  },
  {
    id: 2,
    theme: 'Overview & Location',
    question: 'Which earlier phase of Starlake does K8CT1 follow?',
    options: ['K8HH1 (Phase 1)', 'K8CT2', 'K8HH2', 'Starlake Gallery'],
    answer: 0,
    explanation:
      'Phase 1, K8HH1, offered 284 limited-edition residences. Its success led directly to K8CT1.',
  },
  {
    id: 3,
    theme: 'Overview & Location',
    question: 'What is the approximate total investment of the 186.6-hectare Starlake master plan?',
    options: ['About 1.2 billion USD', 'About 3.2 billion USD', 'About 5.8 billion USD', 'About 8.0 billion USD'],
    answer: 1,
    explanation:
      'The master plan covers 186.6 hectares with roughly 3.2 billion USD of total investment, running until 2062.',
  },
  {
    id: 4,
    theme: 'Scale & Engineering',
    question: 'How many towers make up K8CT1?',
    options: ['Three', 'Four', 'Five', 'Six'],
    answer: 1,
    explanation:
      'Four towers (K8A, K8B, K8C and K8D) rise above two basement levels and 23 ground floors.',
  },
  {
    id: 5,
    theme: 'Scale & Engineering',
    question: 'How many residential units does K8CT1 have?',
    options: ['560', '656', '712', '2,071'],
    answer: 1,
    explanation:
      'K8CT1 has 656 residential units. The figure 2,071 is the motorcycle parking capacity, not a unit count.',
  },
  {
    id: 6,
    theme: 'Design & Amenities',
    question: 'Which concept guides the landscape designed by Site Concepts International?',
    options: ['Infinite Loop', 'Endless Garden', 'Crescent Water', 'Lakeside Canopy'],
    answer: 0,
    explanation:
      'SCI designed the landscape around the "Infinite Loop" concept, with layered greenery and gently winding pathways.',
  },
  {
    id: 7,
    theme: 'Design & Amenities',
    question: 'Which technology provides the seamless facial-recognition arrival experience?',
    options: ['FACE THRU®', 'SmartGate ID', 'VisageKey', 'FaceFlow Pro'],
    answer: 0,
    explanation:
      'FACE THRU® lets residents arrive through facial recognition, alongside Smart Home automation and smart parking.',
  },
  {
    id: 8,
    theme: 'Floor Plans, Areas & Standards',
    question: 'What is the net area of the 4B CA unit?',
    options: ['84.43 m²', '112.23 m²', '143.92 m²', '229.37 m²'],
    answer: 2,
    explanation:
      '4B CA has a net area of 143.92 m² and a gross area of 159.45 m². 229.37 m² is the net area of PENT CA.',
  },
  {
    id: 9,
    theme: 'Floor Plans, Areas & Standards',
    question: 'Which unit code has the largest number of units?',
    options: ['1B CA (80 units)', '2B CA (68 units)', '3B CH (68 units)', '4B CA (68 units)'],
    answer: 0,
    explanation: '1B CA has 80 units, the highest count of any single unit code in the project.',
  },
  {
    id: 10,
    theme: 'Floor Plans, Areas & Standards',
    question: 'On which floors are the penthouses located?',
    options: ['Levels 4–10', 'Levels 11–15', 'Levels 16–20', 'Levels 21–23'],
    answer: 3,
    explanation:
      'The 24 penthouses sit on Levels 21–23F, the highest floors, each with a bespoke interior concept.',
  },
]
