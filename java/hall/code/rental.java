// Car rental: one car, many trips
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("GNIRYEK");
  }
}

// ==== your part ====
record Trip(LocalDate from, LocalDate to) { }            // “to” is the day it comes back
class RentalCar {
  RentalCar(int rupeesForADay) { }
  boolean book(Trip t) { throw new UnsupportedOperationException("write me"); }                          // false when the car is out
  boolean cancel(Trip t) { throw new UnsupportedOperationException("write me"); }
  /** What she pays. A day late is a day more. */
  long bringBack(Trip t, LocalDate day) { throw new UnsupportedOperationException("write me"); }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    Check.that("one trip: two days cost 2,000", () -> {
      RentalCar c = new RentalCar(1000);
      return c.book(trip(3, 5)) && c.bringBack(trip(3, 5), day(5)) == 2000;
    });
    Check.that("back on the 5th, out again on the 5th", () -> {
      RentalCar c = new RentalCar(1000);
      return c.book(trip(3, 5)) && c.book(trip(5, 7)) && c.book(trip(1, 3));
    });
    Check.that("inside, around and across are refused", () -> {
      RentalCar c = new RentalCar(1000);
      c.book(trip(3, 7));
      return !c.book(trip(4, 5)) && !c.book(trip(1, 9)) && !c.book(trip(6, 8)) && !c.book(trip(3, 7));
    });
    Check.that("a cancelled trip frees the car", () -> {
      RentalCar c = new RentalCar(1000);
      c.book(trip(3, 5));
      return c.cancel(trip(3, 5)) && c.book(trip(4, 6)) && !c.cancel(trip(3, 5));
    });
    Check.that("a day late is paid", () -> {
      RentalCar c = new RentalCar(1000);
      c.book(trip(3, 5));
      return c.bringBack(trip(3, 5), day(6)) == 3000;
    });
    Check.that("a trip that ends before it starts is an error", () -> {
      try { new RentalCar(1000).book(trip(5, 3)); return false; } catch (IllegalArgumentException e) { return true; }
    });
  }
  static LocalDate day(int d) { return LocalDate.of(2027, 1, d); }
  static Trip trip(int from, int to) {
    return new Trip(day(from), day(to));
  }
}

