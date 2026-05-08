import { Appointment } from '../entities/appointment.entity';

/**
 * Appointment Repository Interface (Port)
 * 
 * Defines the contract for appointment persistence.
 * Infrastructure layer provides the concrete implementation.
 */
export interface IAppointmentRepository {
  save(appointment: Appointment): Promise<void>;
  findById(id: string): Promise<Appointment | null>;
  findByBookingCode(bookingCode: string): Promise<Appointment | null>;
  findByCalendarEventId(eventId: string): Promise<Appointment | null>;
  findByCustomerPhone(phone: string): Promise<Appointment[]>;
  getNextSequenceNumber(date: Date): Promise<number>;
}
