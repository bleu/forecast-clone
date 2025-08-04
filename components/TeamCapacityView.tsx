'use client'

import { format } from 'date-fns'
import { TeamMember, Assignment, Project } from '@/types'
import { getWeekDays } from '@/lib/utils'
import { Clock, AlertCircle } from 'lucide-react'
import { AssignmentEditor } from './AssignmentEditor'
import { useForecast } from '@/lib/context-simple'

interface TeamCapacityViewProps {
  teamMembers: TeamMember[]
  assignments: Assignment[]
  projects: Project[]
  currentWeek: Date
}

// Simple date comparison - no complex timezone logic
function isDateInRange(checkDate: Date, startDate: Date, endDate: Date): boolean {
  const check = checkDate.toISOString().split('T')[0]
  const start = startDate.toISOString().split('T')[0]
  const end = endDate.toISOString().split('T')[0]
  return check >= start && check <= end
}

export function TeamCapacityView({ teamMembers, assignments, projects, currentWeek }: TeamCapacityViewProps) {
  const { getTeamMemberCapacity } = useForecast()
  const weekDays = getWeekDays(currentWeek)



  const getMemberAssignmentsOnDate = (memberId: string, date: Date) => {
    const memberAssignments = assignments.filter(a => 
      a.teamMemberId === memberId &&
      isDateInRange(date, a.startDate, a.endDate)
    )
    

    
    return memberAssignments
  }

  const getMemberHoursOnDate = (memberId: string, date: Date) => {
    return getMemberAssignmentsOnDate(memberId, date)
      .reduce((sum, a) => sum + a.hoursPerDay, 0)
  }

  const getMemberCapacityInfo = (member: TeamMember) => {
    const weekStart = weekDays[0]
    const weekEnd = weekDays[weekDays.length - 1]
    
    return getTeamMemberCapacity(member.id, weekStart, weekEnd)
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 px-4 sm:px-6 py-3 border-b">
        <div className="grid grid-cols-12 gap-3 sm:gap-6">
          <div className="col-span-5 sm:col-span-4">
            <h3 className="text-sm font-medium text-gray-700">Team Members</h3>
          </div>
          <div className="col-span-7 sm:col-span-8">
                  <div className="grid grid-cols-5 gap-1 sm:gap-2">              {weekDays.map((date, index) => (
                <div key={index} className="text-center">
                  <div className="text-xs text-gray-500">{format(date, 'EEE')}</div>
                  <div className="text-sm font-medium">{format(date, 'd')}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Team Member Rows */}
      <div className="divide-y">
        {teamMembers.map((member) => {
          const capacityInfo = getMemberCapacityInfo(member)
          const isOverbooked = capacityInfo.utilizationPercentage > 100

          return (
            <div key={member.id} className="px-4 sm:px-6 py-3 hover:bg-gray-50">
              <div className="grid grid-cols-12 gap-3 sm:gap-6">
                {/* Member Info */}
                <div className="col-span-5 sm:col-span-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-medium text-gray-900">{member.name}</h4>
                      <p className="text-xs text-gray-500">{member.role}</p>
                      <div className="flex items-center space-x-3 mt-1">
                        <span className="text-xs text-gray-500 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {Math.round(capacityInfo.allocatedHours)}/{capacityInfo.weeklyCapacity}h
                        </span>
                        <span className={`text-xs flex items-center ${
                          isOverbooked ? 'text-red-600' : 'text-gray-500'
                        }`}>
                          {isOverbooked && <AlertCircle className="w-3 h-3 mr-1" />}
                          {Math.round(capacityInfo.utilizationPercentage)}%
                        </span>
                      </div>
                      {/* Capacity Bar */}
                      <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                        <div 
                          className={`h-1.5 rounded-full transition-all ${
                            isOverbooked ? 'bg-red-600' : 'bg-green-600'
                          }`}
                          style={{ 
                            width: `${Math.min(100, capacityInfo.utilizationPercentage)}%` 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Daily Assignments */}
                <div className="col-span-7 sm:col-span-8">
            <div className="grid grid-cols-5 gap-1 sm:gap-2">                    {weekDays.map((date, index) => {
                      const dayAssignments = getMemberAssignmentsOnDate(member.id, date)
                      const totalHours = getMemberHoursOnDate(member.id, date)
                      const dailyCapacity = (member.weeklyCapacity || 40) / 5
                      const isOverCapacity = totalHours > dailyCapacity
                      const isWeekend = date.getDay() === 0 || date.getDay() === 6

                      return (
                        <div key={index} className="relative">
                          <AssignmentEditor
                            assignments={dayAssignments}
                            date={date}
                            context="team"
                            teamMember={member}
                          >
                            <div 
                              className={`h-12 rounded flex flex-col items-center justify-center text-xs cursor-pointer transition-all ${
                                isWeekend 
                                  ? 'bg-gray-100 text-gray-400' 
                                  : totalHours > 0
                                    ? isOverCapacity
                                      ? 'bg-red-100 text-red-700 border border-red-300'
                                      : 'bg-blue-100 text-blue-700 border border-blue-300'
                                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-200'
                              }`}
                            >
                              {!isWeekend && (
                                <>
                                  <div className="font-medium">
                                    {totalHours > 0 ? `${totalHours}h` : '+'}
                                  </div>
                                  {totalHours > 0 && (
                                    <div className="text-[10px] opacity-75">
                                      of {dailyCapacity}h
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </AssignmentEditor>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}