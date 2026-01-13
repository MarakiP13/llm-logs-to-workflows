
export enum BlockType {
  IDEA = 'idea',
  TASK = 'task',
  QUESTION = 'question',
  DECISION = 'decision',
  NOTE = 'note'
}

export enum TaskStatus {
  TODO = 'todo',
  DOING = 'doing',
  DONE = 'done',
  BLOCKED = 'blocked',
  IDEA = 'idea'
}

export enum ProjectStatus {
  IDEA = 'idea',
  ACTIVE = 'active',
  STALLED = 'stalled',
  SHIPPING = 'shipping',
  PARKED = 'parked'
}

export interface Task {
  id: string;
  text: string;
  status: TaskStatus;
  inferred: boolean;
  nextAction: string;
  confidence: number;
}

export interface Question {
  id: string;
  text: string;
  blocking: boolean;
  inferred: boolean;
}

export interface Decision {
  id: string;
  text: string;
  finality: 'tentative' | 'firm';
}

export interface LogBlock {
  blockId: string;
  rawText: string;
  type: BlockType;
  confidence: number;
  included: boolean;
  suggestedProject?: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  confidence: number;
  createdAt: number;
  updatedAt: number;
  sources: string[]; // blockIds
  tasks: Task[];
  questions: Question[];
  decisions: Decision[];
}
