class Question {
  final String text; private final Set<String> right;
  Question(String text, String right) { this(text, Set.of(right)); }
  Question(String text, Set<String> right) { this.text = text; this.right = right; }
  boolean isRight(Set<String> answer) { return right.equals(answer); }
}
class Attempt {
  private final List<Question> questions;
  private final Map<Integer, Set<String>> answers = new HashMap<>();
  private boolean finished = false;
  private final Instant endsAt;
  Attempt(List<Question> questions, Instant endsAt) { this.questions = questions; this.endsAt = endsAt; }
  void answer(int question, String chosen, Instant now) { answer(question, Set.of(chosen), now); }
  void answer(int question, Set<String> chosen, Instant now) {
    if (finished || !now.isBefore(endsAt)) throw new IllegalStateException("The quiz is finished");
    if (question < 0 || question >= questions.size()) throw new IllegalArgumentException("No question " + question);
    answers.put(question, Set.copyOf(chosen)); // a copy, so nobody can change it later
  }
  int finish() {
    finished = true;
    int score = 0;
    for (int i = 0; i < questions.size(); i++)
      if (questions.get(i).isRight(answers.getOrDefault(i, Set.of()))) score++;
    return score;
  }
}
