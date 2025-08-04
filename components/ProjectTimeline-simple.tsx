'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { Project, Assignment, TeamMember } from '@/types'
import { getWeekDays, getProjectProgress } from '@/lib/utils'
import { Calendar, Clock, Users } from 'lucide-react'
import { AssignmentEditor } from './AssignmentEditor-simple'

interface ProjectTimelineProps {
  projects: Project[]
  assignments: Assignment[]
  teamMembers: TeamMember[]
  currentWeek: Date
  refreshKey: number // Force re-render when this changes
}

// Simple date comparison - no complex timezone logic
function isDateInRange(checkDate: Date, startDate: Date, endDate: Date): boolean {
  const check = checkDate.toISOString().split('T')[0]
  const start = startDate.toISOString().split('T')[0]
  const end = endDate.toISOString().split('T')[0]
  return check >= start && check <= end
}

function isSameDate(date1: Date, date2: Date): boolean {
  return date1.toISOString().split('T')[0] === date2.toISOString().split('T')[0]
}

export function ProjectTimeline({ projects, assignments, teamMembers, currentWeek, refreshKey }: ProjectTimelineProps) {
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const weekDays = getWeekDays(currentWeek)



  const getProjectAssignments = (projectId: string) => {
    return assignments.filter(a => a.projectId === projectId)
  }

  const getAssignedTeamMembers = (projectId: string) => {
    const projectAssignments = getProjectAssignments(projectId)
    const memberIds = [...new Set(projectAssignments.map(a => a.teamMemberId))]
    return teamMembers.filter(tm => memberIds.includes(tm.id))
  }

  const isProjectActiveOnDate = (project: Project, date: Date) => {
    return isDateInRange(date, project.startDate, project.endDate)
  }

  const getProjectHoursOnDate = (projectId: string, date: Date) => {
    const dayAssignments = assignments.filter(a => 
      a.projectId === projectId &&
      isDateInRange(date, a.startDate, a.endDate)
    )
    
    const totalHours = dayAssignments.reduce((sum, a) => sum + a.hoursPerDay, 0)
    
    if (dayAssignments.length > 0) {
      console.log(`⏰ ${format(date, 'yyyy-MM-dd')} hours for project ${projects.find(p => p.id === projectId)?.name}:`, totalHours, 'from', dayAssignments.length, 'assignments')
    }
    
    return totalHours
  }

  const getDayAssignments = (projectId: string, date: Date) => {
    const dayAssignments = assignments.filter(a => 
      a.projectId === projectId &&
      isDateInRange(date, a.startDate, a.endDate)
    )
    
    console.log(`📅 ${format(date, 'yyyy-MM-dd')} assignments for project ${projects.find(p => p.id === projectId)?.name}:`, dayAssignments.map(a => ({
      id: a.id,
      member: teamMembers.find(tm => tm.id === a.teamMemberId)?.name,
      hours: a.hoursPerDay,
      startDate: a.startDate.toISOString().split('T')[0],
      endDate: a.endDate.toISOString().split('T')[0]
    })))
    
    return dayAssignments
  }

  return (
    <div key={`timeline-${refreshKey}`} className="bg-white rounded-lg shadow-sm border overflow-hidden">
      {/* Timeline Header */}
      <div className="bg-gray-50 px-4 sm:px-6 py-3 border-b">
        <div className="grid grid-cols-12 gap-3 sm:gap-6">
          <div className="col-span-5 sm:col-span-4">
            <h3 className="text-sm font-medium text-gray-700">Projects</h3>
          </div>
          <div className="col-span-7 sm:col-span-8">
            <div className="grid grid-cols-5 gap-1 sm:gap-2">
              {weekDays.map((date, index) => (
                <div key={index} className="text-center">
                  <div className="text-xs text-gray-500">{format(date, 'EEE')}</div>
                  <div className="text-sm font-medium">{format(date, 'd')}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Project Rows */}
      <div className="divide-y">
        {projects.map((project) => {
          const assignedMembers = getAssignedTeamMembers(project.id)
          const progress = getProjectProgress(project)
          const isExpanded = selectedProject === project.id

          return (
            <div key={`project-${project.id}-${refreshKey}`} className="hover:bg-gray-50 transition-colors">
              {/* Project Summary Row */}
              <div 
                className="px-4 sm:px-6 py-3 cursor-pointer"
                onClick={() => setSelectedProject(isExpanded ? null : project.id)}
              >
                <div className="grid grid-cols-12 gap-3 sm:gap-6">
                  {/* Project Info */}
                  <div className="col-span-5 sm:col-span-4">
                    <div className="flex items-start space-x-3">
                      <div 
                        className="w-3 h-3 rounded-full mt-1 flex-shrink-0"
                        style={{ backgroundColor: project.color }}
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {project.name}
                        </h4>
                        <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500">
                          <span className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            {format(project.startDate, 'MMM d')} - {format(project.endDate, 'MMM d')}
                          </span>
                          <span className="flex items-center">
                            <Users className="w-3 h-3 mr-1" />
                            {assignedMembers.length}
                          </span>
                          {project.budget && (
                            <span className="flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {project.budget.hours}h budget
                            </span>
                          )}
                        </div>
                        {/* Progress Bar */}
                        <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Timeline Grid */}
                  <div className="col-span-7 sm:col-span-8">
                    <div className="grid grid-cols-5 gap-1 sm:gap-2">
                      {weekDays.map((date, index) => {
                        const isActive = isProjectActiveOnDate(project, date)
                        const hours = getProjectHoursOnDate(project.id, date)
                        const dayAssignments = getDayAssignments(project.id, date)

                        return (
                          <div key={`day-${index}-${refreshKey}`} className="relative">
                            <AssignmentEditor
                              assignments={dayAssignments}
                              date={date}
                              context="project"
                              project={project}
                            >
                              <div 
                                className={`h-12 rounded flex items-center justify-center text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity ${
                                  !isActive ? 'opacity-50 border-2 border-dashed' : ''
                                }`}
                                style={{ 
                                  backgroundColor: hours > 0 ? project.color : `${project.color}20`,
                                  color: hours > 0 ? 'white' : project.color,
                                  borderColor: !isActive ? project.color : undefined
                                }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                {hours > 0 ? `${hours}h` : '+'}
                              </div>
                            </AssignmentEditor>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Expanded Team Member Rows */}
              {isExpanded && assignedMembers.length > 0 && (
                <div className="bg-gray-50 px-4 sm:px-6 py-2 space-y-1">
                  {assignedMembers.map((member) => {
                    const memberAssignments = assignments.filter(a => 
                      a.projectId === project.id && a.teamMemberId === member.id
                    )

                    return (
                      <div key={`member-${member.id}-${refreshKey}`} className="grid grid-cols-12 gap-3 sm:gap-6">
                        <div className="col-span-5 sm:col-span-4 pl-6">
                          <div className="text-sm text-gray-600">{member.name}</div>
                          <div className="text-xs text-gray-500">{member.role}</div>
                        </div>
                        <div className="col-span-7 sm:col-span-8">
                          <div className="grid grid-cols-5 gap-1 sm:gap-2">
                            {weekDays.map((date, index) => {
                              const dayAssignment = memberAssignments.find(a =>
                                isDateInRange(date, a.startDate, a.endDate)
                              )

                              return (
                                <div key={`member-day-${index}-${refreshKey}`} className="h-8 flex items-center justify-center">
                                  {dayAssignment && (
                                    <div 
                                      className="text-xs text-gray-600 bg-white px-1 py-0.5 rounded border"
                                      style={{ borderColor: project.color }}
                                    >
                                      {dayAssignment.hoursPerDay}h
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}