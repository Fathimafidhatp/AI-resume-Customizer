import { NextRequest, NextResponse } from 'next/server'

// Mock AI analysis function
function mockAnalyzeResume(resume: string, jobDescription: string) {
  // Extract some basic keywords from job description
  const jobWords = jobDescription.toLowerCase().split(/\s+/)
  const resumeWords = resume.toLowerCase().split(/\s+/)
  
  // Common tech keywords to look for
  const techKeywords = ['javascript', 'python', 'react', 'node', 'sql', 'aws', 'docker', 'git', 'agile', 'scrum', 'api', 'database', 'frontend', 'backend', 'fullstack', 'html', 'css', 'typescript', 'mongodb', 'postgresql', 'express', 'vue', 'angular', 'java', 'c++', 'machine learning', 'data analysis', 'project management', 'leadership', 'communication', 'teamwork']
  
  // Find keywords present in both
  const foundKeywords = techKeywords.filter(keyword => 
    jobWords.some(word => word.includes(keyword)) && 
    resumeWords.some(word => word.includes(keyword))
  )
  
  // Find missing keywords
  const missingKeywords = techKeywords.filter(keyword => 
    jobWords.some(word => word.includes(keyword)) && 
    !resumeWords.some(word => word.includes(keyword))
  ).slice(0, 8) // Limit to 8 missing keywords
  
  // Calculate basic ATS score
  const totalRelevantKeywords = foundKeywords.length + missingKeywords.length
  const atsScore = totalRelevantKeywords > 0 ? Math.round((foundKeywords.length / totalRelevantKeywords) * 100) : 50
  
  // Generate mock suggestions
  const suggestions = [
    "Add more quantifiable achievements with specific numbers and percentages",
    "Include relevant technical skills mentioned in the job description",
    "Use stronger action verbs like 'implemented', 'optimized', 'developed', and 'led'",
    "Tailor your professional summary to match the job requirements",
    "Add relevant certifications or training programs if applicable",
    "Include keywords from the job posting naturally throughout your resume",
    "Highlight collaborative projects and teamwork experiences"
  ]
  
  return {
    atsScore: Math.max(atsScore, 25), // Ensure minimum score
    extractedKeywords: foundKeywords.slice(0, 10),
    missingKeywords: missingKeywords,
    suggestions: suggestions.slice(0, 6)
  }
}

export async function POST(request: NextRequest) {
  try {
    const { resume, jobDescription } = await request.json()

    if (!resume || !jobDescription) {
      return NextResponse.json(
        { error: 'Resume and job description are required' },
        { status: 400 }
      )
    }

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000))

    const analysis = mockAnalyzeResume(resume, jobDescription)

    return NextResponse.json(analysis)
  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze resume' },
      { status: 500 }
    )
  }
}
