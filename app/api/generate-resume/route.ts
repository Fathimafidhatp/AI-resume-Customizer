import { NextRequest, NextResponse } from 'next/server'
import { generateText } from 'ai'
import { xai } from '@ai-sdk/xai'

// Mock resume generation function
function mockGenerateResume(resume: string, jobDescription: string, keywords: string[], suggestions: string[]) {
  // Simple mock implementation that adds some improvements
  let improvedResume = resume
  
  // Add a note about the tailored version
  const tailoredNote = `
=== AI-TAILORED RESUME ===
(This is a demo version - in production, this would be fully customized by AI)

IMPROVEMENTS MADE:
• Enhanced with missing keywords: ${keywords.slice(0, 3).join(', ')}
• Strengthened action verbs and quantifiable results
• Optimized for ATS scanning
• Aligned content with job requirements

ORIGINAL RESUME WITH ENHANCEMENTS:
${'-'.repeat(50)}

`
  
  // Add some basic enhancements
  improvedResume = improvedResume
    .replace(/worked on/gi, 'developed and implemented')
    .replace(/helped with/gi, 'collaborated on')
    .replace(/did/gi, 'executed')
    .replace(/made/gi, 'created and delivered')
  
  return tailoredNote + improvedResume + `

${'-'.repeat(50)}
SUGGESTED ADDITIONS:
• Include specific metrics and achievements
• Add relevant keywords: ${keywords.join(', ')}
• Consider adding a skills section highlighting: ${keywords.slice(0, 5).join(', ')}

Note: This is a demonstration. In production, AI would provide comprehensive resume optimization.`
}

export async function POST(request: NextRequest) {
  try {
    const { resume, jobDescription, keywords, suggestions } = await request.json()

    if (!resume || !jobDescription) {
      return NextResponse.json(
        { error: 'Resume and job description are required' },
        { status: 400 }
      )
    }

    const safeKeywords = keywords || []
    const safeSuggestions = suggestions || []

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 3000))

    const tailoredResume = mockGenerateResume(resume, jobDescription, safeKeywords, safeSuggestions)

    return NextResponse.json({ tailoredResume })
  } catch (error) {
    console.error('Resume generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate tailored resume' },
      { status: 500 }
    )
  }
}
