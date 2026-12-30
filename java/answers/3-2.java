interface Split { Map<String, Long> shares(long paise, List<String> people); }

class EqualSplit implements Split {
  /** The shares must add up to the last paisa. Left-over paise go to the first people. */
  public Map<String, Long> shares(long paise, List<String> people) {
    long each = paise / people.size(), left = paise % people.size();
    Map<String, Long> out = new LinkedHashMap<>();
    for (String p : people) {
      out.put(p, left > 0 ? each + 1 : each);
      if (left > 0) left--;
    }
    return out;
  }
}

record Pair(String a, String b) {}      // "a owes b". Two equal pairs are one key

class Ledger {
  private final Map<Pair, Long> owes = new HashMap<>();

  void addExpense(String paidBy, long paise, List<String> people, Split split) {
    Map<String, Long> shares = split.shares(paise, people);
    for (String person : people) {
      if (person.equals(paidBy)) continue;
      Pair pair = new Pair(person, paidBy);
      owes.put(pair, owes.getOrDefault(pair, 0L) + shares.get(person));
    }
  }

  /** What `from` owes `to`. Below zero means the other way round. */
  long owed(String from, String to) {
    return owes.getOrDefault(new Pair(from, to), 0L) - owes.getOrDefault(new Pair(to, from), 0L);
  }
}
