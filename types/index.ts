export interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  avatar?: string
  capacity: number // hours per week (deprecated, use weeklyCapacity)
  weeklyCapacity?: number // hours per week
  color: string // for visual identification
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Project {
  id: string
  name: string
  client: string
  description?: string
  startDate: Date
  endDate: Date
  status: 'planning' | 'active' | 'completed' | 'on-hold'
  color: string
  tags: string[]
  budget?: {
    hours: number
    amount?: number
  }
  createdAt: Date
  updatedAt: Date
}

export interface Assignment {
  id: string
  projectId: string
  teamMemberId: string
  startDate: Date
  endDate: Date
  hoursPerDay: number
  notes?: string
  isConfirmed: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Milestone {
  id: string
  projectId: string
  name: string
  date: Date
  description?: string
  isCompleted: boolean
  createdAt: Date
  updatedAt: Date
}

export interface TimeOff {
  id: string
  teamMemberId: string
  startDate: Date
  endDate: Date
  type: 'vacation' | 'sick' | 'personal' | 'holiday'
  notes?: string
  isApproved: boolean
  createdAt: Date
  updatedAt: Date
}

export interface WorkingHours {
  id: string
  teamMemberId: string
  dayOfWeek: number // 0-6 (Sunday-Saturday)
  startTime: string // HH:mm format
  endTime: string // HH:mm format
  isWorkingDay: boolean
}

// View and filter types
export interface ViewFilter {
  teamMembers: string[]
  projects: string[]
  dateRange: {
    start: Date
    end: Date
  }
  tags: string[]
  status: Project['status'][]
}

export interface CapacityData {
  teamMemberId: string
  date: Date
  totalCapacity: number
  scheduledHours: number
  availableHours: number
  utilizationPercentage: number
  isOverbooked: boolean
}

// UI State types
export interface TimelineView {
  scale: 'day' | 'week' | 'month'
  startDate: Date
  endDate: Date
}

export interface DragItem {
  type: 'assignment' | 'project'
  id: string
  data: Assignment | Project
}