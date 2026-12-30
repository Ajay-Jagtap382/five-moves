// 3.6 Movie booking
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

class Main {
  public static void main(String[] args) throws Exception {
    Tests.all();
    Check.end("NIATRUC");
  }
}

// ==== your part ====
class Hold {
  final String user;
  final Instant endsAt;
  Hold(String user, Instant endsAt) { this.user = user; this.endsAt = endsAt; }
}

class Show {
  private final Map<Integer, Hold> holds = new HashMap<>();
  private final Map<Integer, String> booked = new HashMap<>();   // seat -> the payment that bought it

  /** Holds a free seat for five minutes. */
  synchronized boolean hold(int seat, String user, Instant now) {
    if (booked.containsKey(seat) || holds.containsKey(seat)) return false;
    holds.put(seat, new Hold(user, now.plusSeconds(300)));
    return true;
  }

  /** The payment has arrived. False means: give the money back. */
  synchronized boolean confirm(int seat, String user, String paymentId, Instant now) {
    holds.remove(seat);
    booked.put(seat, paymentId);
    return true;
  }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() throws Exception {
    Instant ten = Instant.parse("2027-01-01T10:00:00Z");
    Instant later = ten.plusSeconds(301);
    Show show = new Show();
    Check.that("Asha holds seat 5", () -> show.hold(5, "Asha", ten));
    Check.that("Ravi can't have it now", () -> !show.hold(5, "Ravi", ten.plusSeconds(60)));
    Check.that("Asha may ask again", () -> show.hold(5, "Asha", ten.plusSeconds(60)));
    Check.that("but asking again adds no time: later Ravi gets it", () -> show.hold(5, "Ravi", later));
    Check.that("Asha's late payment is given back", () -> !show.confirm(5, "Asha", "pay-1", later));
    Check.that("Ravi pays in time", () -> show.confirm(5, "Ravi", "pay-2", later.plusSeconds(10)));
    Check.that("the same message twice: still yes", () -> show.confirm(5, "Ravi", "pay-2", later.plusSeconds(11)));
    Check.that("a second payment: give it back", () -> !show.confirm(5, "Ravi", "pay-3", later.plusSeconds(12)));
    Check.that("a sold seat can't be held", () -> !show.hold(5, "Asha", later.plusSeconds(9999)));
    Check.that("nobody held seat 6, so nobody buys it", () -> !show.confirm(6, "Asha", "pay-4", ten));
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
