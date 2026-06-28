import React from 'react'

function page() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      
      {/* Badge */}
      <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/30 text-violet-400 text-xs font-semibold tracking-widest uppercase px-4 py-2 rounded-full mb-8">
        <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-pulse"></span>
        Premium Features
      </div>

      {/* Heading */}
      <h1 className="text-5xl md:text-6xl font-extrabold text-gray-300 tracking-tight mb-4">
        Coming{" "}
        <span className="text-5xl md:text-6xl font-extrabold text-gray-300 tracking-tight mb-4 bg-clip-text">
          Soon
        </span>
      </h1>

      {/* Subtext */}
      <p className="text-slate-400 text-base md:text-lg max-w-md leading-relaxed">
        We're working hard to bring you something amazing. Stay tuned — exciting features are on their way.
      </p>

    </div>
  )
}

export default page