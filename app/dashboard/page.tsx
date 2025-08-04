'use client'

import { useMemo } from 'react'
import { Calendar, Users, BarChart3, AlertCircle, TrendingUp, Clock } from 'lucide-react'
import { useForecast } from '@/lib/context-simple'
import { isWithinInterval, startOfWeek, endOfWeek } from 'date-fns'

export default function DashboardPage() {
  const { projects, teamMembers, assignments, getTeamMemberCapacity } = useForecast()
  
  // Calculate dashboard metrics
  const metrics = useMemo(() => {
    const now = new Date()
    const weekStart = startOfWeek(now, { weekStartsOn: 1 })
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 })
    
    // Active projects (projects that are currently running)
    const activeProjects = projects.filter(p => 
      p.status === 'active' && 
      isWithinInterval(now, { start: p.startDate, end: p.endDate })
    )
    
    // Calculate team utilization
    let totalAllocatedHours = 0
    let totalCapacityHours = 0
    let overbookedMembers = 0
    let optimalMembers = 0
    let underutilizedMembers = 0
    
    const teamUtilizations = teamMembers.map(member => {
      const capacity = getTeamMemberCapacity(member.id, weekStart, weekEnd)
      totalAllocatedHours += capacity.allocatedHours
      totalCapacityHours += capacity.weeklyCapacity
      
      if (capacity.utilizationPercentage > 100) {
        overbookedMembers++
      } else if (capacity.utilizationPercentage >= 80) {
        optimalMembers++
      } else {
        underutilizedMembers++
      }
      
      return {
        member,
        ...capacity
      }
    })
    
    const averageUtilization = totalCapacityHours > 0 ? (totalAllocatedHours / totalCapacityHours) * 100 : 0
    
    // Project metrics
    const projectMetrics = activeProjects.map(project => {
      const projectAssignments = assignments.filter(a => a.projectId === project.id)
      const teamSize = new Set(projectAssignments.map(a => a.teamMemberId)).size
      const totalHours = projectAssignments.reduce((sum, a) => {
        const days = Math.ceil((a.endDate.getTime() - a.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
        return sum + (a.hoursPerDay * days)
      }, 0)
      
      // Calculate progress (simplified - based on time elapsed)
      const totalDays = Math.ceil((project.endDate.getTime() - project.startDate.getTime()) / (1000 * 60 * 60 * 24))
      const elapsedDays = Math.max(0, Math.ceil((now.getTime() - project.startDate.getTime()) / (1000 * 60 * 60 * 24)))
      const progress = Math.min(100, (elapsedDays / totalDays) * 100)
      
      const daysRemaining = Math.max(0, Math.ceil((project.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
      
      return {
        project,
        teamSize,
        totalHours,
        progress,
        daysRemaining,
        isActive: isWithinInterval(now, { start: project.startDate, end: project.endDate })
      }
    })
    
    return {
      totalTeamMembers: teamMembers.length,
      activeProjects: activeProjects.length,
      totalProjects: projects.length,
      weeklyMetrics: {
        allocatedHours: totalAllocatedHours,
        totalHours: totalCapacityHours,
        utilizationPercentage: averageUtilization,
        overbookedMembers
      },
      teamUtilization: {
        optimal: optimalMembers,
        underutilized: underutilizedMembers,
        overbooked: overbookedMembers,
        averageUtilization
      },
      projectMetrics,
      teamUtilizations
    }
  }, [projects, teamMembers, assignments, getTeamMemberCapacity])

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Team Overview</h3>
        <p className="text-gray-600">
          Quick overview of team capacity and project distribution
        </p>
      </div>
      
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Team Members</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.totalTeamMembers}</p>
              {metrics.weeklyMetrics.overbookedMembers > 0 && (
                <p className="text-xs text-red-600 flex items-center mt-1">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  {metrics.weeklyMetrics.overbookedMembers} overbooked
                </p>
              )}
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-3 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Projects</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.activeProjects}</p>
              <p className="text-xs text-gray-500">of {metrics.totalProjects} total</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center space-x-3">
            <div className="bg-orange-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Weekly Hours</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(metrics.weeklyMetrics.allocatedHours)}
              </p>
              <p className="text-xs text-gray-500">
                of {Math.round(metrics.weeklyMetrics.totalHours)} available
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center space-x-3">
            <div className={`p-3 rounded-lg ${
              metrics.weeklyMetrics.utilizationPercentage > 90 
                ? 'bg-red-100' 
                : metrics.weeklyMetrics.utilizationPercentage > 70
                  ? 'bg-yellow-100'
                  : 'bg-green-100'
            }`}>
              <TrendingUp className={`w-6 h-6 ${
                metrics.weeklyMetrics.utilizationPercentage > 90 
                  ? 'text-red-600' 
                  : metrics.weeklyMetrics.utilizationPercentage > 70
                    ? 'text-yellow-600'
                    : 'text-green-600'
              }`} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Utilization</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(metrics.weeklyMetrics.utilizationPercentage)}%
              </p>
              <p className="text-xs text-gray-500">team capacity</p>
            </div>
          </div>
        </div>
      </div>

      {/* Team Utilization Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Team Utilization Distribution</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Optimal (80-100%)</span>
              </div>
              <span className="font-medium">{metrics.teamUtilization.optimal} members</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Underutilized (&lt;80%)</span>
              </div>
              <span className="font-medium">{metrics.teamUtilization.underutilized} members</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Overbooked (&gt;100%)</span>
              </div>
              <span className="font-medium">{metrics.teamUtilization.overbooked} members</span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Average Utilization</span>
              <span className="font-semibold text-lg">
                {Math.round(metrics.teamUtilization.averageUtilization)}%
              </span>
            </div>
          </div>
        </div>

        {/* Active Projects Summary */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Active Projects</h4>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {metrics.projectMetrics
              .filter(pm => pm.isActive)
              .sort((a, b) => b.progress - a.progress)
              .map((pm) => (
                <div key={pm.project.id} className="flex items-center space-x-3">
                  <div 
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: pm.project.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900 truncate">
                        {pm.project.name}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        {pm.daysRemaining}d left
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-blue-600 h-1.5 rounded-full transition-all"
                        style={{ width: `${pm.progress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-500">
                        {pm.teamSize} members • {Math.round(pm.totalHours)}h total
                      </span>
                      <span className="text-xs text-gray-600">
                        {Math.round(pm.progress)}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Team Capacity Details */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Team Capacity This Week</h4>
        <div className="space-y-4">
          {metrics.teamUtilizations.map((utilization) => (
            <div key={utilization.member.id} className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
                {utilization.member.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <div>
                    <span className="font-medium text-gray-900">{utilization.member.name}</span>
                    <span className="text-sm text-gray-500 ml-2">{utilization.member.role}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">{Math.round(utilization.allocatedHours)}h</span>
                    <span className="text-gray-400"> / {utilization.weeklyCapacity}h</span>
                    <span className="ml-2">({Math.round(utilization.utilizationPercentage)}%)</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      utilization.utilizationPercentage > 100 ? 'bg-red-500' :
                      utilization.utilizationPercentage > 80 ? 'bg-green-500' :
                      utilization.utilizationPercentage > 50 ? 'bg-yellow-500' :
                      'bg-gray-400'
                    }`}
                    style={{ width: `${Math.min(utilization.utilizationPercentage, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}