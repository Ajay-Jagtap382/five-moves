class Stall {
  private final Map<Integer, String> ready = new HashMap<>();

  void markReady(int token, String item) { ready.put(token, item); }

  /** Hands out the item and forgets the token. A wrong token gets an error that names it. */
  String collect(int token) {
    String item = ready.remove(token);
    if (item == null) throw new IllegalArgumentException("No tea is ready for token " + token);
    return item;
  }
}
