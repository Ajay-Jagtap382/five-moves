class Hold {
  final String user;
  final Instant endsAt;
  Hold(String user, Instant endsAt) { this.user = user; this.endsAt = endsAt; }
}

class Show {
  private final Map<Integer, Hold> holds = new HashMap<>();
  private final Map<Integer, String> booked = new HashMap<>();   // seat -> the payment that bought it

  /** Holds a free seat for five minutes. */
  synchronized boolean hold(int seat, String user, Instant now) {
    if (booked.containsKey(seat)) return false;
    Hold h = holds.get(seat);
    if (h != null && h.endsAt.isAfter(now)) return h.user.equals(user);
    holds.put(seat, new Hold(user, now.plusSeconds(300)));
    return true;
  }

  /** The payment has arrived. False means: give the money back. */
  synchronized boolean confirm(int seat, String user, String paymentId, Instant now) {
    if (booked.containsKey(seat)) return paymentId.equals(booked.get(seat));
    Hold h = holds.get(seat);
    if (h == null || !h.user.equals(user) || !h.endsAt.isAfter(now)) return false;
    holds.remove(seat);
    booked.put(seat, paymentId);
    return true;
  }
}
