// 3.2 Splitwise
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

class Main {
  public static void main(String[] args) throws Exception {
    Tests.all();
    Check.end("EEPUR");
  }
}

// ==== your part ====
interface Split { Map<String, Long> shares(long paise, List<String> people); }

class EqualSplit implements Split {
  /** The shares must add up to the last paisa. Left-over paise go to the first people. */
  public Map<String, Long> shares(long paise, List<String> people) {
    Map<String, Long> out = new LinkedHashMap<>();
    for (String p : people) out.put(p, paise / people.size());
    return out;
  }
}

record Pair(String a, String b) {}      // "a owes b". Two equal pairs are one key

class Ledger {
  private final Map<Pair, Long> owes = new HashMap<>();

  void addExpense(String paidBy, long paise, List<String> people, Split split) {
    Map<String, Long> shares = split.shares(paise, people);
    // for each person who didn't pay: they now owe their share to paidBy
  }

  /** What `from` owes `to`. Below zero means the other way round. */
  long owed(String from, String to) {
    return owes.getOrDefault(new Pair(from, to), 0L) - owes.getOrDefault(new Pair(to, from), 0L);
  }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() throws Exception {
    List<String> three = List.of("Asha", "Ravi", "Meena");
    Split equal = new EqualSplit();
    Check.that("Rs 90 by three is 30 each", () -> equal.shares(9000, three).get("Meena") == 3000);
    Check.that("Rs 100 by three loses no paisa", () -> sum(equal.shares(10000, three)) == 10000);
    Check.that("nobody pays two paise more than another", () ->
        Collections.max(equal.shares(10000, three).values()) - Collections.min(equal.shares(10000, three).values()) <= 1);
    Ledger ledger = new Ledger();
    ledger.addExpense("Asha", 9000, three, equal);
    Check.that("Ravi owes Asha 30", () -> ledger.owed("Ravi", "Asha") == 3000);
    ledger.addExpense("Ravi", 3000, List.of("Asha", "Ravi"), equal);
    Check.that("then Asha pays back a part", () -> ledger.owed("Ravi", "Asha") == 1500);
    Check.that("the other way round is the same, below zero", () -> ledger.owed("Asha", "Ravi") == -1500);
    Check.that("Meena owes Ravi nothing", () -> ledger.owed("Meena", "Ravi") == 0);
  }
  static long sum(Map<String, Long> shares) {
    long all = 0;
    for (long s : shares.values()) all += s;
    return all;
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
