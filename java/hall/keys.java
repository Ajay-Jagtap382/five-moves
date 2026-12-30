class KeyStore {
  private record Value(String text, long endsAt) {}
  private record End(String key, long endsAt) {}
  private final Map<String, Value> map = new HashMap<>();
  private final TreeSet<End> ends = new TreeSet<>(
      Comparator.comparingLong(End::endsAt).thenComparing(End::key));

  private static final long NEVER = Long.MAX_VALUE;

  synchronized void put(String key, String text, long now) { store(key, text, now, NEVER); }
  synchronized void put(String key, String text, long now, long livesMs) { store(key, text, now, Math.addExact(now, livesMs)); }

  private void store(String key, String text, long now, long end) {
    clean(now);
    Value old = map.put(key, new Value(text, end));
    if (old != null) ends.remove(new End(key, old.endsAt));   // or old ends pile up
    if (end != NEVER) ends.add(new End(key, end));
  }
  synchronized String get(String key, long now) {
    clean(now);
    Value v = map.get(key);
    if (v == null || v.endsAt <= now) return null;   // checked here too, so cleaning may be late
    return v.text;
  }
  synchronized int count(long now) { clean(now); return map.size(); }

  private void clean(long now) {
    while (!ends.isEmpty() && ends.first().endsAt <= now) map.remove(ends.pollFirst().key);
  }
}
