record Meeting(String id, String owner, LocalDateTime from, LocalDateTime to) {}

class RoomCalendar {                                       // one for each room. It owns the yes
  private final TreeMap<LocalDateTime, Meeting> byStart = new TreeMap<>();

  synchronized boolean book(Meeting m) {
    if (!m.from().isBefore(m.to())) throw new IllegalArgumentException("It must end after it starts");
    var before = byStart.lowerEntry(m.to());               // the last meeting that starts before we end
    if (before != null && before.getValue().to().isAfter(m.from())) return false;
    byStart.put(m.from(), m);
    return true;
  }
  /** Only the owner may cancel. */
  synchronized boolean cancel(String id, String who) {
    return byStart.values().removeIf(m -> m.id().equals(id) && m.owner().equals(who));
  }
  /** Take it out, try the new time, and put the old one back if that is taken. */
  synchronized boolean move(Meeting old, Meeting changed) {
    if (!changed.from().isBefore(changed.to())) throw new IllegalArgumentException("It must end after it starts");
    Meeting saved = byStart.get(old.from());               // our own copy, not the caller's
    if (saved == null || !saved.id().equals(old.id()) || !saved.owner().equals(changed.owner())) return false;
    byStart.remove(saved.from());
    if (book(changed)) return true;
    byStart.put(saved.from(), saved);
    return false;
  }
}
class WeeklySeries {
  /** Books every week until the last day. Gives back the ones that were refused. */
  List<Meeting> book(RoomCalendar room, Meeting first, LocalDate lastDay) {
    List<Meeting> refused = new ArrayList<>();
    for (int week = 0; !first.from().toLocalDate().plusWeeks(week).isAfter(lastDay); week++) {
      Meeting m = new Meeting(first.id() + "-" + week, first.owner(), first.from().plusWeeks(week), first.to().plusWeeks(week));
      if (!room.book(m)) refused.add(m);
    }
    return refused;
  }
}
