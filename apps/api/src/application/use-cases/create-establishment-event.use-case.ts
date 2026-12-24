import { assertValidEventSlot } from "../../domain/backoffice/event-rules.js";
import type { EstablishmentEventRepository } from "../ports/establishment-event-repository.js";

export type CreateEstablishmentEventInput = {
  establishmentId: string;
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
  now?: Date;
};

export class CreateEstablishmentEventUseCase {
  constructor(private readonly events: EstablishmentEventRepository) {}

  async execute({ now = new Date(), ...event }: CreateEstablishmentEventInput): Promise<void> {
    assertValidEventSlot(event.startsAt, event.endsAt, now);
    await this.events.create(event);
  }
}
