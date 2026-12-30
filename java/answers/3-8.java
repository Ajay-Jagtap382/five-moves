class Bucket {
  final double tokens;
  final long at;                    // when it was last looked at, in milliseconds
  Bucket(double tokens, long at) { this.tokens = tokens; this.at = at; }
}

class RateLimiter {
  private final double size, perSecond;
  private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();
  RateLimiter(double size, double perSecond) { this.size = size; this.perSecond = perSecond; }

  /** Refill for the time that has passed, then take one token if there is one. */
  boolean allow(String user, long nowMs) {
    boolean[] ok = { false };
    buckets.compute(user, (u, b) -> {          // one step for this user, nobody comes between
      double have = b == null ? size
          : Math.min(size, b.tokens + Math.max(0, nowMs - b.at) / 1000.0 * perSecond);
      ok[0] = have >= 1;
      long seen = b == null ? nowMs : Math.max(b.at, nowMs);
      return new Bucket(ok[0] ? have - 1 : have, seen);
    });
    return ok[0];
  }
}
