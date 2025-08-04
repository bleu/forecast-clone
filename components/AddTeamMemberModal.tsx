'use client'

import { useState } from 'react'
import { X, User } from 'lucide-react'
import { useForecast } from '@/lib/context-simple'

interface AddTeamMemberModalProps {
  isOpen: boolean
  onClose: () => void
}

const memberColors = [
  '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444',
  '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
]

const commonRoles = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Designer',
  'Project Manager',
  'DevOps Engineer',
  'QA Engineer',
  'Product Manager',
  'Data Analyst',
  'Marketing Specialist'
]

export function AddTeamMemberModal({ isOpen, onClose }: AddTeamMemberModalProps) {
  const { addTeamMember } = useForecast()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    capacity: '40',
    color: memberColors[0],
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const memberData = {
      name: formData.name,
      email: formData.email,
      role: formData.role,
      capacity: parseInt(formData.capacity),
      color: formData.color,
      isActive: true,
    }
    
    addTeamMember(memberData)
    onClose()
    setFormData({
      name: '',
      email: '',
      role: '',
      capacity: '40',
      color: memberColors[0],
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Add Team Member</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter full name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email *
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter email address"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role *
            </label>
            <select
              required
              value={formData.role}
              onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select a role</option>
              {commonRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Weekly Capacity (hours) *
            </label>
            <input
              type="number"
              required
              min="1"
              max="60"
              value={formData.capacity}
              onChange={(e) => setFormData(prev => ({ ...prev, capacity: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="40"
            />
            <p className="text-xs text-gray-500 mt-1">
              Total hours available per week (typically 40 for full-time)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Avatar Color
            </label>
            <div className="flex flex-wrap gap-2">
              {memberColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, color }))}
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-white text-xs font-medium ${
                    formData.color === color ? 'border-gray-400 ring-2 ring-gray-200' : 'border-gray-200'
                  }`}
                  style={{ backgroundColor: color }}
                >
                  {formData.color === color && formData.name ? formData.name.charAt(0).toUpperCase() : ''}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              Add Team Member
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}