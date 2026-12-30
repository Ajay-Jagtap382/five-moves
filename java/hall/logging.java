enum Level { DEBUG, INFO, ERROR }
record Line(Instant time, Level level, String thread, String text) {}
interface LogPlace { void write(Line line); }

class PlaceWorker implements Runnable {            // one for each place, so a slow one hurts nobody
  private final LogPlace place, localFile; private final Level lowest; private final int room;
  private final BlockingQueue<Line> queue; final AtomicInteger dropped = new AtomicInteger();
  private volatile boolean closing = false;
  PlaceWorker(LogPlace place, Level lowest, int room, LogPlace localFile) {
    this.place = place; this.lowest = lowest; this.room = room; this.localFile = localFile;
    queue = new ArrayBlockingQueue<>(room);
  }
  /** Never waits. A full queue sends errors to the local file, and drops and counts the rest. */
  void accept(Line line) {
    if (line.level().compareTo(lowest) < 0) return;
    boolean nearlyFull = queue.remainingCapacity() <= room / 10;      // the last tenth is not for debug lines
    boolean taken = !(line.level() == Level.DEBUG && nearlyFull) && queue.offer(line);
    if (taken) return;
    if (line.level() == Level.ERROR) localFile.write(line); else dropped.incrementAndGet();
  }
  void close() { closing = true; }                                    // what is in the queue is still written
  public void run() {
    try {
      while (!closing || !queue.isEmpty()) {
        Line l = queue.poll(100, TimeUnit.MILLISECONDS);
        if (l == null) continue;
        try { place.write(l); }
        catch (RuntimeException e) { if (l.level() == Level.ERROR) localFile.write(l); else dropped.incrementAndGet(); }
      }
    } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
  }
}
class Logger {
  private final List<PlaceWorker> workers; private volatile Level lowest;
  Logger(Level lowest, List<PlaceWorker> workers) { this.lowest = lowest; this.workers = workers; }
  void setLevel(Level l) { lowest = l; }
  void log(Level level, String text) {
    if (level.compareTo(lowest) < 0) return;
    Line line = new Line(Instant.now(), level, Thread.currentThread().getName(), text);
    for (PlaceWorker w : workers) w.accept(line);
  }
}
