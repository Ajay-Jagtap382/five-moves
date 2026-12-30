// Car rental: now by day or by kilometre
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("RETEMODO");
  }
}

// ==== your part ====
record Trip(LocalDate from, LocalDate to) { }
interface RentPrice { long rupees(Trip t, int km); }      // new: a rule
class RentalCar {
  RentalCar(RentPrice today) { }                         // new
  void setPrice(RentPrice p) { throw new UnsupportedOperationException("write me"); }                    // new
  boolean book(Trip t) { throw new UnsupportedOperationException("write me"); }
  boolean cancel(Trip t) { throw new UnsupportedOperationException("write me"); }
  long bringBack(Trip t, LocalDate day, int km) { throw new UnsupportedOperationException("write me"); }  // new: km
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    RentPrice byKm = (t, km) -> km * 12L;
    RentPrice byDay = (t, km) -> t.from().until(t.to(), java.time.temporal.ChronoUnit.DAYS) * 1000;
    Check.that("by kilometre", () -> {
      RentalCar c = new RentalCar(byKm);
      c.book(trip(3, 5));
      return c.bringBack(trip(3, 5), day(5), 100) == 1200;
    });
    Check.that("by day, and a day late", () -> {
      RentalCar c = new RentalCar(byDay);
      c.book(trip(3, 5));
      return c.bringBack(trip(3, 5), day(6), 100) == 3000;
    });
    Check.that("the rule of the booking day stays", () -> {
      RentalCar c = new RentalCar(byKm);
      c.book(trip(3, 5));
      c.setPrice(byDay);
      c.book(trip(5, 7));
      return c.bringBack(trip(3, 5), day(5), 100) == 1200 && c.bringBack(trip(5, 7), day(7), 100) == 2000;
    });
  }
  static LocalDate day(int d) { return LocalDate.of(2027, 1, d); }
  static Trip trip(int from, int to) {
    return new Trip(day(from), day(to));
  }
}

