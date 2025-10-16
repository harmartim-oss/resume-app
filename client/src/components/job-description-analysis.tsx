import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Briefcase, Target, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface MatchAnalysis {
  overallMatch: number;
  keywordMatches: Array<{
    keyword: string;
    present: boolean;
    importance: "high" | "medium" | "low";
  }>;
  skillsGap: string[];
  recommendations: Array<{
    category: string;
    suggestion: string;
    priority: "high" | "medium" | "low";
  }>;
  strengthsAlignment: string[];
}

interface JobDescriptionAnalysisProps {
  resumeText?: string;
  onAnalysisComplete?: (analysis: MatchAnalysis) => void;
}

export function JobDescriptionAnalysis({ resumeText, onAnalysisComplete }: JobDescriptionAnalysisProps) {
  const [jobDescription, setJobDescription] = useState("");
  const [analysisResult, setAnalysisResult] = useState<MatchAnalysis | null>(null);
  const { toast } = useToast();

  const analysisMutation = useMutation({
    mutationFn: async (data: { jobDescription: string; resumeText?: string }) => {
      const response = await apiRequest("POST", "/api/analyze-job-match", data);
      return await response.json();
    },
    onSuccess: (result) => {
      setAnalysisResult(result.analysis);
      onAnalysisComplete?.(result.analysis);
      toast({
        title: "Analysis Complete",
        description: "Job description and resume matching analysis completed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze job match",
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    if (!jobDescription.trim()) {
      toast({
        title: "Missing Job Description",
        description: "Please paste a job description to analyze.",
        variant: "destructive",
      });
      return;
    }

    analysisMutation.mutate({
      jobDescription: jobDescription.trim(),
      resumeText,
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "text-red-600 bg-red-50 border-red-200";
      case "medium": return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "low": return "text-green-600 bg-green-50 border-green-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Job Description Input */}
      <Card className="shadow-lg border-0 bg-gradient-to-br from-purple-50 to-pink-50">
        <CardHeader>
          <CardTitle className="flex items-center text-purple-900">
            <Briefcase className="mr-3 text-purple-600" size={24} />
            Job Description Analysis
          </CardTitle>
          <p className="text-purple-700 text-sm">
            Paste the job description to get AI-powered matching analysis and recommendations
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Textarea
              placeholder="Paste the job description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="min-h-[200px] resize-y"
            />
            <Button
              onClick={handleAnalyze}
              disabled={!jobDescription.trim() || analysisMutation.isPending}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 w-full py-3 text-lg font-semibold shadow-lg"
              size="lg"
            >
              {analysisMutation.isPending ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-3" />
                  Analyzing Match...
                </>
              ) : (
                <>
                  <Target className="mr-2" size={20} />
                  Analyze Job Match
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisResult && (
        <Card className="shadow-lg border-0">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 text-green-600" size={20} />
              Matching Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Overall Match Score */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-semibold text-gray-800">Overall Match Score</span>
                <div className="text-right">
                  <span className="text-3xl font-bold text-green-600">{analysisResult.overallMatch}</span>
                  <span className="text-lg text-gray-500">%</span>
                </div>
              </div>
              <Progress value={analysisResult.overallMatch} className="h-3 bg-gray-200" />
              <div className="mt-2 text-center">
                <span className="text-sm font-medium text-gray-600">
                  {analysisResult.overallMatch >= 80 ? "Excellent Match!" : 
                   analysisResult.overallMatch >= 60 ? "Good Match" : 
                   analysisResult.overallMatch >= 40 ? "Moderate Match" : "Low Match"}
                </span>
              </div>
            </div>

            {/* Keyword Matches */}
            {analysisResult.keywordMatches?.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">Keyword Analysis</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {analysisResult.keywordMatches.map((keyword, index) => (
                    <div key={index} className={`flex items-center justify-between p-3 rounded-lg border ${
                      keyword.present ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
                    }`}>
                      <div className="flex items-center space-x-2">
                        {keyword.present ? (
                          <CheckCircle className="text-green-600" size={16} />
                        ) : (
                          <AlertCircle className="text-red-600" size={16} />
                        )}
                        <span className="font-medium text-sm">{keyword.keyword}</span>
                      </div>
                      <Badge variant={keyword.importance === "high" ? "destructive" : keyword.importance === "medium" ? "default" : "secondary"} className="text-xs">
                        {keyword.importance}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills Gap */}
            {analysisResult.skillsGap?.length > 0 && (
              <div>
                <h4 className="font-semibold text-red-700 mb-3">Skills to Develop</h4>
                <div className="bg-red-50 rounded-lg p-4">
                  <div className="space-y-2">
                    {analysisResult.skillsGap.map((skill, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        <span className="text-sm text-red-700">{skill}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Recommendations */}
            {analysisResult.recommendations?.length > 0 && (
              <div>
                <h4 className="font-semibold text-blue-700 mb-3">Improvement Recommendations</h4>
                <div className="space-y-3">
                  {analysisResult.recommendations.map((rec, index) => (
                    <Alert key={index} className={getPriorityColor(rec.priority)}>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">{rec.category}</span>
                            <Badge variant="outline" className="text-xs">{rec.priority}</Badge>
                          </div>
                          <p className="text-sm">{rec.suggestion}</p>
                        </div>
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </div>
            )}

            {/* Strengths Alignment */}
            {analysisResult.strengthsAlignment?.length > 0 && (
              <div>
                <h4 className="font-semibold text-green-700 mb-3">Your Strengths for This Role</h4>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="space-y-2">
                    {analysisResult.strengthsAlignment.map((strength, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <CheckCircle className="text-green-600" size={16} />
                        <span className="text-sm text-green-700">{strength}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}