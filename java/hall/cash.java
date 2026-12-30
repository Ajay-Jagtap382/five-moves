enum Step { IDLE, CARD_IN, PIN_OK, GIVING, WAITING_FOR_BANK, CARD_KEPT, OUT_OF_ORDER }
interface BankLink {                                 // the key makes a repeat harmless
  boolean take(String key, long rupees);
  boolean undo(String key);                          // true: the bank has heard it. False: ask again
}

class CashBox {
  private final int[] kinds = {500, 200, 100}; private final int[] left;
  CashBox(int n500, int n200, int n100) { left = new int[] {n500, n200, n100}; }
  /** How many of each note, or empty if the amount can't be made. */
  Optional<int[]> choose(int rupees) { int[] out = new int[3]; return find(rupees, 0, out) ? Optional.of(out) : Optional.empty(); }
  private boolean find(int rest, int kind, int[] out) {
    if (rest == 0) return true;
    if (kind == kinds.length) return false;
    for (int n = Math.min(left[kind], rest / kinds[kind]); n >= 0; n--) {   // most of the large ones first
      out[kind] = n;
      if (find(rest - n * kinds[kind], kind + 1, out)) return true;
    }
    out[kind] = 0;
    return false;
  }
  void remove(int[] notes) { for (int i = 0; i < 3; i++) left[i] -= notes[i]; }
}
interface Tray { boolean give(int[] notes); }        // false: the sensor saw a jam
record Withdrawal(String key, int[] notes) {}

class CashMachine {
  private Step step = Step.IDLE; private Withdrawal unfinished;   // in real life: in a memory that survives
  private final BankLink bank; private final CashBox box; private final Tray tray;
  CashMachine(BankLink bank, CashBox box, Tray tray) { this.bank = bank; this.box = box; this.tray = tray; }
  private int wrongPins = 0; private boolean jammed = false;
  Step step() { return step; }
  void card() { if (step == Step.IDLE) { step = Step.CARD_IN; wrongPins = 0; } }
  void pin(boolean right) {
    if (step != Step.CARD_IN) return;
    if (right) step = Step.PIN_OK;
    else if (++wrongPins == 3) step = Step.CARD_KEPT;
  }
  /** A person took out the kept card, or cleared the tray and counted the notes. */
  void repaired() { if (step == Step.CARD_KEPT || step == Step.OUT_OF_ORDER) { step = Step.IDLE; jammed = false; } }
  boolean withdraw(String key, int rupees) {
    if (step != Step.PIN_OK || rupees <= 0) return false;
    Optional<int[]> notes = box.choose(rupees);
    if (notes.isEmpty()) return false;                  // say so before the bank is asked
    step = Step.GIVING;
    unfinished = new Withdrawal(key, notes.get());      // written before the money moves
    boolean yes = bank.take(key, rupees);
    boolean out = yes && tray.give(notes.get());
    jammed = yes && !out;
    finish(out);
    return out;
  }
  /** Used after giving, after a power cut, and again every minute while the bank is silent. */
  void finish(boolean notesFell) {
    if (unfinished == null) return;
    if (notesFell) { box.remove(unfinished.notes()); unfinished = null; }
    else if (bank.undo(unfinished.key())) unfinished = null;       // only a clear answer ends it
    step = unfinished != null ? Step.WAITING_FOR_BANK : jammed ? Step.OUT_OF_ORDER : Step.IDLE;
  }
}
