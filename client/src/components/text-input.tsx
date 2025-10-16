import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Copy, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface TextInputProps {
  onTextSubmit: (text: string, type: "resume" | "job") => void;
  onAnalysisComplete?: (data: any) => void;
}

export function TextInput({ onTextSubmit, onAnalysisComplete }: TextInputProps) {
  const [resumeText, setResumeText] = useState("");
  const [jobText, setJobText] = useState("");
  const { toast } = useToast();

  const analyzeTextMutation = useMutation({
    mutationFn: async (resumeText: string) => {
      const response = await apiRequest("POST", "/api/analyze-text-resume", { resumeText });
      return await response.json();
    },
    onSuccess: (data) => {
      // Pass the structured data back to parent
      if (onAnalysisComplete) {
        onAnalysisComplete({
          extractedText: resumeText.trim(),
          parsedData: data.parsedData,
          restructuredData: data.restructuredData,
          analysis: data.analysis
        });
      }
      onTextSubmit(resumeText.trim(), "resume");
      toast({
        title: "Resume Analyzed Successfully!",
        description: "Your resume has been intelligently parsed and restructured using AI and industry best practices.",
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze resume",
        variant: "destructive",
      });
    },
  });

  const handleResumeSubmit = () => {
    if (!resumeText.trim()) {
      toast({
        title: "Empty Text",
        description: "Please paste your resume text.",
        variant: "destructive",
      });
      return;
    }
    analyzeTextMutation.mutate(resumeText.trim());
  };

  const handleJobSubmit = () => {
    if (!jobText.trim()) {
      toast({
        title: "Empty Text", 
        description: "Please paste the job description.",
        variant: "destructive",
      });
      return;
    }
    onTextSubmit(jobText.trim(), "job");
    toast({
      title: "Job Description Added",
      description: "Job description has been processed.",
    });
  };

  const pasteFromClipboard = async (type: "resume" | "job") => {
    try {
      const text = await navigator.clipboard.readText();
      if (type === "resume") {
        setResumeText(text);
      } else {
        setJobText(text);
      }
      toast({
        title: "Text Pasted",
        description: `Content pasted from clipboard.`,
      });
    } catch (error) {
      toast({
        title: "Paste Failed",
        description: "Could not access clipboard. Please paste manually.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Resume Text Input */}
      <Card className="shadow-lg border-0 bg-gradient-to-br from-green-50 to-emerald-50">
        <CardHeader>
          <CardTitle className="flex items-center text-green-900">
            <FileText className="mr-3 text-green-600" size={20} />
            Paste Resume Text
          </CardTitle>
          <p className="text-green-700 text-sm">
            Copy and paste your resume content for analysis
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Paste your resume text here..."
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            className="min-h-[200px] resize-y"
          />
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => pasteFromClipboard("resume")}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Copy className="mr-2" size={16} />
              Paste from Clipboard
            </Button>
            <Button
              onClick={handleResumeSubmit}
              disabled={!resumeText.trim() || analyzeTextMutation.isPending}
              className="bg-green-600 hover:bg-green-700 flex-1"
              data-testid="button-process-resume"
            >
              {analyzeTextMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 animate-spin" size={16} />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2" size={16} />
                  Analyze Resume
                </>
              )}
            </Button>
          </div>
          {resumeText && (
            <div className="text-sm text-green-600">
              {resumeText.length} characters • {resumeText.split(/\s+/).length} words
            </div>
          )}
        </CardContent>
      </Card>

      {/* Job Description Text Input */}
      <Card className="shadow-lg border-0 bg-gradient-to-br from-blue-50 to-indigo-50">
        <CardHeader>
          <CardTitle className="flex items-center text-blue-900">
            <FileText className="mr-3 text-blue-600" size={20} />
            Paste Job Description
          </CardTitle>
          <p className="text-blue-700 text-sm">
            Copy and paste the job posting for matching analysis
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Paste job description here..."
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
            className="min-h-[200px] resize-y"
          />
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => pasteFromClipboard("job")}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Copy className="mr-2" size={16} />
              Paste from Clipboard
            </Button>
            <Button
              onClick={handleJobSubmit}
              disabled={!jobText.trim()}
              className="bg-blue-600 hover:bg-blue-700 flex-1"
            >
              Process Job Description
            </Button>
          </div>
          {jobText && (
            <div className="text-sm text-blue-600">
              {jobText.length} characters • {jobText.split(/\s+/).length} words
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}