import { detectImageType, maxPhotoBytes } from "../../domain/backoffice/image-type.js";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { PhotoRepository } from "../ports/photo-repository.js";

export class StorePhotoUseCase {
  constructor(private readonly photos: PhotoRepository) {}

  async execute(bytes: Uint8Array): Promise<string> {
    const contentType = detectImageType(bytes);
    if (contentType === null || bytes.length > maxPhotoBytes) {
      throw AppErrors.validation("Photo : image JPEG, PNG ou WebP de 4 Mo au maximum.");
    }
    return `/photos/${await this.photos.save({ contentType, data: bytes })}`;
  }
}
