export type StoredPhoto = {
  contentType: string;
  data: Uint8Array;
};

export interface PhotoRepository {
  save(photo: StoredPhoto): Promise<string>;
  find(id: string): Promise<StoredPhoto | null>;
}
