'use client'

import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react'
import { Project, TeamMember, Assignment } from '@/types'

interface ForecastContextType {
  // Data
  projects: Project[]
  teamMembers: TeamMember[]
  assignments: Assignment[]
  
  // Force refresh
  refreshKey: number
  forceRefresh: () => void
  
  // CRUD operations
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void
  addTeamMember: (member: Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt'>) => void
  addAssignment: (assignment: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateAssignment: (id: string, updates: Partial<Assignment>) => void
  deleteAssignment: (id: string) => void
  
  // Capacity calculations
  getTeamMemberCapacity: (memberId: string, startDate: Date, endDate: Date) => {
    allocatedHours: number
    weeklyCapacity: number
    utilizationPercentage: number
  }
  
  // Validation
  validateAssignment: (assignment: {
    projectId: string
    teamMemberId: string
    startDate: Date
    endDate: Date
    hoursPerDay: number
  }) => {
    isValid: boolean
    errors: string[]
    warnings: string[]
  }
  
  // Debug
  debugData: () => void
}

const ForecastContext = createContext<ForecastContextType | undefined>(undefined)

// Simple date helper - no timezone nonsense
function createSimpleDate(input: string | Date): Date {
  if (input instanceof Date) return input
  if (typeof input === 'string') {
    // For YYYY-MM-DD format, create at noon to avoid timezone issues
    const [year, month, day] = input.split('-').map(Number)
    return new Date(year, month - 1, day, 12, 0, 0)
  }
  return new Date(input)
}

function dateToString(date: Date): string {
  return date.toISOString().split('T')[0] // YYYY-MM-DD
}

// Sample data with simple dates
const initialProjects: Project[] = [
  {
    id: '1',
    name: 'E-commerce Redesign',
    client: 'TechCorp',
    description: 'Complete redesign of the e-commerce platform',
    startDate: createSimpleDate('2025-07-28'),
    endDate: createSimpleDate('2025-09-15'),
    status: 'active',
    color: '#ef4444',
    tags: ['web', 'design', 'frontend'],
    budget: { hours: 320 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    name: 'Mobile App Development',
    client: 'StartupXYZ',
    description: 'Native mobile app for iOS and Android',
    startDate: createSimpleDate('2025-08-11'),
    endDate: createSimpleDate('2025-11-04'),
    status: 'planning',
    color: '#06b6d4',
    tags: ['mobile', 'ios', 'android'],
    budget: { hours: 480 },
    createdAt: new Date(),
    updatedAt: new Date(),
  }
]

const initialTeamMembers: TeamMember[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah@company.com',
    role: 'Frontend Developer',
    capacity: 40,
    weeklyCapacity: 40,
    color: '#3b82f6',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    name: 'Mike Chen',
    email: 'mike@company.com',
    role: 'Backend Developer',
    capacity: 40,
    weeklyCapacity: 40,
    color: '#10b981',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    email: 'emily@company.com',
    role: 'Designer',
    capacity: 35,
    weeklyCapacity: 35,
    color: '#f59e0b',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    name: 'David Kim',
    email: 'david@company.com',
    role: 'Project Manager',
    capacity: 40,
    weeklyCapacity: 40,
    color: '#8b5cf6',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
]

const initialAssignments: Assignment[] = [
  {
    id: '1',
    projectId: '1',
    teamMemberId: '1',
    startDate: createSimpleDate('2025-08-04'),
    endDate: createSimpleDate('2025-08-08'),
    hoursPerDay: 6,
    notes: 'Frontend development',
    isConfirmed: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    projectId: '1',
    teamMemberId: '3',
    startDate: createSimpleDate('2025-08-04'),
    endDate: createSimpleDate('2025-08-08'),
    hoursPerDay: 4,
    notes: 'UI/UX design',
    isConfirmed: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    projectId: '1',
    teamMemberId: '4',
    startDate: createSimpleDate('2025-08-04'),
    endDate: createSimpleDate('2025-08-08'),
    hoursPerDay: 2,
    notes: 'Project management',
    isConfirmed: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
]

export function ForecastProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialTeamMembers)
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments)
  const [refreshKey, setRefreshKey] = useState(0)

  const forceRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1)
  }, [])

  const addProject = useCallback((projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newProject: Project = {
      ...projectData,
      id: `project-${Date.now()}`,
      startDate: createSimpleDate(projectData.startDate),
      endDate: createSimpleDate(projectData.endDate),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    
    setProjects(prev => [...prev, newProject])
    forceRefresh()
  }, [forceRefresh])

  const addTeamMember = useCallback((memberData: Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newMember: TeamMember = {
      ...memberData,
      id: `member-${Date.now()}`,
      weeklyCapacity: memberData.weeklyCapacity || memberData.capacity || 40,
      capacity: memberData.capacity || memberData.weeklyCapacity || 40,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    
    setTeamMembers(prev => [...prev, newMember])
    forceRefresh()
  }, [forceRefresh])

  const addAssignment = useCallback((assignmentData: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newAssignment: Assignment = {
      ...assignmentData,
      id: `assignment-${Date.now()}`,
      startDate: createSimpleDate(assignmentData.startDate),
      endDate: createSimpleDate(assignmentData.endDate),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    
    setAssignments(prev => [...prev, newAssignment])
    forceRefresh()
    return newAssignment
  }, [forceRefresh])

  const updateAssignment = useCallback((id: string, updates: Partial<Assignment>) => {
    console.log('✏️ Updating assignment:', id, updates)
    setAssignments(prev => {
      const updated = prev.map(a => {
        if (a.id === id) {
          const updatedAssignment = { ...a, ...updates, updatedAt: new Date() }
          if (updates.startDate) updatedAssignment.startDate = createSimpleDate(updates.startDate)
          if (updates.endDate) updatedAssignment.endDate = createSimpleDate(updates.endDate)
          return updatedAssignment
        }
        return a
      })
      console.log('📋 Assignments after update:', updated.length)
      return updated
    })
    forceRefresh()
  }, [forceRefresh])

  const deleteAssignment = useCallback((id: string) => {
    console.log('🗑️ Deleting assignment:', id)
    setAssignments(prev => {
      const updated = prev.filter(a => a.id !== id)
      console.log('📋 Assignments after delete:', updated.length)
      return updated
    })
    forceRefresh()
  }, [forceRefresh])

  const getTeamMemberCapacity = useCallback((memberId: string, startDate: Date, endDate: Date) => {
    const member = teamMembers.find(tm => tm.id === memberId)
    if (!member) {
      return { allocatedHours: 0, weeklyCapacity: 40, utilizationPercentage: 0 }
    }

    // Get assignments for this member that overlap with the date range
    const memberAssignments = assignments.filter(a => 
      a.teamMemberId === memberId &&
      a.startDate <= endDate &&
      a.endDate >= startDate
    )

    // Calculate total allocated hours for the week
    let totalAllocatedHours = 0
    memberAssignments.forEach(assignment => {
      // Calculate overlap days between assignment and the week
      const overlapStart = assignment.startDate > startDate ? assignment.startDate : startDate
      const overlapEnd = assignment.endDate < endDate ? assignment.endDate : endDate
      
      if (overlapStart <= overlapEnd) {
        // Calculate number of weekdays in the overlap period
        const days = Math.ceil((overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60 * 60 * 24)) + 1
        const weekdays = Math.min(days, 5) // Assume max 5 working days per week
        totalAllocatedHours += assignment.hoursPerDay * weekdays
      }
    })

    const weeklyCapacity = member.weeklyCapacity || member.capacity || 40
    const utilizationPercentage = weeklyCapacity > 0 ? (totalAllocatedHours / weeklyCapacity) * 100 : 0

    return {
      allocatedHours: totalAllocatedHours,
      weeklyCapacity,
      utilizationPercentage
    }
  }, [teamMembers, assignments])

  const validateAssignment = useCallback((assignment: {
    projectId: string
    teamMemberId: string
    startDate: Date
    endDate: Date
    hoursPerDay: number
  }) => {
    const errors: string[] = []
    const warnings: string[] = []

    // Basic validation
    if (!assignment.projectId) errors.push('Project is required')
    if (!assignment.teamMemberId) errors.push('Team member is required')
    if (!assignment.startDate) errors.push('Start date is required')
    if (!assignment.endDate) errors.push('End date is required')
    if (assignment.hoursPerDay <= 0) errors.push('Hours per day must be greater than 0')
    if (assignment.hoursPerDay > 12) errors.push('Hours per day cannot exceed 12')
    if (assignment.startDate > assignment.endDate) errors.push('Start date must be before end date')

    // Check if project exists
    const project = projects.find(p => p.id === assignment.projectId)
    if (!project) errors.push('Selected project does not exist')

    // Check if team member exists
    const member = teamMembers.find(tm => tm.id === assignment.teamMemberId)
    if (!member) errors.push('Selected team member does not exist')

    // Capacity warnings
    if (member && assignment.hoursPerDay > 8) {
      warnings.push(`${assignment.hoursPerDay} hours/day exceeds typical 8-hour workday`)
    }

    // Check for overlapping assignments (warning only)
    const overlappingAssignments = assignments.filter(a => 
      a.teamMemberId === assignment.teamMemberId &&
      a.startDate <= assignment.endDate &&
      a.endDate >= assignment.startDate
    )

    if (overlappingAssignments.length > 0) {
      const totalHours = overlappingAssignments.reduce((sum, a) => sum + a.hoursPerDay, 0) + assignment.hoursPerDay
      if (totalHours > 8) {
        warnings.push(`Total daily hours (${totalHours}h) may exceed capacity`)
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    }
  }, [projects, teamMembers, assignments])

  const debugData = useCallback(() => {
    console.log('=== FORECAST DEBUG ===')
    console.log('Projects:', projects.length, projects.map(p => ({ id: p.id, name: p.name })))
    console.log('Team Members:', teamMembers.length, teamMembers.map(tm => ({ id: tm.id, name: tm.name })))
    console.log('Assignments:', assignments.length)
    assignments.forEach(a => {
      console.log(`  - ${a.id}: ${projects.find(p => p.id === a.projectId)?.name} → ${teamMembers.find(tm => tm.id === a.teamMemberId)?.name} (${dateToString(a.startDate)} to ${dateToString(a.endDate)}, ${a.hoursPerDay}h/day)`)
    })
    console.log('Refresh Key:', refreshKey)
    console.log('=== END DEBUG ===')
  }, [projects, teamMembers, assignments, refreshKey])

  // Add global debug function
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).debugForecast = debugData
    }
  }, [debugData])

  return (
    <ForecastContext.Provider value={{
      projects,
      teamMembers,
      assignments,
      refreshKey,
      forceRefresh,
      addProject,
      addTeamMember,
      addAssignment,
      updateAssignment,
      deleteAssignment,
      getTeamMemberCapacity,
      validateAssignment,
      debugData,
    }}>
      {children}
    </ForecastContext.Provider>
  )
}

export function useForecast() {
  const context = useContext(ForecastContext)
  if (context === undefined) {
    throw new Error('useForecast must be used within a ForecastProvider')
  }
  return context
}