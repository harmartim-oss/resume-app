import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Upload, 
  FileText, 
  Sparkles, 
  CreditCard, 
  Settings,
  Plus,
  Eye,
  Download,
  Trash2
} from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  // Fetch user data
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Fetch user's resumes
  const { data: resumes = [], isLoading: resumesLoading } = useQuery({
    queryKey: ["/api/resumes"],
    retry: false,
  });

  // File upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      console.log('Dashboard uploading file:', file.name, file.type, file.size);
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
      toast({
        title: "Upload Successful",
        description: "Your resume has been analyzed. Check the suggestions below.",
      });
      setUploadFile(null);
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

  const handleFileUpload = () => {
    if (uploadFile) {
      uploadMutation.mutate(uploadFile);
    }
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="text-center">Access Denied</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="mb-4">Please sign in to access your dashboard.</p>
            <Button onClick={() => window.location.href = "/api/login"}>
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <FileText className="text-white" size={16} />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">Resume Pro</h1>
              </div>
              <Badge variant={user.subscriptionTier === "premium" ? "default" : user.subscriptionTier === "basic" ? "secondary" : "outline"}>
                {(user.subscriptionTier || "free").toUpperCase()}
              </Badge>
              {user.creditsRemaining !== null && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  {user.creditsRemaining} credits
                </Badge>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Welcome, {user.firstName || user.email?.split('@')[0]}
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout} className="hover:bg-red-50 hover:text-red-700 hover:border-red-200">
                <Settings className="mr-2" size={16} />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Actions */}
          <div className="lg:col-span-2 space-y-8">
            {/* Upload Section */}
            <Card className="shadow-lg border-0 bg-gradient-to-br from-blue-50 to-indigo-50">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center text-blue-900">
                  <Upload className="mr-3 text-blue-600" size={24} />
                  Upload Existing Resume
                </CardTitle>
                <p className="text-blue-700 text-sm">Get instant AI analysis and improvement suggestions</p>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-blue-300 rounded-xl p-8 bg-white/50 hover:bg-white/70 transition-colors">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Upload className="text-white" size={32} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Drop your resume here or click to browse
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Supports PDF, DOC, and DOCX files up to 5MB
                    </p>
                    
                    <div className="relative mb-6">
                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                        className="file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer cursor-pointer"
                      />
                    </div>
                    
                    {uploadFile && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                        <div className="flex items-center justify-center space-x-2 text-sm text-blue-700">
                          <FileText size={16} />
                          <span className="font-medium">{uploadFile.name}</span>
                          <span className="text-blue-500">({(uploadFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                        </div>
                      </div>
                    )}
                    
                    <Button
                      onClick={handleFileUpload}
                      disabled={!uploadFile || uploadMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-700 px-8 py-3 text-lg font-semibold shadow-lg"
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
                          Upload & Analyze
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* New Resume */}
            <Card className="shadow-lg border-0 bg-gradient-to-br from-green-50 to-emerald-50">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center text-green-900">
                  <Plus className="mr-3 text-green-600" size={24} />
                  Create New Resume
                </CardTitle>
                <p className="text-green-700 text-sm">Build from scratch with our guided wizard</p>
              </CardHeader>
              <CardContent>
                <div className="bg-white/50 rounded-xl p-6 hover:bg-white/70 transition-colors">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Plus className="text-white" size={32} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Start Fresh
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Use our step-by-step wizard to create a professional resume with Python code generation
                    </p>
                    <Button 
                      onClick={() => window.location.href = "/generator"}
                      className="bg-green-600 hover:bg-green-700 px-8 py-3 text-lg font-semibold shadow-lg"
                      size="lg"
                    >
                      <Plus className="mr-2" size={20} />
                      Start New Resume
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Resumes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="mr-2 text-gray-600" size={20} />
                  Your Resumes
                </CardTitle>
              </CardHeader>
              <CardContent>
                {resumesLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
                  </div>
                ) : resumes.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No resumes created yet. Start by uploading an existing resume or creating a new one.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {resumes.map((resume: any) => (
                      <div key={resume.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h3 className="font-medium text-gray-900">{resume.title}</h3>
                          <p className="text-sm text-gray-600">
                            {new Date(resume.updatedAt).toLocaleDateString()}
                          </p>
                          <Badge 
                            variant={resume.status === "generated" ? "default" : "secondary"}
                            className="mt-1"
                          >
                            {resume.status}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="mr-1" size={14} />
                            View
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="mr-1" size={14} />
                            Code
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600">
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Account Status */}
            <Card className="shadow-lg border-0 bg-gradient-to-br from-purple-50 to-pink-50">
              <CardHeader>
                <CardTitle className="text-lg text-purple-900 flex items-center">
                  <CreditCard className="mr-2 text-purple-600" size={20} />
                  Account Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-white/60 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-medium text-gray-700">Current Plan</span>
                    <Badge 
                      variant={user.subscriptionTier === "premium" ? "default" : user.subscriptionTier === "basic" ? "secondary" : "outline"}
                      className="font-semibold"
                    >
                      {(user.subscriptionTier || "free").toUpperCase()}
                    </Badge>
                  </div>
                  {user.creditsRemaining !== null && (
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-medium text-gray-700">Credits Remaining</span>
                      <span className="font-bold text-lg text-green-600">{user.creditsRemaining}</span>
                    </div>
                  )}
                  <div className="text-xs text-gray-500">
                    {user.subscriptionTier === "free" ? "3 resume generations included" :
                     user.subscriptionTier === "basic" ? "20 resume generations per month" :
                     "Unlimited resume generations"}
                  </div>
                </div>
                
                {user.subscriptionTier === "free" && (
                  <Button 
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 shadow-lg"
                    onClick={() => window.location.href = "/subscription"}
                  >
                    <CreditCard className="mr-2" size={16} />
                    Upgrade to Premium
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* AI Features */}
            <Card className="shadow-lg border-0 bg-gradient-to-br from-yellow-50 to-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center text-lg text-yellow-900">
                  <Sparkles className="mr-2 text-yellow-600" size={20} />
                  AI Features
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-white/60 rounded-lg p-4 space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">Smart resume analysis</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">Content improvement suggestions</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">Professional templates</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">Python code generation</span>
                  </div>
                </div>
                <div className="text-xs text-center text-gray-600 bg-white/40 rounded-lg p-2">
                  Powered by advanced AI technology
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}