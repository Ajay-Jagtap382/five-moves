// 3.4 LRU cache
// Run it: save this file as Main.java, then type  java Main.java
// or press the green arrow in your editor. Java 17 or newer.
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

class Main {
  public static void main(String[] args) throws Exception {
    Tests.all();
    Check.end("FLEHS");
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
    n.prev = head;
    n.next = head.next;
    head.next.prev = n;
    head.next = n;
  }
  void remove(Node n) {
    n.prev.next = n.next;
    n.next.prev = n.prev;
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

class LruCache {
  private final int room;
  private final Map<Integer, Node> map = new HashMap<>();
  private final Chain chain = new Chain();
  LruCache(int room) { this.room = room; }

  /** Reading counts as using. Null when it isn't there. */
  Integer get(int key) {
    return null;
  }
  void put(int key, int value) {
    // known key: new value, to the front
    // full: drop the last one, in both places
    // then add the new one
  }
}
// ==== end of your part ====

// ---- The tests. Read them, they say what is wanted. No need to change anything here.
class Tests {
  static void all() throws Exception {
    LruCache cache = new LruCache(3);
    cache.put(1, 10);
    cache.put(2, 20);
    cache.put(3, 30);
    Check.that("read what is there", () -> cache.get(1) == 10);
    Check.that("read what isn't there", () -> cache.get(9) == null);
    cache.put(4, 40);
    Check.that("the fourth pushes out the one used longest ago", () -> cache.get(2) == null);
    Check.that("reading saved number 1", () -> cache.get(1) == 10);
    cache.put(3, 33);
    cache.put(5, 50);
    Check.that("a new value also counts as using", () -> cache.get(3) == 33 && cache.get(4) == null);
    LruCache tiny = new LruCache(1);
    tiny.put(1, 1);
    tiny.put(2, 2);
    Check.that("room for one", () -> tiny.get(1) == null && tiny.get(2) == 2);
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
