// 3.5 Two workers, one seat
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

class Main {
  public static void main(String[] args) throws Exception {
    Tests.all();
    Check.end("TEKCIT");
  }
}

// ==== your part ====
class Show {
  private final Set<Integer> sold = new HashSet<>();

  /** True for exactly one buyer of each seat. */
  boolean book(int seat) {
    if (sold.contains(seat)) return false;
    Thread.yield();                 // another worker may run here at any time
    sold.add(seat);
    return true;
  }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() throws Exception {
    Check.that("one buyer gets a free seat", () -> new Show().book(14));
    Check.that("the next one doesn't", () -> { Show s = new Show(); return s.book(14) && !s.book(14); });
    Check.that("eight workers, two hundred shows, one winner each", () -> {
      for (int round = 0; round < 200; round++) if (winners() != 1) return false;
      return true;
    });
  }
  /** Eight workers reach for seat 14 at the same moment. */
  static int winners() throws Exception {
    Show show = new Show();
    AtomicInteger winners = new AtomicInteger();
    CountDownLatch start = new CountDownLatch(1);
    List<Thread> workers = new ArrayList<>();
    for (int i = 0; i < 8; i++) {
      Thread t = new Thread(() -> {
        try { start.await(); } catch (InterruptedException e) { return; }
        for (int k = 0; k < 20; k++) if (show.book(14)) winners.incrementAndGet();
      });
      t.start();
      workers.add(t);
    }
    start.countDown();
    for (Thread t : workers) t.join();
    return winners.get();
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
