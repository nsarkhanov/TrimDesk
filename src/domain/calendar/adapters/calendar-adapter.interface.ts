import { Appointment } from '../../booking/entities/appointment.entity';
import { TimeSlot } from '../../booking/value-objects/time-slot.vo';

/**
 * Calendar Adapter Interface
 * 
 * Abstraction for calendar providers (Google Calendar, Outlook, Calendly, etc.)
 * Infrastructure layer provides concrete implementations.
 */
export interface ICalendarAdapter {
  getAvailableSlots(date: Date, durationMinutes: number): Promise<TimeSlot[]>;
  createEvent(appointment: Appointment): Promise<string>; // returns eventId
  updateEvent(eventId: string, newSlot: TimeSlot): Promise<void>;
  deleteEvent(eventId: string): Promise<void>;
  watchForChanges(calendarId: string, webhookUrl: string): Promise<void>;
}
