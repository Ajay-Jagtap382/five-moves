// A to-do list with reminders
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("LLEBROOD");
  }
}

// ==== your part ====
class Reminders {
  int add(String text, LocalDateTime at) { throw new UnsupportedOperationException("write me"); }      // gives back a number for it
  boolean remove(int id) { throw new UnsupportedOperationException("write me"); }
  /** Everything that should ring by now, oldest first. Each rings once. */
  List<String> due(LocalDateTime now) { throw new UnsupportedOperationException("write me"); }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    LocalDateTime nine = LocalDateTime.of(2027, 1, 4, 9, 0);
    Check.that("it rings at its time, once", () -> {
      Reminders r = new Reminders();
      r.add("milk", nine);
      return r.due(nine.minusMinutes(1)).isEmpty() && r.due(nine).equals(List.of("milk")) && r.due(nine).isEmpty();
    });
    Check.that("two in the same minute both ring", () -> {
      Reminders r = new Reminders();
      r.add("milk", nine);
      r.add("call Ravi", nine);
      return new HashSet<>(r.due(nine)).equals(Set.of("milk", "call Ravi"));
    });
    Check.that("the oldest first, however they came in", () -> {
      Reminders r = new Reminders();
      r.add("second", nine.plusHours(1));
      r.add("first", nine);
      r.add("tomorrow", nine.plusDays(1));
      return r.due(nine.plusHours(2)).equals(List.of("first", "second"));
    });
    Check.that("a removed one stays quiet, its twin rings", () -> {
      Reminders r = new Reminders();
      int one = r.add("milk", nine);
      r.add("milk", nine);
      return r.remove(one) && r.due(nine).equals(List.of("milk")) && !r.remove(one);
    });
  }
}

