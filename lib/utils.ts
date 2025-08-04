import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isWeekend } from 'date-fns'
import { CapacityData, Assignment, TeamMember, TimeOff } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date, formatStr: string = 'MMM d, yyyy'): string {
  return format(date, formatStr)
}

export function getWeekDays(date: Date): Date[] {
  const start = startOfWeek(date, { weekStartsOn: 1 }) // Monday
  const end = endOfWeek(date, { weekStartsOn: 1 })
  return eachDayOfInterval({ start, end }).filter(day => !isWeekend(day))
}

export function calculateCapacity(
  teamMember: TeamMember,
  assignments: Assignment[],
  timeOff: TimeOff[],
  date: Date
): CapacityData {
  const dailyCapacity = teamMember.capacity / 5 // Assuming 5-day work week
  
  // Check if team member has time off on this date
  const hasTimeOff = timeOff.some(to => 
    to.teamMemberId === teamMember.id &&
    date >= to.startDate &&
    date <= to.endDate &&
    to.isApproved
  )
  
  if (hasTimeOff || isWeekend(date)) {
    return {
      teamMemberId: teamMember.id,
      date,
      totalCapacity: 0,
      scheduledHours: 0,
      availableHours: 0,
      utilizationPercentage: 0,
      isOverbooked: false,
    }
  }
  
  // Calculate scheduled hours for this date
  const scheduledHours = assignments
    .filter(assignment => 
      assignment.teamMemberId === teamMember.id &&
      date >= assignment.startDate &&
      date <= assignment.endDate
    )
    .reduce((total, assignment) => total + assignment.hoursPerDay, 0)
  
  const availableHours = Math.max(0, dailyCapacity - scheduledHours)
  const utilizationPercentage = (scheduledHours / dailyCapacity) * 100
  const isOverbooked = scheduledHours > dailyCapacity
  
  return {
    teamMemberId: teamMember.id,
    date,
    totalCapacity: dailyCapacity,
    scheduledHours,
    availableHours,
    utilizationPercentage,
    isOverbooked,
  }
}

export function getUtilizationColor(percentage: number): string {
  if (percentage === 0) return 'bg-gray-100'
  if (percentage <= 50) return 'bg-green-200'
  if (percentage <= 80) return 'bg-yellow-200'
  if (percentage <= 100) return 'bg-orange-200'
  return 'bg-red-200'
}

export function getProjectProgress(
  project: { startDate: Date; endDate: Date },
  currentDate: Date = new Date()
): number {
  const totalDuration = project.endDate.getTime() - project.startDate.getTime()
  const elapsed = currentDate.getTime() - project.startDate.getTime()
  
  if (elapsed <= 0) return 0
  if (elapsed >= totalDuration) return 100
  
  return Math.round((elapsed / totalDuration) * 100)
}
