import { CreateEntryInput } from "../schema/entry.schema";
import { EntriesResponse, Entry, CreateEntryDTO } from "../types/entry.types";
import { API_CONFIG } from "@/shared/config/api.config"; 
import { Emotion } from "@/shared/constants/emotions";
import { EntryType } from "@/shared/constants/entry-type";
import { ApiResponse } from "@/shared/types/api.types";

export async function getEntries(
  limit: number, 
  cursor?: string,
  type?: EntryType,
  emotion?: Emotion
): Promise<EntriesResponse> {
  try {
    const params = new URLSearchParams({
      limit: limit.toString(),
    });

    if (cursor) {
      params.append('cursor', cursor);
    }
    
    if (type) {
      params.append('type', type);
    }
    
    if (emotion) {
      params.append('emotion', emotion);
    }

    const url = `${API_CONFIG.BASE_URL}/entries?${params.toString()}`;

    // Entry feeds are user-generated and change immediately after a post.
    // React Query handles short-lived client caching; the server-rendered list
    // should always start from the latest API response.
    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
      console.error("Fetch error:", response.status, response.statusText);
      throw new Error("The entries feed is down. Try again in a bit.");
    }

    const data: EntriesResponse = await response.json();

    return data;
  } catch (error) {
    if (error instanceof Error && error.message === "The entries feed is down. Try again in a bit.") {
      throw error;
    }

    console.error("Fetch error:", error);
    throw new Error("Couldn't load the entries. Refresh and try again.");
  }
}

type CreateEntryOptions = {
  /**
   * Lets the request outlive the page, for a send that starts while the tab is closing. Browsers
   * cap keepalive bodies at 64 KiB, so callers only ask for it when the body fits.
   */
  keepalive?: boolean;
};

/** Starts the request synchronously, so it is already on its way when this returns. */
export async function createEntry(
  data: CreateEntryInput,
  { keepalive = false }: CreateEntryOptions = {},
): Promise<ApiResponse<CreateEntryDTO>> {
  const formData = new FormData();

  if (data.displayName) {
    formData.append("displayName", data.displayName);
  }
  if (data.title) {
    formData.append("title", data.title);
  }
  formData.append("content", data.content);
  formData.append("type", data.type);
  if (data.emotion) {
    formData.append("emotion", data.emotion);
  }
  if (data.variants?.length) {
    data.variants.forEach((v) => {
      formData.append("variants[]", v);
    });
  }

  if (data.avatar && data.avatar.length > 0) {
    formData.append("image", data.avatar[0]);
  }

  const response = await fetch(`${API_CONFIG.BASE_URL}/entries`, {
    method: "POST",
    body: formData,
    keepalive,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const message = typeof error?.message === "string" ? error.message : "";
    throw new Error(message || "The stars didn't catch that. Try again.");
  }

  return response.json();
}

export async function getEntry(id: string): Promise<Entry | null> {
  try {
    const url = `${API_CONFIG.BASE_URL}/entries/${id}`;

    const response = await fetch(url, {
      next: {
        revalidate: 300,
        tags: [`entry-${id}`],
      },
    });

    if (!response.ok) {
      return null;
    }

    const data: ApiResponse<Entry> = await response.json();

    return data.data;
  } catch (error) {
    console.error("Fetch error:", error);
    throw new Error("Couldn't load this entry.");
  }
}
