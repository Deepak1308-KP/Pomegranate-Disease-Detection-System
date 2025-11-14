import React from 'react';
import './AdvisoryOutput.css';

function AdvisoryOutput({ result }) {
  if (!result) return null;

  return (
    <div className="advisory-output">
      <div className="advisory-header">
        <h2>Expert Advisory</h2>
        <span className="advisory-timestamp">{result.timestamp}</span>
      </div>
      
      <div className="advisory-query">
        <strong>Your Query:</strong> {result.query}
      </div>

      <div className="advisory-answer">
        <h3>Answer:</h3>
        <div className="answer-content" dangerouslySetInnerHTML={{ __html: result.answer.replace(/\n/g, '<br />') }} />
      </div>
    </div>
  );
}

export default AdvisoryOutput;

