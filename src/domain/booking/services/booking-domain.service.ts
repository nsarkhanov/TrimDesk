import { v4 as uuidv4 } from 'uuid';
import { Appointment } from '../entities/appointment.entity';
import { BookingCode } from '../value-objects/booking-code.vo';
import { Customer } from '../value-objects/customer.vo';
import { TimeSlot } from '../value-objects/time-slot.vo';
import { IAppointmentRepository } from '../repositories/appointment.repository';
import { ICalendarAdapter } from '../../calendar/adapters/calendar-adapter.interface';

/**
 * Booking Domain Service
 * 
 * Orchestrates booking operations across the Appointment aggregate
 * and the Calendar bounded context.
 */
export class BookingDomainService {
  constructor(
    private readonly appointmentRepo: IAppointmentRepository,
    private readonly calendarAdapter: ICalendarAdapter
  ) {}

  async findAvailableSlots(date: Date, durationMinutes: number): Promise<TimeSlot[]> {
    return this.calendarAdapter.getAvailableSlots(date, durationMinutes);
  }

  async createPendingAppointment(
    customer: Customer,
    slot: TimeSlot,
    serviceType: string
  ): Promise<Appointment> {
    const sequenceNumber = await this.appointmentRepo.getNextSequenceNumber(slot.startTime);
    const bookingCode = BookingCode.create(slot.startTime, sequenceNumber);

    const appointment = Appointment.create({
      id: uuidv4(),
      bookingCode,
      customer,
      slot,
      serviceType,
    });

    // Create tentative calendar event
    const eventId = await this.calendarAdapter.createEvent(appointment);
    appointment.calendarEventId = eventId;

    await this.appointmentRepo.save(appointment);

    return appointment;
  }

  async rescheduleAppointment(bookingCode: string, newSlot: TimeSlot): Promise<Appointment> {
    const appointment = await this.appointmentRepo.findByBookingCode(bookingCode);
    if (!appointment) {
      throw new Error(`Appointment not found: ${bookingCode}`);
    }

    appointment.reschedule(newSlot);

    if (appointment.calendarEventId) {
      await this.calendarAdapter.updateEvent(appointment.calendarEventId, newSlot);
    }

    await this.appointmentRepo.save(appointment);

    return appointment;
  }

  async cancelAppointment(bookingCode: string): Promise<void> {
    const appointment = await this.appointmentRepo.findByBookingCode(bookingCode);
    if (!appointment) {
      throw new Error(`Appointment not found: ${bookingCode}`);
    }

    appointment.cancel();

    if (appointment.calendarEventId) {
      await this.calendarAdapter.deleteEvent(appointment.calendarEventId);
    }

    await this.appointmentRepo.save(appointment);
  }

  async getAppointmentByCode(bookingCode: string): Promise<Appointment | null> {
    return this.appointmentRepo.findByBookingCode(bookingCode);
  }
}
