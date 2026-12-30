// Noughts and crosses: now with three players
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("ELGNAIRT");
  }
}

// ==== your part ====
class Grid {
  Grid(int n, String players) { }           // new: "XO", or "XOZ" for three
  char whoseTurn() { throw new UnsupportedOperationException("write me"); }
  String play(int row, int col) { throw new UnsupportedOperationException("write me"); }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    Check.that("three take turns, and the first comes again", () -> {
      Grid g = new Grid(4, "XOZ");
      StringBuilder turns = new StringBuilder();
      for (int i = 0; i < 4; i++) { turns.append(g.whoseTurn()); g.play(0, i); }
      return turns.toString().equals("XOZX");
    });
    Check.that("the third player can win", () ->
        moves(3, "XOZ", "00 01 20 10 02 21 11 12 22").equals("Z wins"));
    Check.that("two players work as before", () -> moves(3, "XO", "00 01 11 02 22").equals("X wins"));
  }
  static String moves(int n, String players, String list) {
    Grid g = new Grid(n, players);
    String last = "";
    for (String m : list.split(" ")) last = g.play(m.charAt(0) - '0', m.charAt(1) - '0');
    return last;
  }
}

