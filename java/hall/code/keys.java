// A key store with end times
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("MOORKAOLC");
  }
}

// ==== your part ====
class KeyStore {
  /** Time comes in as a number of milliseconds, so tests don't have to wait. */
  void put(String key, String text, long now) { throw new UnsupportedOperationException("write me"); }                 // lives for ever
  void put(String key, String text, long now, long livesMs) { throw new UnsupportedOperationException("write me"); }
  String get(String key, long now) { throw new UnsupportedOperationException("write me"); }                            // null when it isn't there
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    Check.that("put and get", () -> {
      KeyStore s = new KeyStore();
      s.put("a", "1", 0);
      return "1".equals(s.get("a", 999_999)) && s.get("b", 0) == null;
    });
    Check.that("a key that lives 100 is gone at 100", () -> {
      KeyStore s = new KeyStore();
      s.put("a", "1", 0, 100);
      return "1".equals(s.get("a", 99)) && s.get("a", 100) == null;
    });
    Check.that("written again, it has the new value and the new end", () -> {
      KeyStore s = new KeyStore();
      s.put("a", "old", 0, 100);
      s.put("a", "new", 60, 100);
      return "new".equals(s.get("a", 120)) && s.get("a", 160) == null;
    });
    Check.that("written again without an end, it stays", () -> {
      KeyStore s = new KeyStore();
      s.put("a", "1", 0, 100);
      s.put("a", "2", 50);
      return "2".equals(s.get("a", 5_000));
    });
    Check.that("keys that nobody reads don't pile up", () -> {
      KeyStore s = new KeyStore();
      String big = "x".repeat(1000);
      for (int i = 0; i < 1_000_000; i++) s.put("k" + i, big + i, i, 10);   // a gigabyte, if they stay
      Runtime r = Runtime.getRuntime();
      System.gc();
      return s.get("k999999", 1_000_000) != null && r.totalMemory() - r.freeMemory() < 300_000_000L;
    });
  }
}

