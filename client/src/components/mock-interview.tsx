import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle, Play, RotateCcw, Trophy, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface MockQuestion {
  id: string;
  question: string;
  type: "behavioral" | "technical" | "situational";
  difficulty: "easy" | "medium" | "hard";
}

interface InterviewFeedback {
  score: number;
  strengths: string[];
  improvements: string[];
  suggestedAnswer: string;
}

interface MockInterviewProps {
  jobDescription?: string;
  resumeText?: string;
}

export function MockInterview({ jobDescription, resumeText }: MockInterviewProps) {
  const [currentQuestion, setCurrentQuestion] = useState<MockQuestion | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const { toast } = useToast();

  const generateQuestionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/generate-interview-question", {
        jobDescription,
        resumeText,
        questionsAnswered,
      });
      return await response.json();
    },
    onSuccess: (result) => {
      setCurrentQuestion(result.question);
      setUserAnswer("");
      setFeedback(null);
    },
    onError: (error) => {
      toast({
        title: "Failed to Generate Question",
        description: error instanceof Error ? error.message : "Could not generate interview question",
        variant: "destructive",
      });
    },
  });

  const submitAnswerMutation = useMutation({
    mutationFn: async (data: { question: any; answer: string }) => {
      const response = await apiRequest("POST", "/api/evaluate-interview-answer", {
        question: data.question,
        answer: data.answer,
        jobDescription: jobDescription || ""
      });
      return await response.json();
    },
    onSuccess: (result) => {
      setFeedback(result.feedback);
      setQuestionsAnswered(prev => prev + 1);
      toast({
        title: "Answer Evaluated",
        description: `Score: ${result.feedback.score}/10`,
      });
    },
    onError: (error) => {
      toast({
        title: "Evaluation Failed",
        description: error instanceof Error ? error.message : "Could not evaluate answer",
        variant: "destructive",
      });
    },
  });

  const startInterview = () => {
    setSessionStarted(true);
    setQuestionsAnswered(0);
    generateQuestionMutation.mutate();
  };

  const submitAnswer = () => {
    if (!userAnswer.trim()) {
      toast({
        title: "Empty Answer",
        description: "Please provide an answer before submitting.",
        variant: "destructive",
      });
      return;
    }

    submitAnswerMutation.mutate({
      question: currentQuestion,
      answer: userAnswer.trim(),
    });
  };

  const nextQuestion = () => {
    generateQuestionMutation.mutate();
  };

  const resetSession = () => {
    setSessionStarted(false);
    setCurrentQuestion(null);
    setUserAnswer("");
    setFeedback(null);
    setQuestionsAnswered(0);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "behavioral": return "bg-blue-100 text-blue-800";
      case "technical": return "bg-purple-100 text-purple-800";
      case "situational": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "hard": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Interview Header */}
      <Card className="shadow-lg border-0 bg-gradient-to-br from-indigo-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-indigo-900">
            <div className="flex items-center">
              <MessageCircle className="mr-3 text-indigo-600" size={24} />
              Mock Interview Practice
            </div>
            {sessionStarted && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-sm">
                  <Trophy className="text-indigo-600" size={16} />
                  <span>{questionsAnswered} questions</span>
                </div>
                <Button variant="outline" size="sm" onClick={resetSession}>
                  <RotateCcw className="mr-2" size={16} />
                  Reset
                </Button>
              </div>
            )}
          </CardTitle>
          <p className="text-indigo-700 text-sm">
            Practice with AI-generated interview questions tailored to your resume and target role
          </p>
        </CardHeader>
        
        {!sessionStarted && (
          <CardContent>
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Play className="text-white" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Ready to Practice?</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Start your mock interview session with AI-generated questions based on your resume and job requirements.
              </p>
              <Button
                onClick={startInterview}
                disabled={generateQuestionMutation.isPending}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 px-8 py-3 text-lg font-semibold shadow-lg"
                size="lg"
              >
                {generateQuestionMutation.isPending ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-3" />
                    Preparing Questions...
                  </>
                ) : (
                  <>
                    <Play className="mr-2" size={20} />
                    Start Interview
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Current Question */}
      {currentQuestion && (
        <Card className="shadow-lg border-0">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Interview Question</CardTitle>
              <div className="flex items-center space-x-2">
                <Badge className={getTypeColor(currentQuestion.type)}>
                  {currentQuestion.type}
                </Badge>
                <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
                  {currentQuestion.difficulty}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-lg text-gray-800 leading-relaxed">
                {currentQuestion.question}
              </p>
            </div>

            {!feedback && (
              <div className="space-y-4">
                <Textarea
                  placeholder="Type your answer here..."
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  className="min-h-[150px] resize-y"
                />
                <Button
                  onClick={submitAnswer}
                  disabled={!userAnswer.trim() || submitAnswerMutation.isPending}
                  className="bg-indigo-600 hover:bg-indigo-700 w-full py-3"
                  size="lg"
                >
                  {submitAnswerMutation.isPending ? (
                    <>
                      <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-3" />
                      Evaluating Answer...
                    </>
                  ) : (
                    "Submit Answer"
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Feedback */}
      {feedback && (
        <Card className="shadow-lg border-0">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Answer Feedback</span>
              <div className="text-right">
                <span className="text-2xl font-bold text-indigo-600">{feedback.score}</span>
                <span className="text-lg text-gray-500">/10</span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Score Visualization */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl ${
                  feedback.score >= 8 ? "bg-green-500" :
                  feedback.score >= 6 ? "bg-yellow-500" :
                  "bg-red-500"
                }`}>
                  {feedback.score}
                </div>
              </div>
            </div>

            {/* Strengths */}
            {feedback.strengths?.length > 0 && (
              <div>
                <h4 className="font-semibold text-green-700 mb-3">Strengths</h4>
                <div className="space-y-2">
                  {feedback.strengths.map((strength, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm text-green-700">{strength}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Improvements */}
            {feedback.improvements?.length > 0 && (
              <div>
                <h4 className="font-semibold text-orange-700 mb-3">Areas for Improvement</h4>
                <div className="space-y-2">
                  {feedback.improvements.map((improvement, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm text-orange-700">{improvement}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Suggested Answer */}
            {feedback.suggestedAnswer && (
              <div>
                <h4 className="font-semibold text-blue-700 mb-3">Suggested Answer</h4>
                <Alert className="bg-blue-50 border-blue-200">
                  <AlertDescription className="text-blue-700">
                    {feedback.suggestedAnswer}
                  </AlertDescription>
                </Alert>
              </div>
            )}

            <div className="flex items-center space-x-4 pt-4">
              <Button
                onClick={nextQuestion}
                disabled={generateQuestionMutation.isPending}
                className="bg-indigo-600 hover:bg-indigo-700 flex-1"
              >
                {generateQuestionMutation.isPending ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Loading...
                  </>
                ) : (
                  "Next Question"
                )}
              </Button>
              <Button variant="outline" onClick={resetSession}>
                End Session
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}