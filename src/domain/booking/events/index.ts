import { DomainEvent } from '../../../shared/types/domain-event';
import { TimeSlot } from '../value-objects/time-slot.vo';

// ── Appointment Requested ────────────────────
export class AppointmentRequested extends DomainEvent {
  constructor(
    public readonly payload: {
      appointmentId: string;
      bookingCode: string;
      customerName: string;
      customerPhone: string;
      slot: TimeSlot;
      serviceType: string;
    }
  ) {
    super('AppointmentRequested');
  }
}

// ── Appointment Confirmed by Barber ──────────
export class AppointmentConfirmedByBarber extends DomainEvent {
  constructor(
    public readonly payload: {
      appointmentId: string;
      bookingCode: string;
      customerPhone: string;
    }
  ) {
    super('AppointmentConfirmedByBarber');
  }
}

// ── Appointment Rejected by Barber ───────────
export class AppointmentRejectedByBarber extends DomainEvent {
  constructor(
    public readonly payload: {
      appointmentId: string;
      bookingCode: string;
      customerPhone: string;
    }
  ) {
    super('AppointmentRejectedByBarber');
  }
}

// ── Appointment Rescheduled ──────────────────
export class AppointmentRescheduled extends DomainEvent {
  constructor(
    public readonly payload: {
      appointmentId: string;
      bookingCode: string;
      oldSlot: TimeSlot;
      newSlot: TimeSlot;
    }
  ) {
    super('AppointmentRescheduled');
  }
}

// ── Appointment Cancelled ────────────────────
export class AppointmentCancelled extends DomainEvent {
  constructor(
    public readonly payload: {
      appointmentId: string;
      bookingCode: string;
    }
  ) {
    super('AppointmentCancelled');
  }
}
