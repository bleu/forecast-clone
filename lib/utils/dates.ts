import { format } from 'date-fns'

/**
 * Creates a Date object from a date string (YYYY-MM-DD) or existing Date
 * No timezone handling - just creates the date as-is
 */
export function createDate(input: string | Date): Date {
  if (input instanceof Date) {
    return input
  }
  
  if (typeof input === 'string') {
    // For YYYY-MM-DD format, create date directly
    if (input.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [year, month, day] = input.split('-').map(Number)
      return new Date(year, month - 1, day)
    }
    
    // For ISO strings, just parse normally
    return new Date(input)
  }
  
  throw new Error(`Invalid date input: ${input}`)
}

/**
 * Converts a Date object to YYYY-MM-DD string format
 */
export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

/**
 * Parses a stored date back to a Date object
 * Handles both ISO strings and simple date strings
 */
export function parseStoredDate(dateString: string): Date {
  return createDate(dateString)
}

/**
 * Formats a date for display
 */
export function formatDisplayDate(date: Date, formatString: string = 'MMM d, yyyy'): string {
  return format(date, formatString)
}

/**
 * Checks if two dates are the same day
 */
export function isSameDay(date1: Date, date2: Date): boolean {
  return toDateString(date1) === toDateString(date2)
}