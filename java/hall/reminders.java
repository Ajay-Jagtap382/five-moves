class Reminders {
  /** every is null for once. The time is always counted from the first one, so 31 January
      doesn't slip to the 28th for the rest of the year. */
  private record Item(int id, String text, LocalDateTime first, Period every, int n) {
    LocalDateTime at() { return every == null ? first : first.plus(every.multipliedBy(n)); }
  }
  private final PriorityQueue<Item> queue = new PriorityQueue<>(Comparator.comparing(Item::at));

  private int nextId = 1;

  int add(String text, LocalDateTime at) { return add(text, at, null); }
  /** Gives back the number of this reminder. Two may have the same words. */
  int add(String text, LocalDateTime at, Period every) {
    if (every != null && !at.plus(every).isAfter(at)) throw new IllegalArgumentException("It must repeat later, not now");
    queue.add(new Item(nextId, text, at, every, 0));
    return nextId++;
  }
  /** Done or not wanted any more. */
  boolean remove(int id) { return queue.removeIf(i -> i.id == id); }

  /** Everything that should ring by now, oldest first. */
  List<String> due(LocalDateTime now) {
    List<String> out = new ArrayList<>();
    while (!queue.isEmpty() && !queue.peek().at().isAfter(now)) {
      Item i = queue.poll();
      out.add(i.text);
      if (i.every != null) {
        Item next = i;                         // the phone was off for weeks: ring once
        while (!next.at().isAfter(now)) next = new Item(i.id, i.text, i.first, i.every, next.n + 1);
        queue.add(next);
      }
    }
    return out;
  }
}
