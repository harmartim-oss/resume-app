import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileCode, Download, HelpCircle, Upload, ArrowLeft, FileText, Target, MessageCircle } from "lucide-react";
import { FormWizard } from "@/components/form-wizard";
import { CodePreview } from "@/components/code-preview";
import { FileUpload } from "@/components/file-upload";
import { JobDescriptionAnalysis } from "@/components/job-description-analysis";
import { MockInterview } from "@/components/mock-interview";
import { TextInput } from "@/components/text-input";
import { ResumeData, CodeGenerationOptions, GeneratedCode } from "@/types/resume";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";

const defaultResumeData: ResumeData = {
  personalInfo: {
    fullName: "",
    credentials: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    brandingStatement: "",
  },
  experience: [],
  education: [],
  skills: {
    coreCompetencies: [],
    certifications: "",
    languages: "",
  },
  publications: {
    publications: "",
    affiliations: "",
    awards: "",
  },
};

const defaultOptions: CodeGenerationOptions = {
  includeComments: true,
  addTypeHints: false,
  includeErrorHandling: false,
};

export default function ResumeGenerator() {
  const [resumeData, setResumeData] = useState<ResumeData>(defaultResumeData);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("professional");
  const [generationOptions, setGenerationOptions] = useState<CodeGenerationOptions>(defaultOptions);
  const [generatedCode, setGeneratedCode] = useState<GeneratedCode | null>(null);
  const [activeTab, setActiveTab] = useState<string>("upload");
  const [resumeContent, setResumeContent] = useState<string>("");
  const [jobDescription, setJobDescription] = useState<string>("");
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  const generateCodeMutation = useMutation({
    mutationFn: async (params: { data: ResumeData; template: string; options: CodeGenerationOptions }) => {
      const response = await apiRequest("POST", "/api/generate-code", params);
      return await response.json();
    },
    onSuccess: (result) => {
      setGeneratedCode(result);
      toast({
        title: "Code Generated Successfully!",
        description: "Your Python resume generator script is ready for download.",
      });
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
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate code",
        variant: "destructive",
      });
    },
  });

  const handleDataChange = (newData: Partial<ResumeData>) => {
    setResumeData((prev) => ({ ...prev, ...newData }));
  };

  const handleGenerateCode = () => {
    generateCodeMutation.mutate({
      data: resumeData,
      template: selectedTemplate,
      options: generationOptions,
    });
  };

  const handleAnalysisComplete = (data: any, extractedText?: string) => {
    // Handle both old format (analysis, extractedText) and new format (data object)
    if (typeof data === 'object' && data.extractedText) {
      // New format from TextInput
      setResumeContent(data.extractedText);
      // Could also store parsedData and restructuredData in state if needed
      console.log('AI Analysis Results:', {
        parsed: data.parsedData,
        restructured: data.restructuredData,
        analysis: data.analysis
      });
    } else if (extractedText) {
      // Old format from FileUpload
      setResumeContent(extractedText);
    }
    setActiveTab("form");
    toast({
      title: "Analysis Complete",
      description: "Review the suggestions and continue with the form to generate your improved resume.",
    });
  };

  const handleTextSubmit = (text: string, type: "resume" | "job") => {
    if (type === "resume") {
      setResumeContent(text);
      toast({
        title: "Resume Text Processed",
        description: "Your resume content is ready for analysis.",
      });
    } else {
      setJobDescription(text);
      toast({
        title: "Job Description Processed", 
        description: "Job description is ready for matching analysis.",
      });
    }
  };

  const downloadCode = () => {
    if (!generatedCode) return;
    
    const blob = new Blob([generatedCode.code], { type: "text/python" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const filename = resumeData.personalInfo.fullName 
      ? `${resumeData.personalInfo.fullName.replace(/[^a-zA-Z0-9]/g, '_')}_Resume_Generator.py`
      : "resume_generator.py";
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast({
      title: "Download Started",
      description: `${filename} has been downloaded to your device.`,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <FileCode className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Resume Code Generator</h1>
                <p className="text-xs text-gray-500">AI-Powered Python Script Generation</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {user && (
                <div className="text-sm text-gray-600">
                  <span className="font-medium">{(user as any).creditsRemaining || 0}</span> credits left
                </div>
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = "/"}
                className="hover:bg-gray-50"
              >
                <ArrowLeft className="mr-2" size={16} />
                Dashboard
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open('https://docs.python.org/3/library/docx.html', '_blank')}
                className="hover:bg-blue-50 hover:text-blue-600"
              >
                <HelpCircle className="mr-2" size={16} />
                Help
              </Button>
              <Button 
                onClick={downloadCode} 
                disabled={!generatedCode}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
              >
                <Download className="mr-2" size={16} />
                Download Script
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-5 bg-white shadow-lg border border-gray-200 rounded-xl p-2">
            <TabsTrigger 
              value="upload" 
              className="flex items-center space-x-2 rounded-lg py-3 px-4 font-medium transition-all data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg text-xs"
            >
              <Upload size={16} />
              <span>Upload</span>
            </TabsTrigger>
            <TabsTrigger 
              value="text" 
              className="flex items-center space-x-2 rounded-lg py-3 px-4 font-medium transition-all data-[state=active]:bg-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg text-xs"
            >
              <FileText size={16} />
              <span>Text Input</span>
            </TabsTrigger>
            <TabsTrigger 
              value="match" 
              className="flex items-center space-x-2 rounded-lg py-3 px-4 font-medium transition-all data-[state=active]:bg-orange-600 data-[state=active]:text-white data-[state=active]:shadow-lg text-xs"
            >
              <Target size={16} />
              <span>Job Match</span>
            </TabsTrigger>
            <TabsTrigger 
              value="interview" 
              className="flex items-center space-x-2 rounded-lg py-3 px-4 font-medium transition-all data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg text-xs"
            >
              <MessageCircle size={16} />
              <span>Interview</span>
            </TabsTrigger>
            <TabsTrigger 
              value="form" 
              className="flex items-center space-x-2 rounded-lg py-3 px-4 font-medium transition-all data-[state=active]:bg-green-600 data-[state=active]:text-white data-[state=active]:shadow-lg text-xs"
            >
              <FileCode size={16} />
              <span>Generate</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <FileUpload onAnalysisComplete={handleAnalysisComplete} />
              </div>
              <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
                <CodePreview
                  generatedCode={generatedCode}
                  resumeData={resumeData}
                  selectedTemplate={selectedTemplate}
                  onDownload={downloadCode}
                />
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="text" className="space-y-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <TextInput 
                  onTextSubmit={handleTextSubmit}
                  onAnalysisComplete={handleAnalysisComplete}
                />
              </div>
              <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
                <CodePreview
                  generatedCode={generatedCode}
                  resumeData={resumeData}
                  selectedTemplate={selectedTemplate}
                  onDownload={downloadCode}
                />
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="match" className="space-y-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <JobDescriptionAnalysis 
                  resumeText={resumeContent}
                  onAnalysisComplete={(analysis) => {
                    toast({
                      title: "Matching Analysis Complete",
                      description: `Match score: ${analysis.overallMatch}%`,
                    });
                  }}
                />
              </div>
              <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
                <CodePreview
                  generatedCode={generatedCode}
                  resumeData={resumeData}
                  selectedTemplate={selectedTemplate}
                  onDownload={downloadCode}
                />
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="interview" className="space-y-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <MockInterview 
                  jobDescription={jobDescription}
                  resumeText={resumeContent}
                />
              </div>
              <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
                <CodePreview
                  generatedCode={generatedCode}
                  resumeData={resumeData}
                  selectedTemplate={selectedTemplate}
                  onDownload={downloadCode}
                />
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="form" className="space-y-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Form Panel */}
              <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
                <FormWizard
                  resumeData={resumeData}
                  selectedTemplate={selectedTemplate}
                  generationOptions={generationOptions}
                  onDataChange={handleDataChange}
                  onTemplateChange={setSelectedTemplate}
                  onOptionsChange={setGenerationOptions}
                  onGenerateCode={handleGenerateCode}
                  isGenerating={generateCodeMutation.isPending}
                />
              </Card>

              {/* Code Preview Panel */}
              <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
                <CodePreview
                  generatedCode={generatedCode}
                  resumeData={resumeData}
                  selectedTemplate={selectedTemplate}
                  onDownload={downloadCode}
                />
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
