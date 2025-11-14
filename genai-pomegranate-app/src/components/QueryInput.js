import React, { useState } from 'react';
import './QueryInput.css';

function QueryInput({ onSubmit, isLoading }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSubmit(query);
      setQuery('');
    }
  };

  return (
    <div className="query-input">
      <form onSubmit={handleSubmit} className="query-form">
        <div className="query-input-wrapper">
          <textarea
            className="query-textarea"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a question about pomegranate farming... (e.g., How to prevent diseases? What is the best fertilizer?)"
            rows="4"
            disabled={isLoading}
          />
        </div>
        <button 
          type="submit" 
          className="query-submit-button"
          disabled={isLoading || !query.trim()}
        >
          {isLoading ? 'Processing...' : 'Get Advisory'}
        </button>
      </form>
    </div>
  );
}

export default QueryInput;


