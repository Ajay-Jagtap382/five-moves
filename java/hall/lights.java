enum Colour { RED, YELLOW, GREEN, BLINK }
record Phase(Set<String> green, int seconds) {}
class Crossing {
  private final Map<String, Set<String>> conflicts;
  Crossing(Map<String, Set<String>> conflicts) { this.conflicts = conflicts; }
  void check(Phase p) {
    for (String road : p.green())
      for (String other : conflicts.getOrDefault(road, Set.of()))
        if (p.green().contains(other)) throw new IllegalArgumentException(road + " and " + other + " cross");
  }
}
class Controller {
  private final List<Phase> plan; private final Crossing crossing;
  private int at = 0; private Phase now, wanted; private Colour colour = Colour.GREEN;
  private boolean broken = false;
  Controller(Crossing crossing, List<Phase> plan) {
    for (Phase p : plan) crossing.check(p);
    this.crossing = crossing; this.plan = plan; this.now = plan.get(0);
  }
  Colour colourOf(String road) {
    if (broken) return Colour.BLINK;
    return now.green().contains(road) ? colour : Colour.RED;
  }
  /** Green ends now, not when its time is over. The timer starts again with the time of yellow. */
  void ambulance(Phase p) {
    crossing.check(p);
    if (colour == Colour.GREEN && now.equals(p)) return;           // its road is green already
    wanted = p;
    if (colour == Colour.GREEN) colour = Colour.YELLOW;
  }
  void lampBroken() { broken = true; }
  void repaired() { broken = false; colour = Colour.RED; }         // start again from all red
  /** Called when the time of this colour is over: green, yellow, all red, next phase. */
  void next() {
    if (broken) return;
    if (colour == Colour.GREEN) { colour = Colour.YELLOW; return; }
    if (colour == Colour.YELLOW) { colour = Colour.RED; return; }
    if (wanted != null) { now = wanted; wanted = null; }
    else { at = (at + 1) % plan.size(); now = plan.get(at); }
    colour = Colour.GREEN;
  }
}
