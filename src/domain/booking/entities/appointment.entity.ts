import { BookingCode } from '../value-objects/booking-code.vo';
import { Customer } from '../value-objects/customer.vo';
import { TimeSlot } from '../value-objects/time-slot.vo';
import { BookingStatus } from '../value-objects/booking-status.vo';
import {
  AppointmentRequested,
  AppointmentConfirmedByBarber,
  AppointmentRejectedByBarber,
  AppointmentRescheduled,
  AppointmentCancelled,
} from '../events';
import { DomainEvent } from '../../../shared/types/domain-event';

export class Appointment {
  public readonly id: string;
  public readonly bookingCode: BookingCode;
  public readonly customer: Customer;
  public slot: TimeSlot;
  public status: BookingStatus;
  public calendarEventId: string | null;
  public serviceType: string;
  public readonly createdAt: Date;
  public updatedAt: Date;

  private _domainEvents: DomainEvent[] = [];

  constructor(props: {
    id: string;
    bookingCode: BookingCode;
    customer: Customer;
    slot: TimeSlot;
    status: BookingStatus;
    calendarEventId: string | null;
    serviceType: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    this.id = props.id;
    this.bookingCode = props.bookingCode;
    this.customer = props.customer;
    this.slot = props.slot;
    this.status = props.status;
    this.calendarEventId = props.calendarEventId;
    this.serviceType = props.serviceType;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  /** Create a new pending appointment and emit AppointmentRequested event */
  static create(props: {
    id: string;
    bookingCode: BookingCode;
    customer: Customer;
    slot: TimeSlot;
    serviceType: string;
  }): Appointment {
    const now = new Date();
    const appointment = new Appointment({
      ...props,
      status: BookingStatus.PENDING_BARBER_CONFIRM,
      calendarEventId: null,
      createdAt: now,
      updatedAt: now,
    });

    appointment.addDomainEvent(
      new AppointmentRequested({
        appointmentId: appointment.id,
        bookingCode: appointment.bookingCode.value,
        customerName: appointment.customer.name,
        customerPhone: appointment.customer.phoneNumber,
        slot: appointment.slot,
        serviceType: appointment.serviceType,
      })
    );

    return appointment;
  }

  confirm(): void {
    this.status = BookingStatus.CONFIRMED;
    this.updatedAt = new Date();
    this.addDomainEvent(
      new AppointmentConfirmedByBarber({
        appointmentId: this.id,
        bookingCode: this.bookingCode.value,
        customerPhone: this.customer.phoneNumber,
      })
    );
  }

  reject(): void {
    this.status = BookingStatus.CANCELLED;
    this.updatedAt = new Date();
    this.addDomainEvent(
      new AppointmentRejectedByBarber({
        appointmentId: this.id,
        bookingCode: this.bookingCode.value,
        customerPhone: this.customer.phoneNumber,
      })
    );
  }

  reschedule(newSlot: TimeSlot): void {
    const oldSlot = this.slot;
    this.slot = newSlot;
    this.status = BookingStatus.RESCHEDULED;
    this.updatedAt = new Date();
    this.addDomainEvent(
      new AppointmentRescheduled({
        appointmentId: this.id,
        bookingCode: this.bookingCode.value,
        oldSlot,
        newSlot,
      })
    );
  }

  cancel(): void {
    this.status = BookingStatus.CANCELLED;
    this.updatedAt = new Date();
    this.addDomainEvent(
      new AppointmentCancelled({
        appointmentId: this.id,
        bookingCode: this.bookingCode.value,
      })
    );
  }

  get domainEvents(): ReadonlyArray<DomainEvent> {
    return this._domainEvents;
  }

  clearDomainEvents(): void {
    this._domainEvents = [];
  }

  private addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }
}
