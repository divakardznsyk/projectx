import { openDatabaseSync } from 'expo-sqlite';
import { Directory, File, Paths } from 'expo-file-system';

const db = openDatabaseSync('dandi.db');
db.execSync(`CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY, day TEXT NOT NULL, created INTEGER NOT NULL,
  text TEXT NOT NULL, photo TEXT, drawing TEXT);
CREATE TABLE IF NOT EXISTS goals (id INTEGER PRIMARY KEY, photo TEXT NOT NULL, caption TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS affirmations (id INTEGER PRIMARY KEY, text TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`);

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

const keepPhoto = async (uri) => {
  const name = `${Date.now()}.jpg`;
  await new File(uri).copy(new File(photos, name));
  return name;
};

// `old` is the entry being edited, or undefined for a new one.
export async function saveEntry({ day, text, photo, drawing }, old) {
  let name = null;
  if (photo && photo === old?.photo) name = new File(photo).name;
  else if (photo) name = await keepPhoto(photo);
  const strokes = drawing.length ? JSON.stringify(drawing) : null;
  if (old) db.runSync('UPDATE entries SET text = ?, photo = ?, drawing = ? WHERE id = ?', text, name, strokes, old.id);
  else db.runSync('INSERT INTO entries (day, created, text, photo, drawing) VALUES (?, ?, ?, ?, ?)', day, Date.now(), text, name, strokes);
  if (old?.photo !== photo) removePhoto(old?.photo);
}

export function deleteEntry(entry) {
  db.runSync('DELETE FROM entries WHERE id = ?', entry.id);
  removePhoto(entry.photo);
}

export const allGoals = () =>
  db.getAllSync('SELECT * FROM goals ORDER BY id').map((g) => ({ ...g, photo: new File(photos, g.photo).uri }));
export const addGoal = async (uri) => {
  db.runSync("INSERT INTO goals (photo, caption) VALUES (?, '')", await keepPhoto(uri));
};
export const setCaption = (id, caption) => db.runSync('UPDATE goals SET caption = ? WHERE id = ?', caption, id);
export function deleteGoal(goal) {
  db.runSync('DELETE FROM goals WHERE id = ?', goal.id);
  removePhoto(goal.photo);
}

export const allAffirmations = () => db.getAllSync('SELECT * FROM affirmations ORDER BY id');
export const saveAffirmation = (text, id) =>
  id ? db.runSync('UPDATE affirmations SET text = ? WHERE id = ?', text, id)
    : db.runSync('INSERT INTO affirmations (text) VALUES (?)', text);
export const deleteAffirmation = (id) => db.runSync('DELETE FROM affirmations WHERE id = ?', id);

// True only the first time it is asked on a given day.
export function firstOpenOf(day) {
  const seen = db.getFirstSync("SELECT value FROM meta WHERE key = 'lastOpen'")?.value;
  db.runSync("INSERT OR REPLACE INTO meta (key, value) VALUES ('lastOpen', ?)", day);
  return seen !== day;
}
