// Types for writing topics
export interface WritingTopic {
  id: string
  title: string
  category: string
  description: string
  difficulty: 'easy' | 'medium' | 'hard'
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
      },
      {
        id: 'course-information',
        title: 'Training Course Enquiry',
        category: 'Formal',
        description: 'Write to a training center asking for details about a course you want to join.',
        difficulty: 'easy',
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
      },
      {
        id: 'workplace-schedule',
        title: 'Work Schedule Change',
        category: 'Semi-formal',
        description: 'Write to your manager requesting a temporary change to your work hours.',
        difficulty: 'hard',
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
      },
      {
        id: 'thank-you-letter',
        title: 'Thank You Letter',
        category: 'Informal',
        description: 'Write to a relative thanking them for hosting you during a recent trip.',
        difficulty: 'hard',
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
      },
      {
        id: 'opinion-2',
        title: 'Social Media Impact',
        category: 'Opinion',
        description: 'Social media has made communication easier but relationships more superficial. Do you agree or disagree?',
        difficulty: 'medium',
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
