import { Project, TeamMember, Assignment } from '@/types'
import { sampleProjects, sampleTeamMembers, sampleAssignments } from '@/lib/data'
import { createDate } from '@/lib/utils/dates'

const STORAGE_KEYS = {
  PROJECTS: 'forecast_projects',
  TEAM_MEMBERS: 'forecast_team_members',
  ASSIGNMENTS: 'forecast_assignments',
  INITIALIZED: 'forecast_initialized'
}

// Helper to safely parse JSON from localStorage
function safeParseJSON<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  
  try {
    const item = localStorage.getItem(key)
    if (!item) return fallback
    
    const parsed = JSON.parse(item)
    
    // Convert date strings back to Date objects
    if (key === STORAGE_KEYS.PROJECTS) {
      return parsed.map((p: any) => ({
        ...p,
        startDate: createDate(p.startDate),
        endDate: createDate(p.endDate),
        createdAt: createDate(p.createdAt),
        updatedAt: createDate(p.updatedAt)
      }))
    }
    
    if (key === STORAGE_KEYS.ASSIGNMENTS) {
      return parsed.map((a: any) => ({
        ...a,
        startDate: createDate(a.startDate),
        endDate: createDate(a.endDate),
        createdAt: createDate(a.createdAt),
        updatedAt: createDate(a.updatedAt)
      }))
    }
    
    if (key === STORAGE_KEYS.TEAM_MEMBERS) {
      return parsed.map((tm: any) => ({
        ...tm,
        createdAt: createDate(tm.createdAt),
        updatedAt: createDate(tm.updatedAt)
      }))
    }
    
    return parsed
  } catch (error) {
    console.error(`Error parsing ${key} from localStorage:`, error)
    return fallback
  }
}

// Helper to safely set JSON to localStorage
function safeSetJSON(key: string, value: any): void {
  if (typeof window === 'undefined') return
  
  try {
    // Just stringify directly - let JSON.stringify handle dates
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Error setting ${key} to localStorage:`, error)
  }
}

// Initialize localStorage with sample data if not already done
export function initializeStorage(): void {
  if (typeof window === 'undefined') return
  
  const isInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED)
  if (!isInitialized) {
    safeSetJSON(STORAGE_KEYS.PROJECTS, sampleProjects)
    safeSetJSON(STORAGE_KEYS.TEAM_MEMBERS, sampleTeamMembers)
    safeSetJSON(STORAGE_KEYS.ASSIGNMENTS, sampleAssignments)
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true')
    console.log('Initialized localStorage with sample data')
  }
}

// Storage operations
export const storage = {
  // Projects
  getProjects(): Project[] {
    return safeParseJSON(STORAGE_KEYS.PROJECTS, [])
  },
  
  setProjects(projects: Project[]): void {
    safeSetJSON(STORAGE_KEYS.PROJECTS, projects)
  },
  
  // Team Members
  getTeamMembers(): TeamMember[] {
    return safeParseJSON(STORAGE_KEYS.TEAM_MEMBERS, [])
  },
  
  setTeamMembers(teamMembers: TeamMember[]): void {
    safeSetJSON(STORAGE_KEYS.TEAM_MEMBERS, teamMembers)
  },
  
  // Assignments
  getAssignments(): Assignment[] {
    return safeParseJSON(STORAGE_KEYS.ASSIGNMENTS, [])
  },
  
  setAssignments(assignments: Assignment[]): void {
    safeSetJSON(STORAGE_KEYS.ASSIGNMENTS, assignments)
  },
  
  // Clear all data (for debugging)
  clearAll(): void {
    if (typeof window === 'undefined') return
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key)
    })
    console.log('Cleared all localStorage data')
  },

  // Reset and reinitialize (for debugging)
  reset(): void {
    this.clearAll()
    initializeStorage()
    console.log('Reset and reinitialized localStorage')
  }
}