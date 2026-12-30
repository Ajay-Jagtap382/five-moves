enum Kind {
  BIKE(1), CAR(1), TRUCK(3);
  final int spaces;
  Kind(int spaces) { this.spaces = spaces; }
}
class Ticket {
  final int id;
  final Kind kind;
  final int firstSpot;
  final Instant in;
  Ticket(int id, Kind kind, int firstSpot, Instant in) {
    this.id = id; this.kind = kind; this.firstSpot = firstSpot; this.in = in;
  }
}

/** The tests call only these three. Everything behind them is yours. */
interface ParkingLot {
  Ticket enter(Kind kind, Instant now);  // an IllegalStateException when there is no room
  int exit(int ticketId, Instant now);   // rupees. An IllegalArgumentException for a ticket that isn't open
  int freeSpots();
}
interface PriceRule { int price(Kind kind, Duration stay); }

class SimpleLot implements ParkingLot {
  private final boolean[] taken;
  private final PriceRule rule;
  private final Map<Integer, Ticket> open = new HashMap<>();
  private int nextId = 1;
  SimpleLot(int spots, PriceRule rule) { taken = new boolean[spots]; this.rule = rule; }

  public synchronized Ticket enter(Kind kind, Instant now) {
    int first = findRow(kind.spaces);
    if (first < 0) throw new IllegalStateException("No room for a " + kind);
    mark(first, kind.spaces, true);
    Ticket t = new Ticket(nextId++, kind, first, now);
    open.put(t.id, t);
    return t;
  }
  public synchronized int exit(int ticketId, Instant now) {
    Ticket t = open.remove(ticketId);    // gone after one use
    if (t == null) throw new IllegalArgumentException("Ticket " + ticketId + " is not open");
    mark(t.firstSpot, t.kind.spaces, false);
    return rule.price(t.kind, Duration.between(t.in, now));
  }
  public synchronized int freeSpots() {
    int n = 0;
    for (boolean b : taken) if (!b) n++;
    return n;
  }
  /** The first place with enough free spots next to each other, or -1. */
  private int findRow(int need) {
    int run = 0;
    for (int i = 0; i < taken.length; i++) {
      run = taken[i] ? 0 : run + 1;
      if (run == need) return i - need + 1;
    }
    return -1;
  }
  private void mark(int first, int count, boolean value) {
    for (int i = first; i < first + count; i++) taken[i] = value;
  }
}

class Lots {
  static ParkingLot make(int spots, PriceRule rule) { return new SimpleLot(spots, rule); }
}
