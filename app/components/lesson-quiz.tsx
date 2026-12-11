import { useEffect, useState } from "react";
import type { useFetcher } from "react-router";
import { toast } from "sonner";
import { HelpCircle, RotateCcw, Trophy } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import {
  QuizResultCard,
  type QuizQuestion,
  type QuizResult,
} from "~/components/lesson-quiz-result";

type Quiz = {
  id: number;
  title: string;
  passingScore: number;
  questions: QuizQuestion[];
};

type Answers = Record<number, number>;

type QuizSectionProps = {
  quiz: Quiz;
  bestAttempt: { score: number; passed: boolean } | null;
  quizResult: QuizResult | null;
  quizFetcher: ReturnType<typeof useFetcher>;
  isSubmitting: boolean;
};

export function QuizSection({
  quiz,
  bestAttempt,
  quizResult,
  quizFetcher,
  isSubmitting,
}: QuizSectionProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Answers>({});
  const [showQuiz, setShowQuiz] = useState(!bestAttempt?.passed);
  const [retaking, setRetaking] = useState(false);

  useQuizResultToast(quizResult, retaking);

  function retake() {
    setSelectedAnswers({});
    setRetaking(true);
  }

  if (quizResult && !retaking) {
    return (
      <QuizResultCard
        title={quiz.title}
        questions={quiz.questions}
        quizResult={quizResult}
        onRetake={retake}
      />
    );
  }

  if (!showQuiz && bestAttempt?.passed) {
    return (
      <PassedQuizCard
        title={quiz.title}
        bestScore={bestAttempt.score}
        onRetake={() => setShowQuiz(true)}
      />
    );
  }

  return (
    <OpenQuizCard
      quiz={quiz}
      answers={{ selected: selectedAnswers, select: setSelectedAnswers }}
      submit={{
        fetcher: quizFetcher,
        isSubmitting,
        onSubmit: () => setRetaking(false),
      }}
    />
  );
}

function PassedQuizCard({
  title,
  bestScore,
  onRetake,
}: {
  title: string;
  bestScore: number;
  onRetake: () => void;
}) {
  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="size-5 text-green-600" />
            <span className="font-medium">{title}</span>
            <span className="text-sm text-muted-foreground">
              — Best score: {Math.round(bestScore * 100)}%
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={onRetake}>
            <RotateCcw className="mr-2 size-4" />
            Retake
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function QuizForm({
  quiz,
  answers,
  submit,
}: {
  quiz: Quiz;
  answers: QuizAnswers;
  submit: QuizSubmit;
}) {
  const allAnswered = quiz.questions.every(
    (q) => answers.selected[q.id] !== undefined
  );

  return (
    <submit.fetcher.Form method="post" onSubmit={submit.onSubmit}>
      <input type="hidden" name="intent" value="submit-quiz" />
      <input type="hidden" name="quizId" value={quiz.id} />

      <div className="space-y-6">
        {quiz.questions.map((question, qIndex) => (
          <QuestionField
            key={question.id}
            number={qIndex + 1}
            question={question}
            answers={answers}
          />
        ))}
      </div>

      <div className="mt-6">
        <Button type="submit" disabled={!allAnswered || submit.isSubmitting}>
          {submit.isSubmitting ? "Submitting..." : "Submit Quiz"}
        </Button>
        {!allAnswered && (
          <p className="mt-2 text-sm text-muted-foreground">
            Please answer all questions before submitting.
          </p>
        )}
      </div>
    </submit.fetcher.Form>
  );
}

function QuestionField({
  number,
  question,
  answers,
}: {
  number: number;
  question: QuizQuestion;
  answers: QuizAnswers;
}) {
  return (
    <div className="rounded-lg border p-4">
      <p className="mb-3 font-medium">
        {number}. {question.questionText}
      </p>
      <div className="space-y-2">
        {question.options.map((option) => (
          <label
            key={option.id}
            className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 hover:bg-muted"
          >
            <input
              type="radio"
              name={`question-${question.id}`}
              value={option.id}
              checked={answers.selected[question.id] === option.id}
              onChange={() =>
                answers.select((prev) => ({
                  ...prev,
                  [question.id]: option.id,
                }))
              }
              className="size-4 accent-primary"
            />
            <span className="text-sm">{option.optionText}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function useQuizResultToast(quizResult: QuizResult | null, retaking: boolean) {
  useEffect(() => {
    if (quizResult && !retaking) {
      if (quizResult.passed) {
        toast.success(
          `Quiz passed! Score: ${Math.round(quizResult.score * 100)}%`
        );
      } else {
        toast.error(
          `Quiz not passed. Score: ${Math.round(quizResult.score * 100)}%`
        );
      }
    }
  }, [quizResult, retaking]);
}

type QuizAnswers = {
  selected: Answers;
  select: React.Dispatch<React.SetStateAction<Answers>>;
};

type QuizSubmit = {
  fetcher: ReturnType<typeof useFetcher>;
  isSubmitting: boolean;
  onSubmit: () => void;
};

function OpenQuizCard({
  quiz,
  answers,
  submit,
}: {
  quiz: Quiz;
  answers: QuizAnswers;
  submit: QuizSubmit;
}) {
  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <HelpCircle className="size-5 text-primary" />
          <h2 className="text-xl font-semibold">{quiz.title}</h2>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          Answer all questions and submit. Passing score:{" "}
          {Math.round(quiz.passingScore * 100)}%.
        </p>

        <QuizForm quiz={quiz} answers={answers} submit={submit} />
      </CardContent>
    </Card>
  );
}
