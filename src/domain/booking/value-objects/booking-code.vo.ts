/**
 * BookingCode Value Object
 * 
 * Human-readable unique identifier for appointments.
 * Format: BSB-YYYYMMDD-NNNN (e.g., BSB-20260508-0042)
 */
export class BookingCode {
  public readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(date: Date, sequenceNumber: number): BookingCode {
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const seq = String(sequenceNumber).padStart(4, '0');
    return new BookingCode(`BSB-${dateStr}-${seq}`);
  }

  static fromString(code: string): BookingCode {
    const pattern = /^BSB-\d{8}-\d{4}$/;
    if (!pattern.test(code)) {
      throw new Error(`Invalid booking code format: ${code}`);
    }
    return new BookingCode(code);
  }

  equals(other: BookingCode): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
