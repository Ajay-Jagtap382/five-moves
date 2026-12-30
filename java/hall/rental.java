record Trip(LocalDate from, LocalDate to) {                 // “to” is the return day
  long days() { return from.until(to, java.time.temporal.ChronoUnit.DAYS); }
  boolean overlaps(Trip o) { return from.isBefore(o.to) && o.from.isBefore(to); }  // touching is fine
}
interface RentPrice { long rupees(Trip t, int km); }       // km is known only when the car is back

class RentalCar {
  private final Map<Trip, RentPrice> trips = new HashMap<>();
  private RentPrice today;
  RentalCar(int rupeesForADay) { this((t, km) -> t.days() * rupeesForADay); }
  RentalCar(RentPrice today) { this.today = today; }
  synchronized void setPrice(RentPrice p) { today = p; }

  synchronized boolean book(Trip t) {
    if (!t.from().isBefore(t.to())) throw new IllegalArgumentException("Return must be after pick-up");
    for (Trip o : trips.keySet()) if (o.overlaps(t)) return false;
    trips.put(t, today);                                   // the rule of the booking day stays
    return true;
  }
  synchronized boolean cancel(Trip t) { return trips.remove(t) != null; }

  long bringBack(Trip t, LocalDate day) { return bringBack(t, day, 0); }
  /** The day it really came back may be later than the booked one, and is paid for. */
  synchronized long bringBack(Trip t, LocalDate day, int km) {
    RentPrice rule = trips.remove(t);
    if (rule == null) throw new IllegalArgumentException("No such booking");
    LocalDate until = day.isAfter(t.to()) ? day : t.to();
    return rule.rupees(new Trip(t.from(), until), km);
  }
  /** Bookings that a late car now blocks. Someone must call these people. */
  synchronized List<Trip> blockedUntil(LocalDate day) {
    List<Trip> out = new ArrayList<>();
    for (Trip o : trips.keySet()) if (o.from().isBefore(day)) out.add(o);
    return out;
  }
}
