class Editor {
  private record Edit(int at, String removed, String added) {}
  private final StringBuilder text = new StringBuilder();
  private final Deque<Edit> undo = new ArrayDeque<>(), redo = new ArrayDeque<>();

  void insert(int at, String added) { replace(at, at, added); }
  void delete(int from, int to) { replace(from, to, ""); }
  void replace(int from, int to, String added) {
    Edit e = new Edit(from, text.substring(from, to), added);
    text.replace(from, to, added);
    undo.push(e);
    redo.clear();                              // a new edit ends the old future
  }
  boolean undo() {
    if (undo.isEmpty()) return false;
    Edit e = undo.pop();
    text.replace(e.at, e.at + e.added.length(), e.removed);
    redo.push(e);
    return true;
  }
  boolean redo() {
    if (redo.isEmpty()) return false;
    Edit e = redo.pop();
    text.replace(e.at, e.at + e.removed.length(), e.added);
    undo.push(e);
    return true;
  }
  @Override public String toString() { return text.toString(); }
}
