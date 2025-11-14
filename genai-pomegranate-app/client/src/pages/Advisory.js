import React, { useState } from 'react';
import QueryInput from '../components/QueryInput';
import AdvisoryOutput from '../components/AdvisoryOutput';
import LanguageSelector from '../components/LanguageSelector';
import './Advisory.css';

function Advisory() {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [query, setQuery] = useState('');
  const [advisoryResult, setAdvisoryResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleQuerySubmit = async (queryText) => {
    if (!queryText.trim()) {
      alert('Please enter a query');
      return;
    }

    setIsLoading(true);
    setQuery(queryText);
    
    // Simulate API call
    setTimeout(() => {
      setAdvisoryResult({
        query: queryText,
        answer: `Based on your query about "${queryText}", here are some expert recommendations for pomegranate farming:

1. **Soil Management**: Ensure well-drained soil with pH between 5.5-7.5. Add organic compost regularly.

2. **Watering**: Pomegranate trees need deep watering once a week during growing season. Avoid waterlogging.

3. **Fertilization**: Apply balanced NPK fertilizer (10:10:10) during spring and early summer.

4. **Pruning**: Prune during dormant season to maintain tree shape and remove dead branches.

5. **Pest Control**: Monitor for common pests like aphids and scale insects. Use organic pesticides when needed.

6. **Harvesting**: Harvest when fruits are fully colored and make a metallic sound when tapped.`,
        timestamp: new Date().toLocaleString()
      });
      setIsLoading(false);
    }, 2000);
  };

  return (
    <div className="advisory">
      <div className="advisory-container">
        <h1>Expert Advisory</h1>
        <p className="page-description">
          Ask questions about pomegranate farming and get AI-powered expert advice
        </p>

        <div className="language-selector-wrapper">
          <LanguageSelector 
            selectedLanguage={selectedLanguage} 
            onLanguageChange={setSelectedLanguage} 
          />
        </div>

        <div className="advisory-section">
          <QueryInput onSubmit={handleQuerySubmit} isLoading={isLoading} />
          
          {advisoryResult && (
            <AdvisoryOutput result={advisoryResult} />
          )}
        </div>
      </div>
    </div>
  );
}

export default Advisory;


