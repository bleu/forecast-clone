'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams, useRouter } from 'next/navigation'
import { Calendar, Users, BarChart3, Plus, Filter } from 'lucide-react'
import { QuickAddProject } from '@/components/QuickAddProject'
import { QuickAddTeamMember } from '@/components/QuickAddTeamMember'
import { format, addWeeks, startOfWeek } from 'date-fns'

function DashboardLayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  
  // Get current week from URL or default to this week
  const weekParam = searchParams.get('week')
  const currentWeek = weekParam 
    ? startOfWeek(new Date(weekParam + 'T12:00:00'), { weekStartsOn: 1 })
    : startOfWeek(new Date(), { weekStartsOn: 1 })
  


  const navigateWeek = (direction: 'prev' | 'next') => {
    try {
      const newWeek = startOfWeek(addWeeks(currentWeek, direction === 'next' ? 1 : -1), { weekStartsOn: 1 })
      const weekString = format(newWeek, 'yyyy-MM-dd')
      const newUrl = `${pathname}?week=${weekString}`
      router.replace(newUrl)
    } catch (error) {
      console.error('Navigation error:', error)
    }
  }

  const isActive = (path: string) => {
    if (path === '/dashboard' && pathname === '/dashboard') return true
    if (path !== '/dashboard' && pathname.startsWith(path)) return true
    return false
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 sm:py-0 sm:h-16">
            <div className="flex items-center space-x-4 sm:space-x-8 mb-4 sm:mb-0">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Forecast</h1>
              <nav className="flex space-x-1">
                <Link
                  href="/dashboard"
                  className={`px-2 sm:px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
                    isActive('/dashboard')
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Overview
                </Link>
                <Link
                  href="/dashboard/projects"
                  className={`px-2 sm:px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
                    isActive('/dashboard/projects')
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Projects
                </Link>
                <Link
                  href="/dashboard/team"
                  className={`px-2 sm:px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
                    isActive('/dashboard/team')
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Team
                </Link>
              </nav>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4 w-full sm:w-auto">
              <button className="hidden sm:flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                <Filter className="w-4 h-4" />
                <span>Filter</span>
              </button>
              <div className="flex space-x-2 flex-1 sm:flex-none">
                <QuickAddTeamMember>
                  <button className="btn-secondary flex items-center space-x-2 flex-1 sm:flex-none justify-center">
                    <Users className="w-4 h-4" />
                    <span className="hidden sm:inline">Team Member</span>
                    <span className="sm:hidden">Team</span>
                  </button>
                </QuickAddTeamMember>
                <QuickAddProject>
                  <button className="btn-primary flex items-center space-x-2 flex-1 sm:flex-none justify-center">
                    <Plus className="w-4 h-4" />
                    <span>Project</span>
                  </button>
                </QuickAddProject>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Week Navigation - Only show on timeline pages */}
      {(pathname === '/dashboard/projects' || pathname === '/dashboard/team') && (
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    navigateWeek('prev')
                  }}
                  className="p-2 hover:bg-gray-100 rounded-md transition-colors"
                  type="button"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div className="text-lg font-semibold text-gray-900">
                  Week of {format(currentWeek, 'MMM d, yyyy')}
                </div>
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    navigateWeek('next')
                  }}
                  className="p-2 hover:bg-gray-100 rounded-md transition-colors"
                  type="button"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    router.replace(pathname)
                  }}
                  className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
                  type="button"
                >
                  Today
                </button>
              </div>
              <button
                onClick={() => {
                  const params = new URLSearchParams(searchParams)
                  params.delete('week')
                  router.push(`${pathname}?${params.toString()}`)
                }}
                className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1 rounded-md hover:bg-gray-100 transition-colors"
              >
                Today
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  )
}