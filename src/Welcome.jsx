import React from "react";
import { X } from "lucide-react";

export default function Welcome({dismiss}) {
  return <aside className="hola" aria-label="Welcome">
    <svg viewBox="0 0 120 125" role="img" aria-label="Chef greeting you with folded hands in namaste">
      <circle cx="60" cy="71" r="51" fill="#ffd49c"/>
      <path fill="#ba642f" d="M9 29l2 7 6 2-6 2-2 7-2-7-6-2 6-2zm99 32 3 8 7 2-7 3-3 8-2-8-7-3 7-2z"/>
      <g stroke="#583426" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#fffdf6" d="M19 125q0-39 26-40h30q26 1 26 40"/>
        <path fill="#dc643e" d="M42 82l18 9 18-9-3 15-15 10-15-10z"/>
        <g className="chefHead">
          <path fill="#36261f" d="M26 61Q17 24 60 22T94 61"/>
          <path fill="#d98c58" d="M32 57c-15-8-14 13 1 13m55-13c15-8 14 13-1 13"/>
          <rect x="30" y="33" width="60" height="56" rx="26" fill="#edaa74"/>
          <path fill="white" d="M30 45l-1-12C5 20 30 2 43 13 49-2 72-1 78 13 97 1 112 25 91 33l-1 12Q60 39 30 45Z"/>
          <path stroke="#ddcbbc" fill="none" d="M33 36q27-5 54 0M47 29l-2-6m27 6 2-6"/>
          <path fill="none" strokeWidth="3" d="M39 59q5-6 11 0m20 0q5-6 11 0"/>
          <path stroke="#cf5532" strokeWidth="4" d="M60 49v5"/>
          <path stroke="#eb865b" strokeWidth="5" d="M38 66h5m34 0h5"/>
          <path fill="#382420" d="M60 66q-4-3-10 2t-10 0q4 11 20 2 16 9 20-2-4 4-10 0t-10-2"/>
          <path fill="#fff" d="M52 75q8 3 16 0-8 12-16 0Z"/>
        </g>
        {[1,-1].map(side=><g key={side} transform={side===1?"":"translate(120 0) scale(-1 1)"}>
          <path fill="#edaa74" d="M60 89q-2-6-5 0l-5 12-8 7 9 10q9-6 9-13Z"/>
          <path fill="#fffdf6" d="M25 105q-7 9 1 16t26-4l-10-12-9 6"/>
          <path stroke="#2d6754" strokeWidth="4" d="M40 108l9 10"/>
        </g>)}
      </g>
    </svg>
    <div role="status"><strong>Hola!</strong><br/>Welcome to Eat To Fit Cafe</div>
    <button onClick={dismiss} aria-label="Dismiss welcome"><X size={17}/></button>
  </aside>
}
