// 3.8 Rate limiter
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

class Main {
  public static void main(String[] args) throws Exception {
    Tests.all();
    Check.end("TEKCUB");
  }
}

// ==== your part ====
class Bucket {
  final double tokens;
  final long at;                    // when it was last looked at, in milliseconds
  Bucket(double tokens, long at) { this.tokens = tokens; this.at = at; }
}

class RateLimiter {
  private final double size, perSecond;
  private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();
  RateLimiter(double size, double perSecond) { this.size = size; this.perSecond = perSecond; }

  /** Refill for the time that has passed, then take one token if there is one. */
  boolean allow(String user, long nowMs) {
    Bucket b = buckets.getOrDefault(user, new Bucket(size, nowMs));
    if (b.tokens < 1) return false;
    buckets.put(user, new Bucket(b.tokens - 1, nowMs));     // and the refill?
    return true;
  }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() throws Exception {
    RateLimiter ten = new RateLimiter(10, 1);
    Check.that("a burst of ten is fine, the eleventh isn't", () -> count(ten, "asha", 11, 0) == 10);
    Check.that("another user has a bucket of their own", () -> ten.allow("ravi", 0));
    Check.that("after three seconds, three more", () -> count(ten, "asha", 5, 3000) == 3);
    Check.that("after an hour the bucket is full, not fuller", () -> count(ten, "asha", 50, 3600_000) == 10);
    Check.that("the clock steps back: no gift", () -> !ten.allow("asha", 3599_000));
    Check.that("eight workers at once get ten, not eleven", () -> {
      for (int i = 0; i < 300; i++) if (together() != 10) return false;
      return true;
    });
  }
  static int count(RateLimiter l, String user, int tries, long now) {
    int yes = 0;
    for (int i = 0; i < tries; i++) if (l.allow(user, now)) yes++;
    return yes;
  }
  static int together() throws Exception {
    RateLimiter l = new RateLimiter(10, 1);
    AtomicInteger yes = new AtomicInteger();
    CountDownLatch start = new CountDownLatch(1);
    List<Thread> workers = new ArrayList<>();
    for (int i = 0; i < 8; i++) {
      Thread t = new Thread(() -> {
        try { start.await(); } catch (InterruptedException e) { return; }
        yes.addAndGet(count(l, "bot", 20, 0));
      });
      t.start();
      workers.add(t);
    }
    start.countDown();
    for (Thread t : workers) t.join();
    return yes.get();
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
