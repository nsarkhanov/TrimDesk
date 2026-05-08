import { v4 as uuidv4 } from 'uuid';

/**
 * Base Domain Event
 * 
 * All domain events extend this class.
 * Events are immutable records of something significant that happened in the domain.
 */
export abstract class DomainEvent {
  public readonly eventId: string;
  public readonly eventType: string;
  public readonly occurredAt: Date;

  protected constructor(eventType: string) {
    this.eventId = uuidv4();
    this.eventType = eventType;
    this.occurredAt = new Date();
  }
}
