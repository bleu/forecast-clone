'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { startOfWeek } from 'date-fns'
import { useForecast } from '@/lib/context-simple'
import { TeamCapacityView } from '@/components/TeamCapacityView'

function TeamPageContent() {
  const { projects, teamMembers, assignments, refreshKey } = useForecast()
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
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Team Schedule</h3>
        <p className="text-gray-600">
          Manage team capacity and individual workloads
        </p>

      </div>
      <TeamCapacityView 
        teamMembers={teamMembers}
        assignments={assignments}
        projects={projects}
        currentWeek={currentWeek}
        key={`${refreshKey}-${weekParam || 'current'}-${renderKey}`}
      />
    </div>
  )
}

export default function TeamPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <TeamPageContent />
    </Suspense>
  )
}