import { assertValidEventSlot } from "../../domain/backoffice/event-rules.js";
import type { EstablishmentEventRepository } from "../ports/establishment-event-repository.js";
import type { StorePhotoUseCase } from "./store-photo.use-case.js";

export type CreateEstablishmentEventInput = {
  establishmentId: string;
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
  capacity: number | null;
  photo: Uint8Array | null;
  now?: Date;
};

export class CreateEstablishmentEventUseCase {
  constructor(private readonly events: EstablishmentEventRepository, private readonly storePhoto: StorePhotoUseCase) {}

  async execute({ now = new Date(), photo, ...event }: CreateEstablishmentEventInput): Promise<void> {
    assertValidEventSlot(event.startsAt, event.endsAt, now);
    const photoUrl = photo === null ? null : await this.storePhoto.execute(photo);
    await this.events.create({ ...event, photoUrl });
  }
}
