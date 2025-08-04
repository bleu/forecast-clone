'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { Assignment, Project, TeamMember } from '@/types'
import { useForecast } from '@/lib/context-simple'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Clock, Trash2, Plus } from 'lucide-react'
import { toast } from 'sonner'

interface AssignmentEditorProps {
  assignments: Assignment[]
  date: Date
  context: 'team' | 'project'
  teamMember?: TeamMember
  project?: Project
  children: React.ReactNode
}

function dateToString(date: Date): string {
  return date.toISOString().split('T')[0] // YYYY-MM-DD
}

export function AssignmentEditor({
  assignments,
  date,
  context,
  teamMember,
  project,
  children
}: AssignmentEditorProps) {
  const { 
    updateAssignment, 
    deleteAssignment, 
    addAssignment, 
    projects, 
    teamMembers,
    forceRefresh
  } = useForecast()
  
  const [open, setOpen] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(assignments.length === 0)
  
  // Create form state
  const [formData, setFormData] = useState({
    projectId: project?.id || '',
    teamMemberId: teamMember?.id || '',
    startDate: dateToString(date),
    endDate: dateToString(date),
    hoursPerDay: '8'
  })



  const handleCreate = () => {
    try {
      // Create the assignment
      addAssignment({
        projectId: formData.projectId,
        teamMemberId: formData.teamMemberId,
        startDate: new Date(formData.startDate + 'T12:00:00'), // Create at noon to avoid timezone issues
        endDate: new Date(formData.endDate + 'T12:00:00'),
        hoursPerDay: parseFloat(formData.hoursPerDay),
        notes: '',
        isConfirmed: true
      })

      const projectName = projects.find(p => p.id === formData.projectId)?.name
      const memberName = teamMembers.find(tm => tm.id === formData.teamMemberId)?.name

      toast.success(`Assignment created: ${memberName} → ${projectName}`)

      // Reset form
      setFormData({
        projectId: project?.id || '',
        teamMemberId: teamMember?.id || '',
        startDate: dateToString(date),
        endDate: dateToString(date),
        hoursPerDay: '8'
      })
      setShowCreateForm(false)
      
      if (assignments.length === 0) {
        setOpen(false)
      }

      // Force refresh after a short delay to ensure state has updated
      setTimeout(() => {
        forceRefresh()
      }, 100)

    } catch (error) {
      toast.error('Failed to create assignment')
    }
  }
  const handleDelete = (assignmentId: string) => {
    deleteAssignment(assignmentId)
    toast.success('Assignment deleted')
    if (assignments.length === 1) {
      setOpen(false)
    }
    setTimeout(() => forceRefresh(), 100)
  }

  const handleUpdateHours = (assignmentId: string, hours: string) => {
    const numHours = parseFloat(hours)
    if (!isNaN(numHours) && numHours > 0 && numHours <= 24) {
      console.log('✏️ Updating hours:', assignmentId, numHours)
      updateAssignment(assignmentId, { hoursPerDay: numHours })
      toast.success(`Hours updated to ${numHours}`)
      setTimeout(() => forceRefresh(), 100)
    }
  }

  const totalHours = assignments.reduce((sum, a) => sum + a.hoursPerDay, 0)
  const dailyCapacity = teamMember ? (teamMember.weeklyCapacity || 40) / 5 : 8

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {children}
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="center" side="top">
        <div className="p-3 border-b bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium">
              {format(date, 'EEE, MMM d')}
            </div>
            {context === 'team' && teamMember && (
              <div className="text-xs text-muted-foreground">
                {totalHours}h / {dailyCapacity}h
              </div>
            )}
          </div>
        </div>

        <div className="p-3 space-y-3 max-h-[400px] overflow-y-auto">
          {/* Existing assignments */}
          {assignments.map((assignment) => {
            const assignmentProject = projects.find(p => p.id === assignment.projectId)
            const assignmentMember = teamMembers.find(tm => tm.id === assignment.teamMemberId)
            
            return (
              <div key={assignment.id} className="space-y-2 p-3 border rounded-md">
                {context === 'team' && assignmentProject && (
                  <div className="flex items-center space-x-2 text-sm">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: assignmentProject.color }}
                    />
                    <span className="font-medium">{assignmentProject.name}</span>
                  </div>
                )}
                
                {context === 'project' && assignmentMember && (
                  <div className="flex items-center space-x-2 text-sm">
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium text-white"
                      style={{ backgroundColor: assignmentMember.color }}
                    >
                      {assignmentMember.name.charAt(0)}
                    </div>
                    <span className="font-medium">{assignmentMember.name}</span>
                  </div>
                )}

                {/* Assignment dates */}
                <div className="text-xs text-muted-foreground mb-2">
                  {dateToString(assignment.startDate)} to {dateToString(assignment.endDate)}
                </div>

                {/* Hours and actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <Input
                      type="number"
                      min="0.5"
                      max="12"
                      step="0.5"
                      value={assignment.hoursPerDay}
                      onChange={(e) => handleUpdateHours(assignment.id, e.target.value)}
                      className="h-7 w-16 text-sm"
                    />
                    <span className="text-xs text-muted-foreground">hrs/day</span>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(assignment.id)}
                    className="text-destructive hover:text-destructive h-7 w-7 p-0"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>

                {/* Edit dates section */}
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Start</Label>
                    <Input
                      type="date"
                      value={dateToString(assignment.startDate)}
                      onChange={(e) => updateAssignment(assignment.id, { 
                        startDate: new Date(e.target.value + 'T12:00:00') 
                      })}
                      className="h-7 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">End</Label>
                    <Input
                      type="date"
                      value={dateToString(assignment.endDate)}
                      onChange={(e) => updateAssignment(assignment.id, { 
                        endDate: new Date(e.target.value + 'T12:00:00') 
                      })}
                      className="h-7 text-xs"
                    />
                  </div>
                </div>
              </div>
            )
          })}

          {/* Create form */}
          {showCreateForm && (
            <div className="space-y-3 p-3 border rounded-md bg-muted/10">
              {context === 'team' && (
                <div className="space-y-1.5">
                  <Label className="text-xs">Project</Label>
                  <Select value={formData.projectId} onValueChange={(value) => 
                    setFormData(prev => ({ ...prev, projectId: value }))
                  }>
                    <SelectTrigger className="h-8">
                      <SelectValue placeholder="Select project..." />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((proj) => (
                        <SelectItem key={proj.id} value={proj.id}>
                          <div className="flex items-center space-x-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: proj.color }}
                            />
                            <span>{proj.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {context === 'project' && (
                <div className="space-y-1.5">
                  <Label className="text-xs">Team Member</Label>
                  <Select value={formData.teamMemberId} onValueChange={(value) => 
                    setFormData(prev => ({ ...prev, teamMemberId: value }))
                  }>
                    <SelectTrigger className="h-8">
                      <SelectValue placeholder="Select team member..." />
                    </SelectTrigger>
                    <SelectContent>
                      {teamMembers.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          <div className="flex items-center space-x-2">
                            <div
                              className="w-4 h-4 rounded-full flex items-center justify-center text-xs font-medium text-white"
                              style={{ backgroundColor: member.color }}
                            >
                              {member.name.charAt(0)}
                            </div>
                            <span>{member.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="text-xs">Hours per day</Label>
                <Input
                  type="number"
                  min="0.5"
                  max="12"
                  step="0.5"
                  value={formData.hoursPerDay}
                  onChange={(e) => setFormData(prev => ({ ...prev, hoursPerDay: e.target.value }))}
                  className="h-8"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Start</Label>
                  <Input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">End</Label>
                  <Input
                    type="date"
                    value={formData.endDate}
                    min={formData.startDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowCreateForm(false)
                    if (assignments.length === 0) setOpen(false)
                  }}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleCreate}
                  disabled={!formData.projectId || !formData.teamMemberId || !formData.hoursPerDay}
                >
                  Create
                </Button>
              </div>
            </div>
          )}
        </div>

        {!showCreateForm && assignments.length > 0 && (
          <div className="p-3 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCreateForm(true)}
              className="w-full"
            >
              <Plus className="w-3 h-3 mr-1" />
              Add Assignment
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}