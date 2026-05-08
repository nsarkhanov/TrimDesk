import { ChannelIdentity } from '../../../shared/types/channel.types';

/**
 * Customer Value Object
 * 
 * Represents a barbershop customer, always derived from channel identity.
 * No separate user registration is required.
 */
export class Customer {
  public readonly name: string;
  public readonly phoneNumber: string;
  public readonly channelIdentity: ChannelIdentity;

  constructor(props: {
    name: string;
    phoneNumber: string;
    channelIdentity: ChannelIdentity;
  }) {
    if (!props.phoneNumber || !props.phoneNumber.startsWith('+')) {
      throw new Error(`Phone number must be in E.164 format: ${props.phoneNumber}`);
    }

    this.name = props.name;
    this.phoneNumber = props.phoneNumber;
    this.channelIdentity = props.channelIdentity;
  }

  equals(other: Customer): boolean {
    return this.phoneNumber === other.phoneNumber;
  }
}
