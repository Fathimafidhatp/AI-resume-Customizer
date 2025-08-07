"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, FileText, Target, Lightbulb, Download, Loader2, Info } from 'lucide-react'

interface AnalysisResult {
  atsScore: number
  extractedKeywords: string[]
  missingKeywords: string[]
  suggestions: string[]
  tailoredResume?: string
}

export default function ResumeCustomizer() {
  const [resume, setResume] = useState("")
  const [jobDescription, setJobDescription] = useState("")
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState("upload")
  const [error, setError] = useState<string | null>(null)

  // Sample data for demo
  const sampleResume = `John Smith
Software Developer
Email: john.smith@email.com | Phone: (555) 123-4567

PROFESSIONAL SUMMARY
Recent computer science graduate with experience in web development and programming. Worked on various projects using different technologies.

EDUCATION
Bachelor of Science in Computer Science
University of Technology, 2024
GPA: 3.7/4.0

EXPERIENCE
Software Development Intern | Tech Company Inc. | Summer 2023
• Worked on web applications using JavaScript and HTML
• Helped with database management tasks
• Participated in team meetings and code reviews

PROJECTS
Personal Website
• Made a responsive website using HTML, CSS, and JavaScript
• Did user interface design and implementation

SKILLS
• Programming languages: JavaScript, Python, Java
• Web technologies: HTML, CSS
• Database: MySQL
• Version control: Git`

  const sampleJobDescription = `Software Engineer - Frontend Development

We are seeking a talented Frontend Software Engineer to join our dynamic team. The ideal candidate will have strong experience in modern web development technologies and a passion for creating exceptional user experiences.

REQUIREMENTS:
• Bachelor's degree in Computer Science or related field
• 2+ years of experience in frontend development
• Proficiency in JavaScript, TypeScript, React, and Node.js
• Experience with modern CSS frameworks and responsive design
• Knowledge of RESTful APIs and database integration
• Familiarity with Agile development methodologies
• Strong problem-solving and communication skills
• Experience with version control systems (Git)
• Knowledge of testing frameworks and CI/CD pipelines

PREFERRED QUALIFICATIONS:
• Experience with AWS cloud services
• Knowledge of Docker and containerization
• Familiarity with GraphQL
• Experience with state management libraries (Redux, Zustand)
• Understanding of web performance optimization

RESPONSIBILITIES:
• Develop and maintain high-quality frontend applications
• Collaborate with cross-functional teams including designers and backend developers
• Implement responsive and accessible user interfaces
• Optimize applications for maximum speed and scalability
• Participate in code reviews and maintain coding standards
• Work in an Agile environment with regular sprint planning and retrospectives`

  const loadSampleData = () => {
    setResume(sampleResume)
    setJobDescription(sampleJobDescription)
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'resume' | 'job') => {
    const file = event.target.files?.[0]
    if (file && file.type === 'text/plain') {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        if (type === 'resume') {
          setResume(content)
        } else {
          setJobDescription(content)
        }
      }
      reader.readAsText(file)
    }
  }

  const analyzeResume = async () => {
    if (!resume || !jobDescription) return

    setIsAnalyzing(true)
    setError(null)
    try {
      const response = await fetch('/api/analyze-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume, jobDescription })
      })
      
      if (!response.ok) {
        throw new Error('Analysis failed')
      }
      
      const result = await response.json()
      
      // Ensure all required properties exist with defaults
      const safeResult: AnalysisResult = {
        atsScore: result.atsScore || 0,
        extractedKeywords: result.extractedKeywords || [],
        missingKeywords: result.missingKeywords || [],
        suggestions: result.suggestions || []
      }
      
      setAnalysis(safeResult)
      setActiveTab("analysis")
    } catch (error) {
      console.error('Analysis failed:', error)
      setError('Failed to analyze resume. Please try again.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const generateTailoredResume = async () => {
    if (!analysis) return

    setIsGenerating(true)
    setError(null)
    try {
      const response = await fetch('/api/generate-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          resume, 
          jobDescription, 
          keywords: analysis.extractedKeywords || [],
          suggestions: analysis.suggestions || []
        })
      })
      
      if (!response.ok) {
        throw new Error('Resume generation failed')
      }
      
      const result = await response.json()
      setAnalysis(prev => prev ? { ...prev, tailoredResume: result.tailoredResume } : null)
      setActiveTab("tailored")
    } catch (error) {
      console.error('Resume generation failed:', error)
      setError('Failed to generate tailored resume. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent Match"
    if (score >= 60) return "Good Match"
    return "Needs Improvement"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Resume Customizer</h1>
          <p className="text-lg text-gray-600">Optimize your resume for any job application with AI-powered insights</p>
          
          <Alert className="mt-4 max-w-2xl mx-auto">
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>Demo Mode:</strong> This is a demonstration using mock AI analysis. In production, this would use real AI models for comprehensive resume optimization.
            </AlertDescription>
          </Alert>

          {error && (
            <Alert className="mt-4 max-w-2xl mx-auto">
              <AlertDescription className="text-red-600">
                {error}
              </AlertDescription>
            </Alert>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="upload" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Upload
            </TabsTrigger>
            <TabsTrigger value="analysis" disabled={!analysis}>
              <Target className="h-4 w-4" />
              Analysis
            </TabsTrigger>
            <TabsTrigger value="suggestions" disabled={!analysis}>
              <Lightbulb className="h-4 w-4" />
              Suggestions
            </TabsTrigger>
            <TabsTrigger value="tailored" disabled={!analysis?.tailoredResume}>
              <FileText className="h-4 w-4" />
              Tailored Resume
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <div className="text-center mb-4">
              <Button onClick={loadSampleData} variant="outline" className="mb-4">
                Load Sample Data for Demo
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Your Resume
                  </CardTitle>
                  <CardDescription>
                    Upload your current resume or paste the content below
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="resume-file">Upload Resume (.txt)</Label>
                    <Input
                      id="resume-file"
                      type="file"
                      accept=".txt"
                      onChange={(e) => handleFileUpload(e, 'resume')}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="resume-text">Or paste resume content</Label>
                    <Textarea
                      id="resume-text"
                      placeholder="Paste your resume content here..."
                      value={resume}
                      onChange={(e) => setResume(e.target.value)}
                      className="min-h-[200px] mt-1"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Job Description
                  </CardTitle>
                  <CardDescription>
                    Upload or paste the job description you're applying for
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="job-file">Upload Job Description (.txt)</Label>
                    <Input
                      id="job-file"
                      type="file"
                      accept=".txt"
                      onChange={(e) => handleFileUpload(e, 'job')}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="job-text">Or paste job description</Label>
                    <Textarea
                      id="job-text"
                      placeholder="Paste the job description here..."
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      className="min-h-[200px] mt-1"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="text-center">
              <Button
                onClick={analyzeResume}
                disabled={!resume || !jobDescription || isAnalyzing}
                size="lg"
                className="px-8"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Target className="mr-2 h-4 w-4" />
                    Analyze Resume
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-6">
            {analysis && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>ATS Match Score</CardTitle>
                    <CardDescription>
                      How well your resume matches the job requirements
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-3xl font-bold">
                        <span className={getScoreColor(analysis.atsScore)}>
                          {analysis.atsScore}%
                        </span>
                      </div>
                      <Badge variant={analysis.atsScore >= 80 ? "default" : analysis.atsScore >= 60 ? "secondary" : "destructive"}>
                        {getScoreLabel(analysis.atsScore)}
                      </Badge>
                    </div>
                    <Progress value={analysis.atsScore} className="h-3" />
                  </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-green-600">Keywords Found</CardTitle>
                      <CardDescription>
                        Keywords from the job description found in your resume
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {(analysis.extractedKeywords || []).map((keyword, index) => (
                          <Badge key={index} variant="secondary" className="bg-green-100 text-green-800">
                            {keyword}
                          </Badge>
                        ))}
                        {(!analysis.extractedKeywords || analysis.extractedKeywords.length === 0) && (
                          <p className="text-gray-500 text-sm">No matching keywords found</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-red-600">Missing Keywords</CardTitle>
                      <CardDescription>
                        Important keywords you should consider adding
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {(analysis.missingKeywords || []).map((keyword, index) => (
                          <Badge key={index} variant="outline" className="border-red-200 text-red-700">
                            {keyword}
                          </Badge>
                        ))}
                        {(!analysis.missingKeywords || analysis.missingKeywords.length === 0) && (
                          <p className="text-gray-500 text-sm">No missing keywords identified</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="suggestions" className="space-y-6">
            {analysis && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5" />
                      AI-Powered Suggestions
                    </CardTitle>
                    <CardDescription>
                      Recommendations to improve your resume for this specific job
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {(analysis.suggestions || []).map((suggestion, index) => (
                        <Alert key={index}>
                          <AlertDescription className="text-sm">
                            <strong>Tip {index + 1}:</strong> {suggestion}
                          </AlertDescription>
                        </Alert>
                      ))}
                      {(!analysis.suggestions || analysis.suggestions.length === 0) && (
                        <Alert>
                          <AlertDescription className="text-gray-500">
                            No specific suggestions available at this time.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <div className="text-center">
                  <Button
                    onClick={generateTailoredResume}
                    disabled={isGenerating}
                    size="lg"
                    className="px-8"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <FileText className="mr-2 h-4 w-4" />
                        Generate Tailored Resume
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="tailored" className="space-y-6">
            {analysis?.tailoredResume && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Your Tailored Resume
                    </span>
                    <Button variant="outline" size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </CardTitle>
                  <CardDescription>
                    AI-optimized version of your resume for this job application
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <pre className="whitespace-pre-wrap text-sm font-mono">
                      {analysis.tailoredResume}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
