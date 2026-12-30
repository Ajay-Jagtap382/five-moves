// 3.9 A parking lot from nothing
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

class Main {
  public static void main(String[] args) throws Exception {
    Tests.all();
    Check.end("YAWETAG");
  }
}

// ==== your part ====
enum Kind {
  BIKE(1), CAR(1), TRUCK(3);
  final int spaces;
  Kind(int spaces) { this.spaces = spaces; }
}
class Ticket {
  final int id;
  Ticket(int id) { this.id = id; }       // what else must it know?
}

/** The tests call only these three. Everything behind them is yours. */
interface ParkingLot {
  Ticket enter(Kind kind, Instant now);  // an IllegalStateException when there is no room
  int exit(int ticketId, Instant now);   // rupees. An IllegalArgumentException for a ticket that isn't open
  int freeSpots();
}
interface PriceRule { int price(Kind kind, Duration stay); }

class Lots {
  static ParkingLot make(int spots, PriceRule rule) {
    throw new UnsupportedOperationException("Return your parking lot here");
  }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() throws Exception {
    Instant ten = Instant.parse("2027-01-01T10:00:00Z");
    PriceRule hourly = (kind, stay) -> (int) Math.max(1, (stay.getSeconds() + 3599) / 3600) * 40 * kind.spaces;
    Check.that("one car in, one car out: 61 minutes cost 80", () -> {
      ParkingLot lot = Lots.make(2, hourly);
      Ticket t = lot.enter(Kind.CAR, ten);
      return lot.freeSpots() == 1 && lot.exit(t.id, ten.plusSeconds(3660)) == 80 && lot.freeSpots() == 2;
    });
    Check.that("a full lot says so", () -> {
      ParkingLot lot = Lots.make(1, hourly);
      lot.enter(Kind.BIKE, ten);
      try { lot.enter(Kind.CAR, ten); return false; } catch (IllegalStateException e) { return true; }
    });
    Check.that("a ticket works once", () -> {
      ParkingLot lot = Lots.make(1, hourly);
      Ticket t = lot.enter(Kind.CAR, ten);
      lot.exit(t.id, ten);
      try { lot.exit(t.id, ten); return false; } catch (IllegalArgumentException e) { return true; }
    });
    Check.that("a truck needs three free spots in a row", () -> {
      ParkingLot lot = Lots.make(4, hourly);
      Ticket a = lot.enter(Kind.CAR, ten), b = lot.enter(Kind.CAR, ten);
      lot.enter(Kind.CAR, ten);
      lot.exit(a.id, ten);
      lot.exit(b.id, ten);              // free: 1, 2 and 4
      try { lot.enter(Kind.TRUCK, ten); return false; } catch (IllegalStateException e) { return true; }
    });
    Check.that("the late change: a night price opens no old class", () -> {
      ParkingLot lot = Lots.make(3, (kind, stay) -> 25);
      return lot.exit(lot.enter(Kind.TRUCK, ten).id, ten.plusSeconds(99999)) == 25;
    });
    Check.that("a hundred cars at once, three spots", () -> crowd() == 3);
  }
  static int crowd() throws Exception {
    ParkingLot lot = Lots.make(3, (kind, stay) -> 40);
    AtomicInteger in = new AtomicInteger();
    List<Thread> cars = new ArrayList<>();
    for (int i = 0; i < 100; i++) {
      Thread t = new Thread(() -> {
        try { lot.enter(Kind.CAR, Instant.EPOCH); in.incrementAndGet(); } catch (IllegalStateException full) { }
      });
      t.start();
      cars.add(t);
    }
    for (Thread t : cars) t.join();
    return lot.freeSpots() == 0 ? in.get() : -1;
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
