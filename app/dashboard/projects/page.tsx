'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { startOfWeek } from 'date-fns'
import { useForecast } from '@/lib/context-simple'
import { ProjectTimeline } from '@/components/ProjectTimeline-simple'

function ProjectsPageContent() {
  const { projects, teamMembers, assignments, refreshKey, forceRefresh } = useForecast()
  const searchParams = useSearchParams()
  const [renderKey, setRenderKey] = useState(0)
  
  // Get current week from URL or default to this week
  const weekParam = searchParams.get('week')
  const currentWeek = weekParam 
    ? startOfWeek(new Date(weekParam + 'T12:00:00'), { weekStartsOn: 1 })
    : startOfWeek(new Date(), { weekStartsOn: 1 })

  // Force re-render when week changes
  useEffect(() => {
    setRenderKey(prev => prev + 1)
  }, [weekParam])



  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Project Timeline</h3>
        <p className="text-gray-600">
          Track project progress and team assignments across the week
        </p>

      </div>
      <ProjectTimeline 
        projects={projects}
        assignments={assignments}
        teamMembers={teamMembers}
        currentWeek={currentWeek}
        refreshKey={refreshKey}
        key={`${refreshKey}-${weekParam || 'current'}-${renderKey}`}
      />
    </div>
  )
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProjectsPageContent />
    </Suspense>
  )
}