record Square(int file, int rank) {}
interface Piece { boolean white(); List<Square> patterns(Square from, Board b); }     // where it could go
record Change(Square at, Piece before, Piece after) {}                                // one square that changed
class Board {
  private final Map<Square, Piece> on = new HashMap<>();
  Piece at(Square s) { return on.get(s); }
  void set(Square s, Piece p) { if (p == null) on.remove(s); else on.put(s, p); }
}
class Move {                                      // may change two, three or four squares
  private final List<Change> changes;
  Move(List<Change> changes) { this.changes = changes; }
  boolean changes(Square s) { for (Change c : changes) if (c.at().equals(s)) return true; return false; }
  void play(Board b) { for (Change c : changes) b.set(c.at(), c.after()); }
  void undo(Board b) { for (int i = changes.size() - 1; i >= 0; i--) b.set(changes.get(i).at(), changes.get(i).before()); }
}
interface KingCheck { boolean inDanger(Board b, boolean white); }
class Game {
  private final Board board; private final KingCheck check; private boolean whiteToMove = true;
  private final Deque<Move> played = new ArrayDeque<>();
  Game(Board board, KingCheck check) { this.board = board; this.check = check; }
  boolean move(Square from, Square to) {
    Piece p = board.at(from);
    if (p == null || p.white() != whiteToMove || !p.patterns(from, board).contains(to)) return false;
    return tryIt(new Move(List.of(new Change(to, board.at(to), p), new Change(from, p, null))));
  }
  /** Four squares change. Game does it, because only Game knows the history. The caller names a king and a rook. */
  boolean castle(Square king, Square rook) {
    Piece k = board.at(king), r = board.at(rook);
    if (k == null || r == null || k.white() != whiteToMove || r.white() != whiteToMove) return false;
    if (touched(king) || touched(rook) || check.inDanger(board, whiteToMove)) return false;
    int d = rook.file() > king.file() ? 1 : -1;
    for (int f = king.file() + d; f != rook.file(); f += d)
      if (board.at(new Square(f, king.rank())) != null) return false;
    Square one = new Square(king.file() + d, king.rank()), two = new Square(king.file() + 2 * d, king.rank());
    Move step = new Move(List.of(new Change(king, k, null), new Change(one, null, k)));
    step.play(board);
    boolean seen = check.inDanger(board, whiteToMove);           // the king may not cross an attacked square
    step.undo(board);
    if (seen) return false;
    return tryIt(new Move(List.of(new Change(king, k, null), new Change(rook, r, null),
                                  new Change(two, null, k), new Change(one, null, r))));
  }
  private boolean touched(Square s) {
    for (Move m : played) if (m.changes(s)) return true;
    return false;
  }
  private boolean tryIt(Move m) {
    m.play(board);
    if (check.inDanger(board, whiteToMove)) { m.undo(board); return false; }
    played.push(m);
    whiteToMove = !whiteToMove;
    return true;
  }
  void undo() { if (!played.isEmpty()) { played.pop().undo(board); whiteToMove = !whiteToMove; } }
}
