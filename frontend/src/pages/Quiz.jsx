import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Trophy, ArrowLeft, RotateCcw } from 'lucide-react'
import './Quiz.css'

function Quiz() {
  const navigate = useNavigate()

  const questions = [
    {
      question: 'In which Indian city is the Taj Mahal located?',
      options: ['Delhi', 'Agra', 'Jaipur', 'Mumbai'],
      answer: 'Agra'
    },
    {
      question: 'Kathakali is a traditional dance form of which state?',
      options: ['Tamil Nadu', 'Karnataka', 'Kerala', 'Punjab'],
      answer: 'Kerala'
    },
    {
      question: 'Hampi is located in which Indian state?',
      options: ['Kerala', 'Karnataka', 'Gujarat', 'Bihar'],
      answer: 'Karnataka'
    },
    {
      question: 'Which festival is famously celebrated in West Bengal?',
      options: ['Durga Puja', 'Onam', 'Pongal', 'Baisakhi'],
      answer: 'Durga Puja'
    },
    {
      question: 'The Konark Sun Temple is located in which state?',
      options: ['Odisha', 'Rajasthan', 'Maharashtra', 'Assam'],
      answer: 'Odisha'
    }
  ]

  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const handleAnswer = (option) => {
    if (submitted) return

    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion]: option
    })
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const calculateScore = () => {
    return questions.filter(
      (question, index) =>
        selectedAnswers[index] === question.answer
    ).length
  }

  // SAVE QUIZ RESULT TO MONGODB
  const handleSubmitQuiz = async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    try {
      setSaving(true)
      setSaveError('')

      await axios.post(
        'https://heritage-learning-hub-eu21.onrender.com/api/quiz',
        {
          score: calculateScore(),
          totalQuestions: questions.length
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setSubmitted(true)
    } catch (error) {
      console.error('Quiz result save failed:', error)

      setSaveError(
        error.response?.data?.message ||
        'Could not save your quiz result. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const restartQuiz = () => {
    setCurrentQuestion(0)
    setSelectedAnswers({})
    setSubmitted(false)
    setSaving(false)
    setSaveError('')
  }

  const question = questions[currentQuestion]

  return (
    <div className="quiz-page">
      <div className="quiz-container">

        <Link to="/student-dashboard" className="quiz-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {!submitted ? (
          <>
            <div className="quiz-heading">
              <span>TEST YOUR KNOWLEDGE</span>
              <h1>Indian Heritage Quiz</h1>
              <p>Explore how much you know about India's heritage.</p>
            </div>

            <div className="quiz-card">
              <div className="quiz-progress-info">
                <span>
                  Question {currentQuestion + 1} of {questions.length}
                </span>
                <span>
                  {Math.round(
                    ((currentQuestion + 1) / questions.length) * 100
                  )}%
                </span>
              </div>

              <div className="quiz-progress-bar">
                <div
                  className="quiz-progress-fill"
                  style={{
                    width: `${((currentQuestion + 1) / questions.length) * 100}%`
                  }}
                ></div>
              </div>

              <h2>{question.question}</h2>

              <div className="quiz-options">
                {question.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={
                      selectedAnswers[currentQuestion] === option
                        ? 'quiz-option selected'
                        : 'quiz-option'
                    }
                    onClick={() => handleAnswer(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>

              {saveError && (
                <p role="alert" className="quiz-save-error">
                  {saveError}
                </p>
              )}

              <div className="quiz-navigation">
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={currentQuestion === 0 || saving}
                  className="quiz-nav-btn"
                >
                  Previous
                </button>

                {currentQuestion === questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={
                      Object.keys(selectedAnswers).length !== questions.length ||
                      saving
                    }
                    className="quiz-submit-btn"
                  >
                    {saving ? 'Saving Result...' : 'Submit Quiz'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={!selectedAnswers[currentQuestion] || saving}
                    className="quiz-nav-btn next-btn"
                  >
                    Next Question
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="quiz-result">
            <Trophy size={65} />

            <h1>Quiz Completed!</h1>

            <h2>
              Your Score: {calculateScore()} / {questions.length}
            </h2>

            <p>
              {calculateScore() === questions.length
                ? 'Excellent! You are a Heritage Champion!'
                : 'Good effort! Keep learning about Indian heritage.'}
            </p>

            <div className="quiz-review">
              {questions.map((item, index) => (
                <div key={index}>
                  <h4>{index + 1}. {item.question}</h4>
                  <p>Your answer: {selectedAnswers[index]}</p>
                  <p>Correct answer: {item.answer}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={restartQuiz}
              className="quiz-submit-btn"
            >
              <RotateCcw size={17} />
              Try Again
            </button>

            <Link to="/student-dashboard" className="quiz-dashboard-link">
              Back to Dashboard
            </Link>
          </div>
        )}

      </div>
    </div>
  )
}

export default Quiz