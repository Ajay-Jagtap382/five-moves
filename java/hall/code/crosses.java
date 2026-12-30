// Noughts and crosses, any size
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("LANOGAID");
  }
}

// ==== your part ====
class Grid {
  Grid(int n) { }
  char whoseTurn() { throw new UnsupportedOperationException("write me"); }                 // 'X' begins, then 'O'
  /** Gives back "X wins", "draw" or "go on". A bad move is an IllegalArgumentException. */
  String play(int row, int col) { throw new UnsupportedOperationException("write me"); }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    Check.that("X and O take turns", () -> {
      Grid g = new Grid(3);
      char first = g.whoseTurn();
      return g.play(0, 0).equals("go on") && first == 'X' && g.whoseTurn() == 'O';
    });
    Check.that("one diagonal wins", () -> moves(3, "00 01 11 02 22").equals("X wins"));
    Check.that("the other diagonal wins too", () -> moves(3, "02 00 11 01 20").equals("X wins"));
    Check.that("a full row wins, not a nearly full one", () ->
        moves(3, "00 10 01 11").equals("go on") && moves(3, "00 10 01 11 02").equals("X wins"));
    Check.that("nobody wins", () -> moves(3, "00 01 02 11 10 12 21 20 22").equals("draw"));
    Check.that("a taken square is refused, and the turn stays", () -> {
      Grid g = new Grid(3);
      g.play(1, 1);
      try { g.play(1, 1); return false; } catch (IllegalArgumentException e) { return g.whoseTurn() == 'O'; }
    });
    Check.that("a board of 2,000 by 2,000 is as quick as a small one", () -> {
      long start = System.nanoTime();
      Grid g = new Grid(2000);
      String last = "";
      for (int i = 0; i < 2000; i++) {
        last = g.play(0, i);
        if (i < 1999) g.play(1 + i % 2, i);
      }
      return last.equals("X wins") && System.nanoTime() - start < 2_000_000_000L;
    });
  }
  static String moves(int n, String list) {
    Grid g = new Grid(n);
    String last = "";
    for (String m : list.split(" ")) last = g.play(m.charAt(0) - '0', m.charAt(1) - '0');
    return last;
  }
}

