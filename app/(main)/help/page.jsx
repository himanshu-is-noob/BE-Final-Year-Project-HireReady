"use client"
import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const faqs = [
  {
    category: "Resume Analyzer",
    items: [
      {
        q: "How does the AI Resume Analyzer work?",
        a: "Our AI scans your resume and matches it against real job descriptions using NLP. It extracts your skills, scores your ATS compatibility, and gives actionable suggestions to improve your chances of getting shortlisted."
      },
      {
        q: "What file formats are supported for resume upload?",
        a: "We currently support PDF and DOCX formats. For best results, upload a clean single-column resume without tables or graphics."
      },
      {
        q: "What is an ATS score and why does it matter?",
        a: "ATS (Applicant Tracking System) score reflects how well your resume passes automated screening tools used by companies. A score above 75% significantly increases your chances of reaching a human recruiter."
      }
    ]
  },
  {
    category: "Mock Interview",
    items: [
      {
        q: "What types of interviews can I practice?",
        a: "You can practice technical interviews (DSA, system design), HR behavioral rounds, and role-specific interviews. The AI adapts questions based on the job role you select."
      },
      {
        q: "How is my interview performance evaluated?",
        a: "After each session, you receive feedback on answer quality, confidence indicators, keyword usage, and areas to improve. A session summary is saved to your dashboard."
      },
      {
        q: "Can I practice for a specific company like Infosys or TCS?",
        a: "Yes! You can select a target company and role (e.g. Infosys DSE/SP) and the system will tailor questions based on commonly asked patterns for that company."
      }
    ]
  },
  {
    category: "Career Roadmap",
    items: [
      {
        q: "How is my career roadmap generated?",
        a: "The AI analyzes your current skills, target role, and experience level to build a step-by-step learning roadmap with resources, timelines, and milestones."
      },
      {
        q: "Can I update my roadmap as I progress?",
        a: "Absolutely. You can mark milestones as complete and regenerate updated roadmaps at any time. The AI adapts recommendations based on your progress."
      }
    ]
  },
  {
    category: "Cover Letter Generator",
    items: [
      {
        q: "Does the cover letter generator use my resume data?",
        a: "Yes. When you generate a cover letter, it pulls your skills and experience from your uploaded resume and tailors the output to the job description you paste in."
      },
      {
        q: "Can I edit the generated cover letter?",
        a: "Yes, the generated output is fully editable. You can tweak tone, length, and content before downloading or copying it."
      }
    ]
  },
  {
    category: "Account & General",
    items: [
      {
        q: "Is HireReady free to use?",
        a: "HireReady offers a free tier with limited usage. Premium features including unlimited resume scans, full mock interview sessions, and advanced roadmaps are coming soon."
      },
      {
        q: "How do I sign in?",
        a: "HireReady uses Google Sign-In for a fast, secure login. Just click 'Login with Google' on the homepage and you're in."
      },
      {
        q: "Is my data safe?",
        a: "Yes. Your resume and personal data are stored securely via Supabase with row-level security. We never share your data with third parties."
      }
    ]
  }
]

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className={`border border-white/10 rounded-xl overflow-hidden transition-all duration-200 ${open ? 'bg-white/5' : 'bg-white/[0.02] hover:bg-white/[0.04]'}`}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="text-sm md:text-base font-sm text-gray-500">{q}</span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-violet-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="px-5 pb-5 text-sm text-slate-400 leading-relaxed border-t border-white/5 pt-4">
          {a}
        </div>
      )}
    </div>
  )
}

function page() {
  const [activeCategory, setActiveCategory] = useState("All")
  const categories = ["All", ...faqs.map(f => f.category)]

  const filtered = activeCategory === "All"
    ? faqs
    : faqs.filter(f => f.category === activeCategory)

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">

      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/30 text-violet-400 text-xs font-semibold tracking-widest uppercase px-4 py-2 rounded-full mb-6">
          Help Center
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent tracking-tight mb-4">
          Frequently Asked{" "}
          <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent">
            Questions
          </span>
        </h1>
        <p className="text-slate-400 text-base max-w-xl mx-auto">
          Everything you need to know about HireReady. Can't find an answer? Reach out to us.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 justify-center mb-10">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`text-xs font-semibold px-4 py-2 rounded-full border transition-all duration-200 ${
              activeCategory === cat
                ? 'bg-violet-600 border-violet-600 text-white'
                : 'bg-white/5 border-white/10 text-slate-400 hover:border-violet-500/40 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* FAQ Sections */}
      <div className="space-y-10">
        {filtered.map(section => (
          <div key={section.category}>
            <h2 className="text-xs font-bold tracking-widest uppercase text-violet-400 mb-4 pl-1">
              {section.category}
            </h2>
            <div className="space-y-3">
              {section.items.map((item, i) => (
                <FAQItem key={i} q={item.q} a={item.a} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Contact CTA */}
      <div className="mt-16 text-center border border-white/10 rounded-2xl p-8 bg-white/[0.02]">
        <p className="text-white font-semibold text-lg mb-1">Still have questions?</p>
        <p className="text-slate-400 text-sm mb-5">We're happy to help. Reach out and we'll get back to you.</p>
        
        <a
          href="mailto:support@hireready.com"
          className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors duration-200"
        >
          Contact Support
        </a>
      </div>

    </div>
  )
}

export default page