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
