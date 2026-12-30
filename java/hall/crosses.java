class Grid {
  private final int n; private final String players; private final char[][] cells;
  private final Map<String, Integer> counts = new HashMap<>();   // “X row 2” -> how many
  private int moves = 0; private boolean over = false;
  Grid(int n) { this(n, "XO"); }
  Grid(int n, String players) { this.n = n; this.players = players; cells = new char[n][n]; }

  char whoseTurn() { return players.charAt(moves % players.length()); }

  /** Returns “X wins”, “draw” or “go on”. */
  String play(int row, int col) {
    if (over) throw new IllegalStateException("The game is over");
    if (row < 0 || col < 0 || row >= n || col >= n) throw new IllegalArgumentException("Off the board");
    if (cells[row][col] != 0) throw new IllegalArgumentException("Square is taken");
    char p = whoseTurn();
    cells[row][col] = p; moves++;
    boolean win = add(p + " row " + row) | add(p + " col " + col);
    if (row == col) win |= add(p + " down");
    if (row + col == n - 1) win |= add(p + " up");
    over = win || moves == n * n;
    return win ? p + " wins" : over ? "draw" : "go on";
  }
  private boolean add(String line) { return counts.merge(line, 1, Integer::sum) == n; }
}
