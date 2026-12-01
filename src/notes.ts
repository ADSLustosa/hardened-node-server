import { randomUUID } from 'node:crypto';
import { HttpError } from './errors.ts';

export interface Note {
  readonly id: string;
  readonly title: string;
  readonly content: string;
}

export interface NoteInput {
  title: string;
  content: string;
}

export interface NoteStore {
  list(): readonly Note[];
  create(input: NoteInput): Note;
}

const MAX_TITLE_LENGTH = 100;
const MAX_CONTENT_LENGTH = 10_000;
const ALLOWED_FIELDS = new Set(['title', 'content']);

export function createNoteStore(): NoteStore {
  const notes: Note[] = [];

  return {
    list: () => [...notes],
    create: (input) => {
      const note: Note = { id: randomUUID(), title: input.title, content: input.content };
      notes.push(note);
      return note;
    },
  };
}

export function parseNoteInput(data: unknown): NoteInput {
  if (!isRecord(data)) {
    throw invalidNote();
  }

  if (Object.keys(data).some((key) => !ALLOWED_FIELDS.has(key))) {
    throw invalidNote();
  }

  const { title, content = '' } = data;

  if (typeof title !== 'string' || title.trim() === '' || title.length > MAX_TITLE_LENGTH) {
    throw invalidNote();
  }

  if (typeof content !== 'string' || content.length > MAX_CONTENT_LENGTH) {
    throw invalidNote();
  }

  return { title: title.trim(), content };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function invalidNote(): HttpError {
  return new HttpError(400, 'Invalid note');
}
