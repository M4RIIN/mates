import { AppErrors } from "../../domain/shared/app-error.js";
import type { PhotoRepository, StoredPhoto } from "../ports/photo-repository.js";

export class GetStoredPhotoUseCase {
  constructor(private readonly photos: PhotoRepository) {}

  async execute(id: string): Promise<StoredPhoto> {
    const photo = await this.photos.find(id);
    if (photo === null) throw AppErrors.notFound("Photo introuvable");
    return photo;
  }
}
