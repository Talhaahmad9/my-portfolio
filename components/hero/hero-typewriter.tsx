"use client";

import { useState, useEffect } from "react";
import { typography } from "@/lib/typography";

interface HeroTypewriterProps {
  strings: string[];
}

export default function HeroTypewriter({ strings }: HeroTypewriterProps) {
  // Starts full, so the server sends the first role.
  const [text, setText] = useState(strings[0] ?? "");
  const [stringIndex, setStringIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);

  // Typewriter logic
  useEffect(() => {
    let timeout: NodeJS.Timeout;

    const currentString = strings[stringIndex] ?? "";

    if (!isDeleting && text === currentString) {
      // Pause after typing fully
      timeout = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && text === "") {
      // Pause before typing next
      timeout = setTimeout(() => {
        setIsDeleting(false);
        setStringIndex((prev) => (prev + 1) % strings.length);
      }, 400);
    } else {
      // Typing or erasing
      const delay = isDeleting ? 35 : 60;
      timeout = setTimeout(() => {
        setText((prev) =>
          isDeleting
            ? currentString.substring(0, prev.length - 1)
            : currentString.substring(0, prev.length + 1)
        );
      }, delay);
    }

    return () => clearTimeout(timeout);
  }, [text, isDeleting, stringIndex, strings]);

  // Blinking cursor logic
  useEffect(() => {
    const interval = setInterval(() => {
      setCursorVisible((v) => !v);
    }, 530);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="flex flex-col items-start text-left"
    >
      <p className={`mb-3 ${typography.heroKicker}`}>
        Hi, my name is
      </p>
      
      <h1 className={typography.heroName}>
        Talha Ahmad.
      </h1>

      <h2 className={`mt-3 ${typography.heroRole}`}>
        {text}
        <span
          className={`text-orangeWeb transition-opacity duration-75 ${
            cursorVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          |
        </span>
      </h2>
    </div>
  );
}
