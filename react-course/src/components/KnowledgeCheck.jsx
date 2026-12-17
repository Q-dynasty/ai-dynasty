import { useState } from "react";

export default function KnowledgeCheck({ week, guide, saved, onSave }) {
  const questions = guide.questions;
  const [answers, setAnswers] = useState(saved || []);
  const [submitted, setSubmitted] = useState(Boolean(saved));
  const score = questions.filter((q, i) => answers[i] === q[2]).length;
  return (
    <section className="card knowledge-check">
      <span className="eyebrow">CHECK YOUR UNDERSTANDING</span>
      <h3>两题自测，检查理解</h3>
      <p className="muted-text">
        这是学习反馈。答错后可看解析、回到课程复习，再重新尝试。
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
          onSave(answers);
        }}
      >
        {questions.map(([question, options, correct, explanation], i) => (
          <fieldset key={question}>
            <legend>
              {i + 1}. {question}
            </legend>
            {options.map((option, j) => (
              <label
                key={option}
                className={`quiz-option ${submitted && j === correct ? "correct" : ""}`}
              >
                <input
                  type="radio"
                  name={`q-${i}`}
                  required
                  checked={answers[i] === j}
                  disabled={submitted}
                  onChange={() =>
                    setAnswers((previous) => {
                      const next = [...previous];
                      next[i] = j;
                      return next;
                    })
                  }
                />
                {option}
              </label>
            ))}
            {submitted && (
              <p className="quiz-explanation">
                {answers[i] === correct ? "✓ 回答正确" : "再想一想"} ·{" "}
                {explanation}
              </p>
            )}
          </fieldset>
        ))}
        <div className="action-row">
          {submitted ? (
            <>
              <span role="status">
                本次答对 {score}/{questions.length} 题，结果已记录。
              </span>
              <button
                type="button"
                className="ghost-button"
                onClick={() => {
                  setSubmitted(false);
                  setAnswers([]);
                }}
              >
                重新自测
              </button>
            </>
          ) : (
            <button className="primary-button" type="submit">
              查看结果与解析
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
