// A quiz: now with two right answers
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;

class Main {
  public static void main(String[] args) {
    Tests.all();
    Check.end("ESIWRIAP");
  }
}

// ==== your part ====
class Question {
  Question(String text, Set<String> right) { }                             // new
}
class Attempt {
  Attempt(List<Question> questions, Instant endsAt) { }
  void answer(int question, Set<String> chosen, Instant now) { throw new UnsupportedOperationException("write me"); }      // new
  int finish() { throw new UnsupportedOperationException("write me"); }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() {
    Instant ten = Instant.parse("2027-01-01T10:00:00Z"), end = ten.plusSeconds(600);
    List<Question> one = List.of(new Question("Which are even?", Set.of("2", "4")));
    Check.that("both right ones, in any order", () -> points(one, Set.of("4", "2"), ten, end) == 1);
    Check.that("only one of the two is no point", () -> points(one, Set.of("2"), ten, end) == 0);
    Check.that("one too many is no point", () -> points(one, Set.of("2", "4", "5"), ten, end) == 0);
    Check.that("a list that changes later doesn't change the answer", () -> {
      Attempt a = new Attempt(one, end);
      Set<String> mine = new HashSet<>(Set.of("2", "4"));
      a.answer(0, mine, ten);
      mine.clear();
      return a.finish() == 1;
    });
  }
  static int points(List<Question> questions, Set<String> chosen, Instant now, Instant end) {
    Attempt a = new Attempt(questions, end);
    a.answer(0, chosen, now);
    return a.finish();
  }
}

