// 3.3 A chain of cards
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

class Main {
  public static void main(String[] args) throws Exception {
    Tests.all();
    Check.end("DAERHT");
  }
}

// ==== your part ====
class Node {
  final int key;
  int value;
  Node prev, next;
  Node(int key, int value) { this.key = key; this.value = value; }
}

class Chain {
  // Two empty ends. So the first and the last card are never a special case.
  private final Node head = new Node(0, 0), tail = new Node(0, 0);
  Chain() { head.next = tail; tail.prev = head; }

  void addFirst(Node n) {
    // four arrows: first the two of n, then the two of its neighbours
  }
  void remove(Node n) {
    // two arrows: the neighbours take each other's hand
  }
  void moveToFront(Node n) { remove(n); addFirst(n); }
  /** The last card, or null when the chain is empty. */
  Node last() { return tail.prev == head ? null : tail.prev; }

  String keys() {
    StringBuilder out = new StringBuilder();
    for (Node n = head.next; n != tail; n = n.next) out.append(n.key).append(' ');
    return out.toString().trim();
  }
  String keysBackwards() {
    StringBuilder out = new StringBuilder();
    for (Node n = tail.prev; n != head; n = n.prev) out.append(n.key).append(' ');
    return out.toString().trim();
  }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() throws Exception {
    Chain chain = new Chain();
    Node a = new Node(1, 10), b = new Node(2, 20), c = new Node(3, 30);
    Check.that("an empty chain has no last card", () -> chain.last() == null);
    chain.addFirst(a);
    Check.that("one card is first and last", () -> chain.keys().equals("1") && chain.last() == a);
    chain.addFirst(b);
    chain.addFirst(c);
    Check.that("new cards go to the front", () -> chain.keys().equals("3 2 1"));
    Check.that("the way back works too", () -> chain.keysBackwards().equals("1 2 3"));
    chain.remove(b);
    Check.that("take out the middle", () -> chain.keys().equals("3 1") && chain.keysBackwards().equals("1 3"));
    chain.moveToFront(a);
    Check.that("the last one goes to the front", () -> chain.keys().equals("1 3") && chain.last() == c);
    chain.moveToFront(a);
    Check.that("the first one may do it too", () -> chain.keys().equals("1 3"));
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
