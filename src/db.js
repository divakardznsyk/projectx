import { openDatabaseSync } from 'expo-sqlite';
import { Directory, File, Paths } from 'expo-file-system';

const db = openDatabaseSync('dandi.db');
db.execSync(`CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY, day TEXT NOT NULL, created INTEGER NOT NULL,
  text TEXT NOT NULL, photo TEXT, drawing TEXT)`);

// Only file names are stored; the app's folder path can change between installs.
const photos = new Directory(Paths.document, 'photos');
photos.create({ idempotent: true, intermediates: true });

const fromRow = (r) => ({
  ...r,
  photo: r.photo ? new File(photos, r.photo).uri : null,
  drawing: r.drawing ? JSON.parse(r.drawing) : [],
});

export const allEntries = () => db.getAllSync('SELECT * FROM entries ORDER BY created').map(fromRow);

const removePhoto = (uri) => {
  if (!uri) return;
  const f = new File(uri);
  if (f.exists) f.delete();
};

// `old` is the entry being edited, or undefined for a new one.
export async function saveEntry({ day, text, photo, drawing }, old) {
  let name = null;
  if (photo && photo === old?.photo) name = new File(photo).name;
  else if (photo) {
    name = `${Date.now()}.jpg`;
    await new File(photo).copy(new File(photos, name));
  }
  const strokes = drawing.length ? JSON.stringify(drawing) : null;
  if (old) db.runSync('UPDATE entries SET text = ?, photo = ?, drawing = ? WHERE id = ?', text, name, strokes, old.id);
  else db.runSync('INSERT INTO entries (day, created, text, photo, drawing) VALUES (?, ?, ?, ?, ?)', day, Date.now(), text, name, strokes);
  if (old?.photo !== photo) removePhoto(old?.photo);
}

export function deleteEntry(entry) {
  db.runSync('DELETE FROM entries WHERE id = ?', entry.id);
  removePhoto(entry.photo);
}
