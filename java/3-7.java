// 3.7 Food delivery
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

class Main {
  public static void main(String[] args) throws Exception {
    Tests.all();
    Check.end("REDIR");
  }
}

// ==== your part ====
enum Stage {
  PLACED, COOKING, ON_THE_WAY, DELIVERED, CANCELLED;

  /** Which stage may come next? */
  Set<Stage> next() {
    return switch (this) {
      case PLACED -> EnumSet.of(COOKING, CANCELLED);
      // cooking? on the way?
      default -> EnumSet.noneOf(Stage.class);
    };
  }
}

class Rider {
  final String name;
  boolean busy = false;
  Rider(String name) { this.name = name; }
}

class Order {
  private Stage stage = Stage.PLACED;
  private Rider rider;

  synchronized boolean moveTo(Stage to) {
    if (!stage.next().contains(to)) return false;
    if (to == Stage.ON_THE_WAY && rider == null) return false;
    stage = to;
    if (rider != null && stage.next().isEmpty())   // delivered or cancelled
      synchronized (rider) { rider.busy = false; }
    return true;
  }

  /** One order, one rider. And each rider has one order at a time. */
  boolean accept(Rider r) {
    synchronized (r) {
      synchronized (this) {
        rider = r;
        r.busy = true;
        return true;
      }
    }
  }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() throws Exception {
    Order o = new Order();
    Rider ravi = new Rider("Ravi"), meena = new Rider("Meena");
    Check.that("no way from placed to delivered", () -> !o.moveTo(Stage.DELIVERED));
    Check.that("Ravi accepts", () -> o.accept(ravi));
    Check.that("Meena is too late", () -> !o.accept(meena));
    Check.that("Ravi can't take a second order", () -> !new Order().accept(ravi));
    Check.that("cooking, on the way, delivered", () ->
        o.moveTo(Stage.COOKING) && o.moveTo(Stage.ON_THE_WAY) && o.moveTo(Stage.DELIVERED));
    Check.that("after that, nobody can cancel", () -> !o.moveTo(Stage.CANCELLED));
    Check.that("Ravi is free again", () -> new Order().accept(ravi));
    Check.that("nothing leaves without a rider", () -> {
      Order alone = new Order();
      return alone.moveTo(Stage.COOKING) && !alone.moveTo(Stage.ON_THE_WAY);
    });
    Check.that("accept and cancel at the same moment never stand still", () -> neverStuck());
  }
  /** One worker cancels, another accepts, twenty thousand times. */
  static boolean neverStuck() throws Exception {
    for (int i = 0; i < 20000; i++) {
      Order order = new Order();
      Rider r = new Rider("r"), other = new Rider("o");
      order.accept(r);
      Thread a = new Thread(() -> order.moveTo(Stage.CANCELLED));
      Thread b = new Thread(() -> order.accept(r));
      a.setDaemon(true);
      b.setDaemon(true);
      a.start();
      b.start();
      a.join(2000);
      b.join(2000);
      if (a.isAlive() || b.isAlive()) return false;
    }
    return true;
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
