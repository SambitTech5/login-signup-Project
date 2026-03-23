// src/components/VoiceInputButton.jsx
import React, { useRef, useState } from "react";

export default function VoiceInputButton({
  onResult,
  mode = "word", // "word" | "character" | "digit"
  label = "Voice Input",
  lang = "en-IN",
  className = "",
}) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const speechToCharacters = (text) => {
    if (!text) return "";

    const tokenMap = {
      at: "@",
      dot: ".",
      period: ".",
      underscore: "_",
      dash: "-",
      hyphen: "-",
      plus: "+",
      space: "",
      zero: "0",
      one: "1",
      two: "2",
      three: "3",
      four: "4",
      five: "5",
      six: "6",
      seven: "7",
      eight: "8",
      nine: "9",
    };

    return text
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .map((token) => tokenMap[token] ?? token)
      .join("")
      .replace(/,/g, "")
      .replace(/\s+/g, "");
  };

  const speechToDigits = (text) => {
    if (!text) return "";

    const tokenMap = {
      zero: "0",
      one: "1",
      two: "2",
      three: "3",
      four: "4",
      five: "5",
      six: "6",
      seven: "7",
      eight: "8",
      nine: "9",
      oh: "0",
      o: "0",
    };

    return text
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .map((token) => tokenMap[token] ?? token)
      .join("")
      .replace(/\D/g, "");
  };

  const processTranscript = (transcript) => {
    if (!transcript) return "";

    if (mode === "character") {
      return speechToCharacters(transcript);
    }

    if (mode === "digit") {
      return speechToDigits(transcript);
    }

    return transcript.trim();
  };

  const stopListening = () => {
    try {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    } catch (error) {
      console.error("Stop recognition error:", error);
    } finally {
      setListening(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      setListening(true);
      recognition.start();

      recognition.onresult = (event) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || "";
        const finalValue = processTranscript(transcript);
        onResult(finalValue);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event?.error);
        setListening(false);

        if (event?.error === "not-allowed") {
          alert("Microphone permission denied. Please allow microphone access.");
        } else if (event?.error === "no-speech") {
          alert("No speech detected. Please try again.");
        } else {
          alert("Voice recognition failed. Please try again.");
        }
      };

      recognition.onend = () => {
        setListening(false);
      };
    } catch (error) {
      console.error("Speech recognition start error:", error);
      setListening(false);
      alert("Unable to start voice input.");
    }
  };

  const handleClick = () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`voice-btn ${listening ? "listening" : ""} ${className}`.trim()}
      aria-label={label}
      title={label}
    >
      {listening ? "Listening..." : `🎤 ${label}`}
    </button>
  );
}