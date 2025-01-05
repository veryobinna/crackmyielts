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

// Mock topics for Task 1
const task1Topics: TopicCategory[] = [
  {
    id: 'graphs',
    name: 'Graphs and Charts',
    description: 'Interpret and describe various types of graphs and charts',
    topics: [
      {
        id: 'line-graph-1',
        title: 'Global Temperature Changes',
        category: 'Line Graphs',
        description: 'The graph shows average global temperatures from 1900 to 2020.',
        difficulty: 'medium',
      },
      {
        id: 'bar-chart-1',
        title: 'Library Visits by Age Group',
        category: 'Bar Charts',
        description: 'The bar chart shows library visits across different age groups in 2019.',
        difficulty: 'easy',
      },
    ],
  },
  {
    id: 'processes',
    name: 'Processes and Diagrams',
    description: 'Explain how something works or how something is done',
    topics: [
      {
        id: 'process-1',
        title: 'Water Purification Process',
        category: 'Process Diagrams',
        description: 'The diagram shows how water is purified for drinking.',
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
  academic: {
    task1: {
      title: 'Academic Writing Task 1',
      instructions: `The graph below shows the number of visitors to two museums in London between June and September 2013.
        Summarise the information by selecting and reporting the main features, and make comparisons where relevant.
        Write at least 150 words.`,
      imageUrl: '/mock/academic-task1-graph.png',
      timeLimit: 20, // minutes
      wordLimit: 150,
    },
    task2: {
      title: 'Academic Writing Task 2',
      instructions: `Some people believe that universities should focus on providing academic skills while others think that they should prepare students for future careers.
        Discuss both views and give your opinion.
        Write at least 250 words.`,
      timeLimit: 40, // minutes
      wordLimit: 250,
    },
  },
  general: {
    task1: {
      title: 'General Training Writing Task 1',
      instructions: `You recently stayed in a hotel in a large city. The room was very noisy and you could not sleep properly.
        Write a letter to the hotel manager. In your letter:
        • Explain what room you stayed in and when
        • Describe the problem with the noise
        • Say what action you would like the manager to take
        Write at least 150 words.`,
      timeLimit: 20, // minutes
      wordLimit: 150,
    },
    task2: {
      title: 'General Training Task 2',
      instructions: `In many countries, the amount of crime committed by teenagers is increasing.
        What do you think are the reasons for this? What solutions can you suggest?
        Write at least 250 words.`,
      timeLimit: 40, // minutes
      wordLimit: 250,
    },
  },
}

export async function getWritingTask(examType: string, taskType: string) {
  // In a real application, this would fetch from an API
  return mockTasks[examType as keyof typeof mockTasks][taskType as 'task1' | 'task2']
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
