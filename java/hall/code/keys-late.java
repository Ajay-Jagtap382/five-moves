// A key store: now count the live keys
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("TNUOCDAEH");
  }
}

// ==== your part ====
class KeyStore {
  void put(String key, String text, long now) { throw new UnsupportedOperationException("write me"); }
  void put(String key, String text, long now, long livesMs) { throw new UnsupportedOperationException("write me"); }
  String get(String key, long now) { throw new UnsupportedOperationException("write me"); }
  int count(long now) { throw new UnsupportedOperationException("write me"); }                 // new: only the live ones
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    Check.that("only live keys count", () -> {
      KeyStore s = new KeyStore();
      s.put("a", "1", 0, 100);
      s.put("b", "2", 0);
      return s.count(99) == 2 && s.count(100) == 1;
    });
    Check.that("a key written twice counts once, and lives on", () -> {
      KeyStore s = new KeyStore();
      s.put("a", "1", 0, 100);
      s.put("a", "1", 50, 100);
      return s.count(60) == 1 && s.count(120) == 1 && s.count(150) == 0;
    });
    Check.that("two keys that end together both go", () -> {
      KeyStore s = new KeyStore();
      s.put("a", "1", 0, 100);
      s.put("b", "1", 0, 100);
      return s.count(100) == 0;
    });
    Check.that("counting a lakh of keys, a lakh times", () -> {
      KeyStore s = new KeyStore();
      for (int i = 0; i < 100_000; i++) s.put("k" + i, "v", 0, 1_000_000 + i);
      long start = System.nanoTime();
      int sum = 0;
      for (int i = 0; i < 100_000; i++) sum += s.count(i) == 100_000 ? 1 : 0;
      return sum == 100_000 && System.nanoTime() - start < 2_000_000_000L;
    });
  }
}

