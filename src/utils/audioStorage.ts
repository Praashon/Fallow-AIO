import { set, get, del, keys } from "idb-keyval";

export interface CustomTrack {
  id: string;
  name: string;
  blob: Blob;
  mimeType: string;
}

const STORE_KEY_PREFIX = "fallow-audio-";

export const audioStorage = {
  saveTrack: async (track: CustomTrack) => {
    try {
      await set(`${STORE_KEY_PREFIX}${track.id}`, track);
      return true;
    } catch (error) {
      console.error("Failed to save audio to IndexedDB", error);
      throw error;
    }
  },

  getTrack: async (id: string): Promise<CustomTrack | undefined> => {
    return await get(`${STORE_KEY_PREFIX}${id}`);
  },

  getAllTracks: async (): Promise<CustomTrack[]> => {
    const allKeys = await keys();
    const trackKeys = allKeys.filter(
      (k) => typeof k === "string" && k.startsWith(STORE_KEY_PREFIX),
    );
    const tracks = await Promise.all(trackKeys.map((k) => get(k)));
    return tracks.filter((t): t is CustomTrack => !!t);
  },

  deleteTrack: async (id: string) => {
    await del(`${STORE_KEY_PREFIX}${id}`);
  },
};
