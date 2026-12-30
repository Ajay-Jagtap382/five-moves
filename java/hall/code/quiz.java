// A quiz
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("KOOBETON");
  }
}

// ==== your part ====
class Question {
  Question(String text, String right) { }
}
class Attempt {
  Attempt(List<Question> questions, Instant endsAt) { }
  /** After the end, or after finish(), it is an IllegalStateException. */
  void answer(int question, String chosen, Instant now) { throw new UnsupportedOperationException("write me"); }
  int finish() { throw new UnsupportedOperationException("write me"); }                                  // the points
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    Instant ten = Instant.parse("2027-01-01T10:00:00Z"), end = ten.plusSeconds(600);
    List<Question> two = List.of(new Question("Capital of India?", "Delhi"), new Question("7 x 8?", "56"));
    Check.that("one right, one not answered", () -> {
      Attempt a = new Attempt(two, end);
      a.answer(0, "Delhi", ten);
      return a.finish() == 1;
    });
    Check.that("first wrong, then right: one point", () -> {
      Attempt a = new Attempt(two, end);
      a.answer(1, "54", ten);
      a.answer(1, "56", ten);
      return a.finish() == 1;
    });
    Check.that("first right, then wrong: no point", () -> {
      Attempt a = new Attempt(two, end);
      a.answer(1, "56", ten);
      a.answer(1, "54", ten);
      return a.finish() == 0;
    });
    Check.that("the same right answer twice is one point", () -> {
      Attempt a = new Attempt(two, end);
      a.answer(1, "56", ten);
      a.answer(1, "56", ten);
      return a.finish() == 1;
    });
    Check.that("after ten minutes it is over", () -> {
      try { new Attempt(two, end).answer(0, "Delhi", end); return false; } catch (IllegalStateException e) { return true; }
    });
    Check.that("after finish() it is over too", () -> {
      Attempt a = new Attempt(two, end);
      a.finish();
      try { a.answer(0, "Delhi", ten); return false; } catch (IllegalStateException e) { return true; }
    });
  }
}

