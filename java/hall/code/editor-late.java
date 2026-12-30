// A text editor: now with redo
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("DRAWROF");
  }
}

// ==== your part ====
class Editor {
  void insert(int at, String text) { throw new UnsupportedOperationException("write me"); }
  void delete(int from, int to) { throw new UnsupportedOperationException("write me"); }
  boolean undo() { throw new UnsupportedOperationException("write me"); }
  boolean redo() { throw new UnsupportedOperationException("write me"); }                     // new
  @Override public String toString() { return "?"; }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    Check.that("redo does it again", () -> {
      Editor e = new Editor();
      e.insert(0, "abc");
      e.delete(0, 1);
      e.undo();
      return e.redo() && e.toString().equals("bc");
    });
    Check.that("undo, redo, undo, redo", () -> {
      Editor e = new Editor();
      e.insert(0, "a");
      e.insert(1, "b");
      e.undo(); e.undo(); e.redo();
      boolean half = e.toString().equals("a");
      return half && e.redo() && e.toString().equals("ab") && !e.redo();
    });
    Check.that("a new edit ends the old future", () -> {
      Editor e = new Editor();
      e.insert(0, "abc");
      e.undo();
      e.insert(0, "x");
      return !e.redo() && e.toString().equals("x");
    });
  }
}

