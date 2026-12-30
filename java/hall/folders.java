abstract class Entry { final String name; Folder parent; Entry(String name) { this.name = name; } abstract long size(); }

class TextFile extends Entry {
  private long size = 0;
  TextFile(String name) { super(name); }
  long size() { return size; }
  void resize(long now) {
    long difference = now - size;
    size = now;
    for (Folder f = parent; f != null; f = f.parent) f.total += difference;
  }
}
class Folder extends Entry {
  long total = 0;
  private final Map<String, Entry> children = new TreeMap<>();
  Folder(String name) { super(name); }
  long size() { return total; }
  void add(Entry e) {
    if (e.parent != null) throw new IllegalArgumentException("Already in a folder: " + e.name);
    for (Folder f = this; f != null; f = f.parent)
      if (f == e) throw new IllegalArgumentException("A folder can't be inside itself");
    if (children.putIfAbsent(e.name, e) != null) throw new IllegalArgumentException("Name is taken: " + e.name);
    e.parent = this;
    for (Folder f = this; f != null; f = f.parent) f.total += e.size();
  }
  void remove(Entry e) {
    if (e.parent != this) throw new IllegalArgumentException("Not in this folder: " + e.name);
    children.remove(e.name);
    for (Folder f = this; f != null; f = f.parent) f.total -= e.size();
    e.parent = null;
  }
  /** Check first, then move, so a refused move changes nothing. */
  void moveTo(Entry e, Folder to) {
    for (Folder f = to; f != null; f = f.parent)
      if (f == e) throw new IllegalArgumentException("A folder can't be inside itself");
    if (to.children.containsKey(e.name)) throw new IllegalArgumentException("Name is taken: " + e.name);
    remove(e);
    to.add(e);
  }
}
