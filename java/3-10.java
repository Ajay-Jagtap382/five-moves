// 3.10 A hospital token desk
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

class Main {
  public static void main(String[] args) throws Exception {
    Tests.all();
    Check.end("ESRUN");
  }
}

// ==== your part ====
enum Urgency { EMERGENCY, SOON, NORMAL }

class Token {
  final int number;
  Urgency urgency;
  Token(int number, Urgency urgency) { this.number = number; this.urgency = urgency; }
}

class Desk {
  private int nextNumber = 1;
  private final Queue<Token> waiting = new ArrayDeque<>();     // is this the right queue?

  synchronized Token arrive(Urgency u) {
    Token t = new Token(nextNumber++, u);
    waiting.add(t);
    return t;
  }
  /** The nurse sees that somebody is worse than they looked. */
  synchronized void raise(Token t, Urgency u) {
    t.urgency = u;
  }
  synchronized Optional<Token> callNext() { return Optional.ofNullable(waiting.poll()); }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() throws Exception {
    Desk desk = new Desk();
    Token one = desk.arrive(Urgency.NORMAL), two = desk.arrive(Urgency.NORMAL);
    Token three = desk.arrive(Urgency.NORMAL), four = desk.arrive(Urgency.EMERGENCY);
    Token five = desk.arrive(Urgency.EMERGENCY);
    Check.that("the emergency comes first", () -> desk.callNext().get() == four);
    Check.that("two emergencies: by number", () -> desk.callNext().get() == five);
    desk.raise(three, Urgency.SOON);
    Check.that("three got worse, and comes before one and two", () -> desk.callNext().get() == three);
    desk.raise(five, Urgency.EMERGENCY);
    Check.that("who has left doesn't come back", () -> desk.callNext().get() == one);
    Check.that("then the last one", () -> desk.callNext().get() == two);
    Check.that("an empty desk calls nobody", () -> desk.callNext().isEmpty());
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
