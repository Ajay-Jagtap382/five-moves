// A text editor with undo
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("ECAPSKCAB");
  }
}

// ==== your part ====
class Editor {
  void insert(int at, String text) { throw new UnsupportedOperationException("write me"); }
  void delete(int from, int to) { throw new UnsupportedOperationException("write me"); }      // “to” itself stays
  boolean undo() { throw new UnsupportedOperationException("write me"); }                     // false when there is nothing to undo
  @Override public String toString() { return "?"; }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    Check.that("insert", () -> {
      Editor e = new Editor();
      e.insert(0, "ac");
      e.insert(1, "b");
      return e.toString().equals("abc");
    });
    Check.that("delete, and undo brings the same letter back", () -> {
      Editor e = new Editor();
      e.insert(0, "abc");
      e.delete(1, 2);
      boolean gone = e.toString().equals("ac");
      return gone && e.undo() && e.toString().equals("abc");
    });
    Check.that("undo goes back step by step", () -> {
      Editor e = new Editor();
      e.insert(0, "tea");
      e.insert(3, " stall");
      e.delete(0, 4);
      e.undo();
      e.undo();
      return e.toString().equals("tea");
    });
    Check.that("nothing to undo is no error", () -> !new Editor().undo());
    Check.that("ten thousand edits in a long text", () -> {
      Editor e = new Editor();
      e.insert(0, "x".repeat(100_000));
      for (int i = 0; i < 10_000; i++) e.insert(i, "y");      // a full copy each time needs a gigabyte
      for (int i = 0; i < 10_000; i++) e.undo();
      return e.toString().length() == 100_000 && !e.toString().contains("y");
    });
  }
}

