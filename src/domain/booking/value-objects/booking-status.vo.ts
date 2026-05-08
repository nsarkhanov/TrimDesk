/**
 * BookingStatus Enum
 * 
 * Represents the lifecycle status of an appointment.
 */
export enum BookingStatus {
  PENDING_BARBER_CONFIRM = 'PENDING_BARBER_CONFIRM',
  CONFIRMED = 'CONFIRMED',
  RESCHEDULED = 'RESCHEDULED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}
