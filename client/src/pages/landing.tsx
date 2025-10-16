import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileCode, Upload, Sparkles, Download, CheckCircle, Star } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileCode className="text-white" size={16} />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">Resume Code Generator Pro</h1>
            </div>
            <Button 
              onClick={() => window.location.href = "/api/login"}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Sign In with Replit
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            AI-Powered Resume 
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> Code Generator</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Transform your resume into professional Python scripts with AI analysis, 
            upload existing resumes for improvement suggestions, and generate publication-ready documents.
          </p>
          <div className="space-x-4">
            <Button 
              size="lg" 
              onClick={() => window.location.href = "/api/login"}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8 py-4 shadow-xl transform hover:scale-105 transition-all"
            >
              Start Building Your Resume
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => window.location.href = "#features"}
              className="text-lg px-8 py-4 border-2 hover:bg-gray-50"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Powerful Features</h2>
          <p className="text-xl text-gray-600">Everything you need to create professional resumes</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <Card className="text-center hover:shadow-xl transition-shadow border-0 bg-gradient-to-br from-blue-50 to-blue-100">
            <CardHeader>
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="text-white" size={32} />
              </div>
              <CardTitle className="text-xl text-blue-900">Upload & Analyze</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-blue-700">Upload existing resumes (PDF/DOC) for AI-powered analysis and improvement suggestions.</p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-xl transition-shadow border-0 bg-gradient-to-br from-purple-50 to-purple-100">
            <CardHeader>
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="text-white" size={32} />
              </div>
              <CardTitle className="text-xl text-purple-900">AI Improvements</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-purple-700">Get intelligent suggestions to enhance content, format, and impact of your resume.</p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-xl transition-shadow border-0 bg-gradient-to-br from-green-50 to-green-100">
            <CardHeader>
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileCode className="text-white" size={32} />
              </div>
              <CardTitle className="text-xl text-green-900">Generate Code</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-green-700">Create clean Python scripts using python-docx to generate professional Word documents.</p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-xl transition-shadow border-0 bg-gradient-to-br from-orange-50 to-orange-100">
            <CardHeader>
              <div className="w-16 h-16 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Download className="text-white" size={32} />
              </div>
              <CardTitle className="text-xl text-orange-900">Execute & Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-orange-700">Run generated scripts through our platform and preview your final resume document.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Plan</h2>
          <p className="text-xl text-gray-600">Start free, upgrade when you need more power</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Free Plan */}
          <Card className="relative">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold">Free</CardTitle>
              <div className="text-4xl font-bold text-gray-900">$0</div>
              <p className="text-gray-600">Get started with basic features</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>3 resume generations</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>Basic templates</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>File upload & analysis</span>
              </div>
              <Button 
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white" 
                onClick={() => window.location.href = "/api/login"}
              >
                Get Started Free
              </Button>
            </CardContent>
          </Card>

          {/* Basic Plan */}
          <Card className="relative border-blue-500 border-2">
            <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-600">
              Most Popular
            </Badge>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold">Basic</CardTitle>
              <div className="text-4xl font-bold text-gray-900">$9<span className="text-lg">/month</span></div>
              <p className="text-gray-600">Perfect for job seekers</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>20 resume generations</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>All templates</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>AI improvement suggestions</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>Script execution & preview</span>
              </div>
              <Button 
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700"
                onClick={() => window.location.href = "/api/login"}
              >
                Start Basic Plan
              </Button>
            </CardContent>
          </Card>

          {/* Premium Plan */}
          <Card className="relative">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold">Premium</CardTitle>
              <div className="text-4xl font-bold text-gray-900">$19<span className="text-lg">/month</span></div>
              <p className="text-gray-600">For professionals</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>Unlimited generations</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>Premium templates</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>Advanced AI analysis</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-green-600" size={16} />
                <span>Priority support</span>
              </div>
              <div className="flex items-center space-x-2">
                <Star className="text-yellow-500" size={16} />
                <span>Custom branding options</span>
              </div>
              <Button 
                className="w-full mt-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                onClick={() => window.location.href = "/api/login"}
              >
                Go Premium
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            © 2025 Resume Code Generator Pro. Built with modern web technologies.
          </p>
        </div>
      </footer>
    </div>
  );
}