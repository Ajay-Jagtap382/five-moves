// Reminders: now some repeat
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("SYADNOM");
  }
}

// ==== your part ====
class Reminders {
  int add(String text, LocalDateTime at) { throw new UnsupportedOperationException("write me"); }
  int add(String text, LocalDateTime at, Period every) { throw new UnsupportedOperationException("write me"); }   // new: Period.ofWeeks(1), for example
  boolean remove(int id) { throw new UnsupportedOperationException("write me"); }
  List<String> due(LocalDateTime now) { throw new UnsupportedOperationException("write me"); }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    LocalDateTime nine = LocalDateTime.of(2027, 1, 4, 9, 0);
    Period weekly = Period.ofWeeks(1);
    Check.that("every Monday", () -> {
      Reminders r = new Reminders();
      r.add("bins", nine, weekly);
      return r.due(nine).size() == 1 && r.due(nine.plusDays(6)).isEmpty() && r.due(nine.plusDays(7)).size() == 1;
    });
    Check.that("three days late: the next one is still on a Monday", () -> {
      Reminders r = new Reminders();
      r.add("bins", nine, weekly);
      r.due(nine.plusDays(3));
      return r.due(nine.plusDays(7)).equals(List.of("bins"));
    });
    Check.that("the phone was off for three weeks: it rings once", () -> {
      Reminders r = new Reminders();
      r.add("bins", nine, weekly);
      return r.due(nine.plusDays(22)).equals(List.of("bins")) && r.due(nine.plusDays(28)).size() == 1;
    });
    Check.that("the 31st doesn't slip to the 28th for ever", () -> {
      Reminders r = new Reminders();
      LocalDateTime last = LocalDateTime.of(2027, 1, 31, 9, 0);
      r.add("rent", last, Period.ofMonths(1));
      r.due(last);
      r.due(LocalDateTime.of(2027, 2, 28, 9, 0));
      return r.due(LocalDateTime.of(2027, 3, 28, 9, 0)).isEmpty() && r.due(LocalDateTime.of(2027, 3, 31, 9, 0)).size() == 1;
    });
    Check.that("a removed one never rings again", () -> {
      Reminders r = new Reminders();
      int id = r.add("bins", nine, weekly);
      r.due(nine);
      return r.remove(id) && r.due(nine.plusDays(70)).isEmpty();
    });
  }
}

