import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Copy, Wand2, Lightbulb, Download } from "lucide-react";
import { GeneratedCode, ResumeData } from "@/types/resume";
import { useToast } from "@/hooks/use-toast";

interface CodePreviewProps {
  generatedCode: GeneratedCode | null;
  resumeData: ResumeData;
  selectedTemplate: string;
  onDownload: () => void;
}

export function CodePreview({
  generatedCode,
  resumeData,
  selectedTemplate,
  onDownload,
}: CodePreviewProps) {
  const { toast } = useToast();

  const copyToClipboard = async () => {
    if (!generatedCode) return;
    
    try {
      await navigator.clipboard.writeText(generatedCode.code);
      toast({
        title: "Code Copied",
        description: "Python code has been copied to your clipboard.",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy code to clipboard.",
        variant: "destructive",
      });
    }
  };

  const placeholderCode = `# Generated Resume Code will appear here
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn

def create_resume(filename="resume.docx"):
    """
    Generates a professional resume document using python-docx
    """
    doc = Document()
    
    # Set margins
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
    
    # Add header with name and contact info
    header = doc.add_paragraph()
    header.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    # TODO: Add form data integration
    # TODO: Implement template selection logic
    # TODO: Add validation and error handling
    
    doc.save(filename)
    print(f"Resume saved as '{filename}'")

if __name__ == "__main__":
    create_resume()`;

  const displayCode = generatedCode ? generatedCode.code : placeholderCode;

  return (
    <>
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">Generated Python Code</h2>
          <div className="flex items-center space-x-2">
            <Button onClick={copyToClipboard} variant="outline" size="sm">
              <Copy className="mr-2" size={16} />
              Copy
            </Button>
            <Button variant="outline" size="sm">
              <Wand2 className="mr-2" size={16} />
              Format
            </Button>
          </div>
        </div>
      </div>
      
      <CardContent className="p-6">
        <div className="bg-gray-900 rounded-lg overflow-hidden">
          {/* Code Editor Header */}
          <div className="flex items-center justify-between px-4 py-2 bg-gray-800">
            <span className="text-sm text-gray-300">resume_generator.py</span>
            <div className="flex space-x-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </div>
          
          {/* Code Content */}
          <pre className="code-preview text-green-400 p-4 overflow-x-auto h-96 code-container">
            <code className="language-python whitespace-pre-wrap">
              {displayCode}
            </code>
          </pre>
        </div>
        
        {/* Info Alert */}
        <Alert className="mt-4 bg-yellow-50 border-yellow-200">
          <Lightbulb className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            {generatedCode 
              ? "Your Python script is ready! Click 'Download Script' to save it to your device."
              : "This is a live preview of your generated Python code. Fill out the form sections to see the code update in real-time."
            }
          </AlertDescription>
        </Alert>
        
        {generatedCode && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-blue-900">Code Ready for Download</h4>
                <p className="text-sm text-blue-700">
                  Template: {selectedTemplate} • Generated: {new Date(generatedCode.generatedAt).toLocaleString()}
                </p>
              </div>
              <Button onClick={onDownload} className="bg-blue-600 hover:bg-blue-700">
                <Download className="mr-2" size={16} />
                Download
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </>
  );
}
