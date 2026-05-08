/**
 * TimeSlot Value Object
 * 
 * Represents an available or reserved time window on the barber's calendar.
 */
export class TimeSlot {
  public readonly startTime: Date;
  public readonly endTime: Date;

  constructor(startTime: Date, endTime: Date) {
    if (endTime <= startTime) {
      throw new Error('TimeSlot endTime must be after startTime');
    }
    this.startTime = startTime;
    this.endTime = endTime;
  }

  /** Duration in minutes */
  get durationMinutes(): number {
    return (this.endTime.getTime() - this.startTime.getTime()) / (1000 * 60);
  }

  /** Check if this slot overlaps with another */
  overlaps(other: TimeSlot): boolean {
    return this.startTime < other.endTime && other.startTime < this.endTime;
  }

  equals(other: TimeSlot): boolean {
    return (
      this.startTime.getTime() === other.startTime.getTime() &&
      this.endTime.getTime() === other.endTime.getTime()
    );
  }

  toString(): string {
    return `${this.startTime.toISOString()} → ${this.endTime.toISOString()}`;
  }
}
