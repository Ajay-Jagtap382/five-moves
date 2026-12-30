class Show {
  private final Set<Integer> sold = new HashSet<>();

  /** True for exactly one buyer of each seat. */
  synchronized boolean book(int seat) {
    return sold.add(seat);          // add says false when it was there already
  }
}
