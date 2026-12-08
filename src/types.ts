export interface SoftwareEntry {
  id: string;
  user_id: string;
  title: string;
  platform: string;
  version: string | null;
  source_url: string;
  source_type: string;
  install_notes: string | null;
  tags: string[];
  created_at: string;
}

export interface EntryDraft {
  title: string;
  platform: string;
  version: string | null;
  source_url: string;
  source_type: string;
  install_notes: string | null;
  tags: string[];
}

export const SOURCE_TYPES = [
  "link",
  "archive.org",
  "itch.io",
  "gog",
  "myabandonware",
  "torrent",
  "repo",
] as const;
