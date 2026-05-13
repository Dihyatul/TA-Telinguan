import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { questions } from "./Question";
import Grammar from "./Grammar";
import Listening from "./Listening";
import Reading from "./Reading";

const Test = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const navigate = useNavigate();

  const currentQuestion = questions[currentIndex];

  const isLastQuestion = currentIndex === questions.length - 1;

  const handleSubmit = async () => {
    try {
      // 👉 contoh kirim ke backend (optional dulu)
      // await fetch("/api/submit", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ answers }),
      // });

      console.log("Test selesai, redirect ke hasil");

      // ✅ pindah ke halaman hasil
      navigate("/Hasil");

    } catch (err) {
      console.error(err);
    }
  };

  const handleNext = () => {
    if (!isLastQuestion) {
      setCurrentIndex(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const renderQuestion = () => {
    if (!currentQuestion) return <p>Loading...</p>;

    switch (currentQuestion.type) {
      case "grammar":
        return (
          <Grammar
            data={currentQuestion}
            onNext={handleNext}
            isLast={isLastQuestion}
          />
        );
      case "listening":
        return (
          <Listening
            data={currentQuestion}
            onNext={handleNext}
            isLast={isLastQuestion}
          />
        );
      case "reading":
        return (
          <Reading
            data={currentQuestion}
            onNext={handleNext}
            isLast={isLastQuestion}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white">

      {/* Background */}
      <div className="absolute -top-72 w-[150%] h-175 rounded-[50%] bg-linear-to-br from-[#871117] to-[#ED1E28]" />

      <div className="relative z-10 w-full flex justify-center">

        {/* CARD WRAPPER */}
        <div className="w-[90vw] max-w-291.25 aspect-1165/619 bg-linear-to-r from-[#ED1E28] to-[#871117] p-1.5 rounded-3xl">

          {/* INNER CARD */}
          <div className="relative bg-white rounded-3xl h-full w-full p-14 text-center shadow-xl flex flex-col justify-center items-center">

            {/* NOMOR SOAL */}
            <div className="absolute top-6 left-6 w-12 h-12 bg-gray-200 shadow-md rounded-full flex items-center justify-center font-bold text-red-700">
              {currentIndex + 1}
            </div>

            {/* HEADER: QUESTION + PROGRESS */}
            <div className="w-full mb-8 mt-8">

              <p className="text-left text-gray-600 font-medium mb-2">
                Question {currentIndex + 1} of {questions.length}
              </p>

              {/* PROGRESS BAR */}
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-600 transition-all duration-300"
                  style={{
                    width: `${((currentIndex + 1) / questions.length) * 100}%`
                  }}
                />
              </div>

            </div>

            {renderQuestion()}

          </div>

        </div>

      </div>
    </div>
  );
};

export default Test;