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
    Node n = map.get(key);
    if (n == null) return null;
    chain.moveToFront(n);
    return n.value;
  }
  void put(int key, int value) {
    Node n = map.get(key);
    if (n != null) {
      n.value = value;
      chain.moveToFront(n);
      return;
    }
    if (map.size() == room) {
      Node old = chain.last();
      chain.remove(old);
      map.remove(old.key);          // forget it in both places
    }
    n = new Node(key, value);
    map.put(key, n);
    chain.addFirst(n);
  }
}
