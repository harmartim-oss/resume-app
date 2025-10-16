import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Upload, FileText, Sparkles, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

interface AnalysisResult {
  overallScore: number;
  suggestions: Array<{
    category: string;
    priority: "high" | "medium" | "low";
    suggestion: string;
    improvement: string;
  }>;
  strengths: string[];
  weaknesses: string[];
}

interface FileUploadProps {
  onAnalysisComplete?: (analysis: AnalysisResult, extractedText: string) => void;
}

export function FileUpload({ onAnalysisComplete }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      console.log('Uploading file:', file.name, file.type, file.size);
      const formData = new FormData();
      formData.append('resume', file);
      
      const response = await fetch('/api/upload-resume', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Upload failed' }));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }
      
      return await response.json();
    },
    onSuccess: (result) => {
      setAnalysisResult(result.analysis);
      setExtractedText(result.extractedText);
      onAnalysisComplete?.(result.analysis, result.extractedText);
      toast({
        title: "Analysis Complete",
        description: "Your resume has been analyzed. Review the suggestions below.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/resumes"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Failed to upload resume",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please select a PDF, DOC, or DOCX file.",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select a file smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      setAnalysisResult(null);
      setExtractedText("");
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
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
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="mr-2 text-blue-600" size={20} />
            Upload Resume for AI Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <div className="text-center">
              <Upload className="mx-auto text-gray-400 mb-4" size={48} />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Select your resume file
              </h3>
              <p className="text-gray-600 mb-4">
                Upload PDF, DOC, or DOCX files (max 5MB)
              </p>
              
              <div className="relative w-full max-w-md mx-auto">
                <Input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileSelect}
                  className="w-full h-12 mb-4 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer cursor-pointer"
                />
              </div>
              
              {selectedFile && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 max-w-md mx-auto">
                  <div className="flex items-center justify-center space-x-2 text-sm text-blue-700">
                    <FileText size={16} />
                    <span className="font-medium truncate">{selectedFile.name}</span>
                    <span className="text-blue-500">({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                  </div>
                </div>
              )}
              
              <Button
                onClick={handleUpload}
                disabled={!selectedFile || uploadMutation.isPending}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-8 py-3 text-lg font-semibold shadow-lg transform hover:scale-105 transition-all"
                size="lg"
              >
                {uploadMutation.isPending ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-3" />
                    Analyzing Resume...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2" size={20} />
                    Analyze with AI
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Sparkles className="mr-2 text-yellow-500" size={20} />
              AI Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Overall Score */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-semibold text-gray-800">Resume Score</span>
                <div className="text-right">
                  <span className="text-3xl font-bold text-blue-600">{analysisResult.overallScore}</span>
                  <span className="text-lg text-gray-500">/100</span>
                </div>
              </div>
              <Progress value={analysisResult.overallScore} className="h-3 bg-gray-200" />
              <div className="mt-2 text-center">
                <span className="text-sm font-medium text-gray-600">
                  {analysisResult.overallScore >= 80 ? "Excellent!" : 
                   analysisResult.overallScore >= 60 ? "Good" : 
                   analysisResult.overallScore >= 40 ? "Needs Work" : "Major Issues"}
                </span>
              </div>
            </div>

            {/* Strengths */}
            {analysisResult.strengths?.length > 0 && (
              <div>
                <h4 className="font-medium text-green-700 mb-3">Strengths</h4>
                <div className="space-y-2">
                  {analysisResult.strengths.map((strength, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{strength}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Improvement Suggestions */}
            {analysisResult.suggestions?.length > 0 && (
              <div>
                <h4 className="font-medium text-blue-700 mb-3">Improvement Suggestions</h4>
                <div className="space-y-3">
                  {analysisResult.suggestions.map((suggestion, index) => (
                    <Alert key={index} className={getPriorityColor(suggestion.priority)}>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">{suggestion.category}</span>
                            <span className="text-xs uppercase font-medium">{suggestion.priority}</span>
                          </div>
                          <p className="text-sm">{suggestion.suggestion}</p>
                          {suggestion.improvement && (
                            <p className="text-xs mt-1 font-medium">Improvement: {suggestion.improvement}</p>
                          )}
                        </div>
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </div>
            )}

            {/* Weaknesses */}
            {analysisResult.weaknesses?.length > 0 && (
              <div>
                <h4 className="font-medium text-red-700 mb-3">Areas for Improvement</h4>
                <div className="space-y-2">
                  {analysisResult.weaknesses.map((weakness, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{weakness}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}