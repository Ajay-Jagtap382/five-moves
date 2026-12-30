enum Stage {
  PLACED, COOKING, ON_THE_WAY, DELIVERED, CANCELLED;

  /** Which stage may come next? */
  Set<Stage> next() {
    return switch (this) {
      case PLACED -> EnumSet.of(COOKING, CANCELLED);
      case COOKING -> EnumSet.of(ON_THE_WAY, CANCELLED);
      case ON_THE_WAY -> EnumSet.of(DELIVERED);
      default -> EnumSet.noneOf(Stage.class);
    };
  }
}

class Rider {
  final String name;
  boolean busy = false;
  Rider(String name) { this.name = name; }
}

class Order {
  private Stage stage = Stage.PLACED;
  private Rider rider;

  synchronized boolean moveTo(Stage to) {
    if (!stage.next().contains(to)) return false;
    if (to == Stage.ON_THE_WAY && rider == null) return false;
    stage = to;
    if (rider != null && stage.next().isEmpty())   // delivered or cancelled
      synchronized (rider) { rider.busy = false; }
    return true;
  }

  /** One order, one rider. And each rider has one order at a time. */
  boolean accept(Rider r) {
    synchronized (this) {           // the order first
      synchronized (r) {            // the rider second, everywhere
        boolean open = stage == Stage.PLACED || stage == Stage.COOKING;
        if (!open || rider != null || r.busy) return false;
        rider = r;
        r.busy = true;
        return true;
      }
    }
  }
}
