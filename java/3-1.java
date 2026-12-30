// 3.1 The workbench
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

class Main {
  public static void main(String[] args) throws Exception {
    Tests.all();
    Check.end("OGNAM");
  }
}

// ==== your part ====
class Stall {
  private final Map<Integer, String> ready = new HashMap<>();

  void markReady(int token, String item) { ready.put(token, item); }

  /** Hands out the item and forgets the token. A wrong token gets an error that names it. */
  String collect(int token) {
    return ready.get(token);
  }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() throws Exception {
    Stall stall = new Stall();
    stall.markReady(7, "tea");
    Check.that("a wrong token gets an error that names it", () -> Check.fails(() -> stall.collect(9), "9"));
    Check.that("after that, nothing is lost", () -> "tea".equals(stall.collect(7)));
    Check.that("nobody collects twice", () -> Check.fails(() -> stall.collect(7), "7"));
  }
}

interface Try { boolean ok() throws Exception; }
class Check {
  private static int red = 0;
  static void that(String what, Try test) {
    boolean ok = false;
    String note = "";
    try { ok = test.ok(); } catch (Exception | StackOverflowError e) { note = "  (" + e + ")"; }
    if (!ok) red++;
    System.out.println((ok ? "green  " : "RED    ") + what + note);
  }
  static boolean fails(Runnable r, String part) {
    try { r.run(); return false; }
    catch (RuntimeException e) { return String.valueOf(e.getMessage()).contains(part); }
  }
  static void end(String word) {
    System.out.println(red == 0
        ? "\nAll green. Your word: " + new StringBuilder(word).reverse()
        : "\n" + red + " red. Read the first one, and change your part.");
    System.exit(0);
  }
}
