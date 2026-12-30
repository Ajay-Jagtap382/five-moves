enum Urgency { EMERGENCY, SOON, NORMAL }

class Token {
  final int number;
  Urgency urgency;
  Token(int number, Urgency urgency) { this.number = number; this.urgency = urgency; }
}

class Desk {
  private int nextNumber = 1;
  private final Queue<Token> waiting = new PriorityQueue<>(
      Comparator.comparing((Token t) -> t.urgency).thenComparing(t -> t.number));

  synchronized Token arrive(Urgency u) {
    Token t = new Token(nextNumber++, u);
    waiting.add(t);
    return t;
  }
  /** The nurse sees that somebody is worse than they looked. */
  synchronized void raise(Token t, Urgency u) {
    if (waiting.remove(t)) {        // the queue doesn't sort again by itself
      t.urgency = u;
      waiting.add(t);
    }
  }
  synchronized Optional<Token> callNext() { return Optional.ofNullable(waiting.poll()); }
}
