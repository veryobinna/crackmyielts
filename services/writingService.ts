import type { LetterTone, PromptChecklistItem } from "@/types/writing";

// Types for writing topics
export interface WritingTopic {
  id: string
  title: string
  category: string
  description: string
  difficulty: 'easy' | 'medium' | 'hard'
  tone?: LetterTone
  checklist?: PromptChecklistItem[]
  sampleAnswer?: string
}

export interface TopicCategory {
  id: string
  name: string
  description: string
  topics: WritingTopic[]
}

export const SUPPORTED_EXAM_TYPE = 'general'

export function isSupportedExamType(examType: string) {
  return examType === SUPPORTED_EXAM_TYPE
}

// Mock topics for General Training Task 1
const task1Topics: TopicCategory[] = [
  {
    id: 'formal-letters',
    name: 'Formal Letters',
    description: 'Write to a company, landlord, manager, or public office in a clear formal tone',
    topics: [
      {
        id: 'hotel-complaint',
        title: 'Hotel Noise Complaint',
        category: 'Formal',
        description: 'Write to a hotel manager about a noisy room and request action.',
        difficulty: 'medium',
        tone: 'formal',
        checklist: [
          {
            label: 'Explain why you are writing to the manager',
            keywords: ['writing', 'manager', 'hotel', 'room', 'stay'],
          },
          {
            label: 'Describe the noise problem and how it affected you',
            keywords: ['noise', 'loud', 'sleep', 'night', 'disturb'],
          },
          {
            label: 'State what action you want the hotel to take',
            keywords: ['request', 'move', 'change', 'refund', 'action', 'solution'],
          },
        ],
      },
      {
        id: 'course-information',
        title: 'Training Course Enquiry',
        category: 'Formal',
        description: 'Write to a training center asking for details about a course you want to join.',
        difficulty: 'easy',
        tone: 'formal',
        checklist: [
          {
            label: 'Introduce yourself and explain your interest in the course',
            keywords: ['course', 'interested', 'join', 'training', 'program'],
          },
          {
            label: 'Ask for key details such as dates, fees, or schedule',
            keywords: ['date', 'fees', 'schedule', 'cost', 'start'],
          },
          {
            label: 'Request information about how to apply',
            keywords: ['apply', 'application', 'register', 'enrol', 'enroll'],
          },
        ],
      },
    ],
  },
  {
    id: 'semi-formal-letters',
    name: 'Semi-Formal Letters',
    description: 'Write to someone you know in a respectful but personal tone',
    topics: [
      {
        id: 'landlord-repair',
        title: 'Apartment Repair Request',
        category: 'Semi-formal',
        description: 'Write to your landlord about a maintenance problem in your apartment.',
        difficulty: 'medium',
        tone: 'semi-formal',
        checklist: [
          {
            label: 'Explain what the maintenance problem is',
            keywords: ['problem', 'repair', 'apartment', 'maintenance', 'issue'],
          },
          {
            label: 'Describe how it is affecting you',
            keywords: ['affect', 'difficulty', 'water', 'heating', 'living'],
          },
          {
            label: 'Ask your landlord to fix it or suggest next steps',
            keywords: ['fix', 'repair', 'send', 'please', 'arrange'],
          },
        ],
      },
      {
        id: 'workplace-schedule',
        title: 'Work Schedule Change',
        category: 'Semi-formal',
        description: 'Write to your manager requesting a temporary change to your work hours.',
        difficulty: 'hard',
        tone: 'semi-formal',
        checklist: [
          {
            label: 'Explain why you need a temporary change',
            keywords: ['temporary', 'change', 'schedule', 'hours', 'need'],
          },
          {
            label: 'Describe the new arrangement you are requesting',
            keywords: ['request', 'hours', 'shift', 'work from', 'arrangement'],
          },
          {
            label: 'Show how you will keep your work responsibilities covered',
            keywords: ['responsibilities', 'complete', 'cover', 'work', 'tasks'],
          },
        ],
      },
    ],
  },
  {
    id: 'informal-letters',
    name: 'Informal Letters',
    description: 'Write to a friend or relative in a natural, friendly tone',
    topics: [
      {
        id: 'friend-visit',
        title: 'Planning A Visit',
        category: 'Informal',
        description: 'Write to a friend about your upcoming visit and ask for suggestions.',
        difficulty: 'easy',
        tone: 'informal',
        checklist: [
          {
            label: 'Tell your friend about your upcoming visit',
            keywords: ['visit', 'coming', 'trip', 'arrive', 'stay'],
          },
          {
            label: 'Give a few details about your plans or timing',
            keywords: ['weekend', 'days', 'plan', 'date', 'time'],
          },
          {
            label: 'Ask for suggestions about what to do or bring',
            keywords: ['suggest', 'recommend', 'advice', 'bring', 'do'],
          },
        ],
      },
      {
        id: 'thank-you-letter',
        title: 'Thank You Letter',
        category: 'Informal',
        description: 'Write to a relative thanking them for hosting you during a recent trip.',
        difficulty: 'hard',
        tone: 'informal',
        checklist: [
          {
            label: 'Thank your relative for the visit or hospitality',
            keywords: ['thank', 'thanks', 'grateful', 'hospitality', 'hosting'],
          },
          {
            label: 'Mention what you enjoyed most about the trip',
            keywords: ['enjoyed', 'trip', 'stay', 'time', 'visit'],
          },
          {
            label: 'Suggest staying in touch or meeting again',
            keywords: ['again', 'see', 'visit', 'soon', 'stay in touch'],
          },
        ],
      },
    ],
  },
]

// Mock topics for Task 2
const task2Topics: TopicCategory[] = [
  {
    id: 'opinion',
    name: 'Opinion Essays',
    description: 'Express and justify your opinion on a given topic',
    topics: [
      {
        id: 'opinion-1',
        title: 'Online Learning vs Traditional Education',
        category: 'Opinion',
        description: 'Do you think online learning will eventually replace traditional classroom education?',
        difficulty: 'medium',
        checklist: [
          { label: 'Answer the question directly and make your position clear' },
          { label: 'Develop your main reasons in separate paragraphs' },
          { label: 'Use examples or explanations to support your position' },
        ],
      },
      {
        id: 'opinion-2',
        title: 'Social Media Impact',
        category: 'Opinion',
        description: 'Social media has made communication easier but relationships more superficial. Do you agree or disagree?',
        difficulty: 'medium',
        checklist: [
          { label: 'State whether you agree, disagree, or partly agree' },
          { label: 'Develop your argument with clear reasons' },
          { label: 'Support the discussion with relevant examples' },
        ],
      },
    ],
  },
  {
    id: 'discussion',
    name: 'Discussion Essays',
    description: 'Discuss both sides of an argument and give your opinion',
    topics: [
      {
        id: 'discussion-1',
        title: 'Working from Home',
        category: 'Discussion',
        description: 'Some people think working from home is more productive, while others believe it reduces team collaboration. Discuss both views.',
        difficulty: 'medium',
        checklist: [
          { label: 'Discuss both views clearly' },
          { label: 'Organize the response logically by viewpoint' },
          { label: 'Include your own position if it strengthens the answer' },
        ],
      },
    ],
  },
  {
    id: 'advantages',
    name: 'Advantages and Disadvantages',
    description: 'Analyze the positive and negative aspects of a situation',
    topics: [
      {
        id: 'advantages-1',
        title: 'Living in Big Cities',
        category: 'Advantages/Disadvantages',
        description: 'What are the advantages and disadvantages of living in big cities?',
        difficulty: 'easy',
        checklist: [
          { label: 'Cover both advantages and disadvantages' },
          { label: 'Group similar ideas into clear paragraphs' },
          { label: 'Support each point with an explanation or example' },
        ],
      },
    ],
  },
  {
    id: 'problems',
    name: 'Problems and Solutions',
    description: 'Identify problems and suggest solutions',
    topics: [
      {
        id: 'problems-1',
        title: 'Traffic Congestion',
        category: 'Problems/Solutions',
        description: 'What problems does traffic congestion cause and what solutions can you suggest?',
        difficulty: 'hard',
        checklist: [
          { label: 'Explain the main problems caused by traffic congestion' },
          { label: 'Suggest practical solutions' },
          { label: 'Connect solutions to the problems you identified' },
        ],
      },
    ],
  },
]

// Mock data for development
const mockTasks = {
  task1: {
    title: 'General Training Writing Task 1',
    instructions: `You should spend about 20 minutes on this task.
      Write a letter in response to the prompt you selected.
      Depending on the situation, use an appropriate formal, semi-formal, or informal style.
      Write at least 150 words.`,
    timeLimit: 20,
    wordLimit: 150,
  },
  task2: {
    title: 'General Training Writing Task 2',
    instructions: `You should spend about 40 minutes on this task.
      Write an essay in response to the prompt you selected.
      Present your ideas clearly, support them with relevant reasons or examples, and write at least 250 words.`,
    timeLimit: 40,
    wordLimit: 250,
  },
}

export async function getWritingTask(examType: string, taskType: string) {
  if (!isSupportedExamType(examType)) {
    throw new Error('Unsupported exam type')
  }

  return mockTasks[taskType as keyof typeof mockTasks]
}

export async function getWritingTopics(taskType: 'task1' | 'task2'): Promise<TopicCategory[]> {
  // In a real application, this would fetch from an API
  return taskType === 'task1' ? task1Topics : task2Topics
}

export async function submitWritingTask(examType: string, taskType: string, essay: string) {
  // In a real application, this would send to an API for scoring
  return {
    score: {
      taskAchievement: 7,
      coherenceAndCohesion: 7,
      lexicalResource: 6,
      grammaticalRangeAndAccuracy: 7,
    },
    feedback: {
      strengths: [
        'Good organization of ideas',
        'Appropriate use of linking devices',
      ],
      improvements: [
        'Consider using more advanced vocabulary',
        'Watch out for article usage',
      ],
    },
  }
}
