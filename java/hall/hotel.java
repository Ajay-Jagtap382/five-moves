record Night(LocalDate day, long paise) {}
class Booking {
  final String guest, roomType; final List<Night> nights = new ArrayList<>(); boolean cancelled = false;
  Booking(String guest, String roomType) { this.guest = guest; this.roomType = roomType; }
  long total() { long sum = 0; for (Night n : nights) sum += n.paise(); return sum; }
}
class Stay {                                     // one room for some days of a booking
  final Booking booking; final int roomNumber; final LocalDate from; LocalDate to;
  Stay(Booking b, int roomNumber, LocalDate from, LocalDate to) { booking = b; this.roomNumber = roomNumber; this.from = from; this.to = to; }
}
interface NightPrice { long paise(String roomType, LocalDate day); }
class RoomTypeStock {                            // one for each type of room
  private final String type; private final int rooms;
  private final Map<LocalDate, Integer> sold = new HashMap<>();
  RoomTypeStock(String type, int rooms) { this.type = type; this.rooms = rooms; }
  /** “to” is the day of leaving, so it isn't a night. Check and save are one step. */
  synchronized Optional<Booking> book(String guest, LocalDate from, LocalDate to, NightPrice price) {
    if (!from.isBefore(to)) throw new IllegalArgumentException("At least one night");
    for (LocalDate d = from; d.isBefore(to); d = d.plusDays(1))
      if (sold.getOrDefault(d, 0) >= rooms) return Optional.empty();
    Booking b = new Booking(guest, type);
    for (LocalDate d = from; d.isBefore(to); d = d.plusDays(1)) b.nights.add(new Night(d, price.paise(type, d)));
    for (Night n : b.nights) sold.merge(n.day(), 1, Integer::sum);      // last, so an error in a price sells nothing
    return Optional.of(b);
  }
  /** Gives every night back, once. Who may cancel, and until when, is asked before this. */
  synchronized void cancel(Booking b) {
    if (b.cancelled) return;
    b.cancelled = true;
    for (Night n : b.nights) sold.merge(n.day(), -1, Integer::sum);
  }
}
