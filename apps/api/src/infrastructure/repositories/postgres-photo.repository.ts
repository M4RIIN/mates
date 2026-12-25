import { eq } from "drizzle-orm";
import type { PhotoRepository, StoredPhoto } from "../../application/ports/photo-repository.js";
import type { AppDb } from "../db/client.js";
import { storedPhotos } from "../db/schema.js";

export class PostgresPhotoRepository implements PhotoRepository {
  constructor(private readonly db: AppDb) {}

  async save(photo: StoredPhoto): Promise<string> {
    const [row] = await this.db.insert(storedPhotos)
      .values({ contentType: photo.contentType, data: Buffer.from(photo.data) })
      .returning({ id: storedPhotos.id });
    return row!.id;
  }

  async find(id: string): Promise<StoredPhoto | null> {
    const [row] = await this.db.select({ contentType: storedPhotos.contentType, data: storedPhotos.data }).from(storedPhotos).where(eq(storedPhotos.id, id));
    return row ?? null;
  }
}
