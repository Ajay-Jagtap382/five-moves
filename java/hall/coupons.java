record BasketLine(String product, String kind, int pieces, long paise) {}
record Basket(List<BasketLine> lines, long delivery) {
  long goods() { long sum = 0; for (BasketLine l : lines) sum += l.pieces() * l.paise(); return sum; }
  long goodsOf(String kind) { long sum = 0; for (BasketLine l : lines) if (l.kind().equals(kind)) sum += l.pieces() * l.paise(); return sum; }
}
interface Condition { boolean holds(Basket b, LocalDate today); }
interface Effect {
  long off(Basket b, long left);                                 // how much comes off, when this much is left
  default boolean freeDelivery() { return false; }
}
record Coupon(String code, Condition condition, Effect effect, boolean percent, boolean joins) {}

class PriceMaker {
  /** Percent first, then fixed amounts. One order for everybody. Never below zero. */
  long price(Basket b, List<Coupon> chosen, LocalDate today) {
    if (chosen.size() > 2) throw new IllegalArgumentException("At most two coupons");
    if (new HashSet<>(chosen).size() < chosen.size()) throw new IllegalArgumentException("The same coupon twice");
    if (chosen.size() == 2 && !(chosen.get(0).joins() && chosen.get(1).joins()))
      throw new IllegalArgumentException("These two can't be joined");
    long sum = b.goods();
    boolean free = false;
    for (boolean percentRound : new boolean[] {true, false})
      for (Coupon c : chosen)
        if (c.percent() == percentRound && c.condition().holds(b, today)) {
          sum = Math.max(0, sum - c.effect().off(b, sum));
          free = free || c.effect().freeDelivery();
        }
    return sum + (free ? 0 : b.delivery());
  }
  /** The cheapest of: no coupon, each one alone, each allowed pair. */
  List<Coupon> best(Basket b, List<Coupon> all, LocalDate today) {
    List<Coupon> best = List.of();
    for (int i = 0; i < all.size(); i++)
      for (int k = i; k < all.size(); k++) {
        Coupon one = all.get(i), two = all.get(k);
        if (i != k && !(one.joins() && two.joins())) continue;
        List<Coupon> now = i == k ? List.of(one) : List.of(one, two);
        if (price(b, now, today) < price(b, best, today)) best = now;
      }
    return best;
  }
}
