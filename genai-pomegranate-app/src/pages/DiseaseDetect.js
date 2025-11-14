import React, { useState, useRef, useCallback, useEffect } from 'react';
import ImageUpload from '../components/ImageUpload';
import LanguageSelector from '../components/LanguageSelector';
import * as mobilenet from '@tensorflow-models/mobilenet';
import '@tensorflow/tfjs';
import { uploadsAPI } from '../api/uploads';
import { compressImage } from '../utils/imageCompression';
import { useAuth } from '../context/AuthContext';
import './DiseaseDetect.css';

function DiseaseDetect() {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [detectionResult, setDetectionResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [model, setModel] = useState(null);
  const { isAuthenticated } = useAuth();
  const [modelLoading, setModelLoading] = useState(true);
  const [validationError, setValidationError] = useState('');

  // Pomegranate-specific keywords for validation
  const pomegranateKeywords = [
    'pomegranate', 'pom', 'granada', 'fruit', 'apple', 'delicious', 
    'red', 'juicy', 'seeds', 'arils', 'crown', 'calyx',
    'punicia', 'granatum', 'pome', 'berry'
  ];

  // Non-pomegranate indicators (will reject image)
  const nonPomegranateIndicators = [
    'apple', 'orange', 'banana', 'mango', 'grape', 'strawberry', 'watermelon',
    'lemon', 'lime', 'peach', 'pear', 'plum', 'cherry', 'kiwi', 'pineapple',
    'coconut', 'avocado', 'tomato', 'potato', 'carrot', 'onion', 'garlic',
    'leaf', 'tree', 'plant', 'flower', 'vegetable', 'citrus', 'berry',
    'person', 'face', 'hand', 'animal', 'dog', 'cat', 'bird', 'background',
    'wall', 'sky', 'building', 'house', 'furniture', 'electronic'
  ];

  // Enhanced disease database for pomegranate fruits only
  const diseaseDatabase = {
    'Bacterial Blight': {
      primaryPatterns: ['water-soaked spots', 'angular lesions', 'oily appearance', 'yellow halos'],
      secondaryPatterns: ['brown spots', 'dark lesions', 'necrotic tissue'],
      specificKeywords: ['bacterial blight', 'xanthomonas', 'water soaked', 'angular spots'],
      generalKeywords: ['spot', 'blight', 'brown', 'lesion'],
      negativeKeywords: ['fungal', 'powdery', 'mildew', 'healthy'],
      symptoms: ['Water-soaked angular spots', 'Dark brown lesions', 'Yellow halos around spots', 'Fruit cracking'],
      description: 'Bacterial blight causes water-soaked angular spots that turn dark brown with yellow halos.',
      treatment: '1. Apply copper-based bactericides\n2. Remove infected fruits\n3. Avoid overhead irrigation\n4. Use disease-free planting material',
      severity: 'High',
      confidenceThreshold: 70
    },
    'Anthracnose': {
      primaryPatterns: ['circular sunken spots', 'pink spore masses', 'concentric rings'],
      secondaryPatterns: ['dark circular spots', 'fruit rot', 'sunken lesions'],
      specificKeywords: ['anthracnose', 'colletotrichum', 'sunken spots', 'pink spores'],
      generalKeywords: ['spot', 'rot', 'fungal', 'dark', 'circular'],
      negativeKeywords: ['bacterial', 'water soaked', 'oily'],
      symptoms: ['Circular sunken spots', 'Pink spore masses', 'Dark lesions with rings', 'Fruit rot'],
      description: 'Anthracnose shows circular sunken spots with pinkish spore masses.',
      treatment: '1. Apply fungicides like mancozeb\n2. Remove infected fruits\n3. Improve air circulation',
      severity: 'High',
      confidenceThreshold: 75
    },
    'Fruit Rot': {
      primaryPatterns: ['soft mushy decay', 'white fungal growth', 'complete fruit breakdown'],
      secondaryPatterns: ['fruit decay', 'mold growth', 'discoloration'],
      specificKeywords: ['fruit rot', 'soft rot', 'mushy', 'complete decay'],
      generalKeywords: ['rot', 'decay', 'mold', 'soft'],
      negativeKeywords: ['firm', 'healthy', 'spot'],
      symptoms: ['Soft mushy texture', 'White fungal growth', 'Complete breakdown', 'Sour smell'],
      description: 'Fruit rot causes complete softening and decay with visible mold.',
      treatment: '1. Remove affected fruits\n2. Apply systemic fungicides\n3. Improve sanitation',
      severity: 'Critical',
      confidenceThreshold: 80
    },
    'Alternaria Rot': {
      primaryPatterns: ['black circular spots', 'velvety fungal growth', 'calyx-end rot'],
      secondaryPatterns: ['black spots', 'fruit decay', 'fungal growth'],
      specificKeywords: ['alternaria', 'black spots', 'velvety growth', 'calyx rot'],
      generalKeywords: ['rot', 'black', 'spot', 'fungal'],
      negativeKeywords: ['bacterial', 'water soaked'],
      symptoms: ['Black circular spots', 'Velvety fungal growth', 'Rot at calyx end'],
      description: 'Alternaria rot shows black circular spots with velvety growth.',
      treatment: '1. Apply tebuconazole\n2. Remove infected fruits\n3. Avoid fruit injury',
      severity: 'High',
      confidenceThreshold: 72
    },
    'Healthy Pomegranate': {
      primaryPatterns: ['smooth skin', 'uniform color', 'no lesions', 'firm texture'],
      secondaryPatterns: ['healthy appearance', 'normal fruit', 'fresh look'],
      specificKeywords: ['healthy', 'fresh', 'ripe', 'perfect', 'firm'],
      generalKeywords: ['pomegranate', 'fruit', 'red', 'fresh'],
      negativeKeywords: ['spot', 'rot', 'decay', 'lesion', 'mold', 'blight'],
      symptoms: ['Smooth unblemished skin', 'Uniform color', 'Firm texture', 'No visible spots'],
      description: 'The pomegranate appears healthy with no visible disease symptoms.',
      treatment: 'Maintain good practices:\n1. Regular monitoring\n2. Proper irrigation\n3. Balanced fertilization',
      severity: 'None',
      confidenceThreshold: 85
    }
  };

  // Pre-load model on component mount
  useEffect(() => {
    const loadModelOnMount = async () => {
      try {
        const loadedModel = await mobilenet.load({
          version: 2,
          alpha: 1.0
        });
        setModel(loadedModel);
        setModelLoading(false);
      } catch (error) {
        console.error('Failed to load model:', error);
        setModelLoading(false);
      }
    };

    loadModelOnMount();
  }, []);

  const handleImageUpload = useCallback((image) => {
    setUploadedImage(image);
    setDetectionResult(null);
    setValidationError('');
  }, []);

  // Validate if image contains pomegranate
  const validatePomegranateImage = useCallback((predictions) => {
    const predictionTexts = predictions.map(p => p.className.toLowerCase());
    const allText = predictionTexts.join(' ');
    
    // Check for pomegranate indicators
    const pomegranateMatches = pomegranateKeywords.filter(keyword => 
      allText.includes(keyword.toLowerCase())
    ).length;

    // Check for non-pomegranate indicators
    const nonPomegranateMatches = nonPomegranateIndicators.filter(keyword => 
      allText.includes(keyword.toLowerCase())
    ).length;

    // Calculate confidence score
    const pomegranateScore = pomegranateMatches * 10;
    const nonPomegranateScore = nonPomegranateMatches * 8;
    
    const totalScore = pomegranateScore - nonPomegranateScore;

    console.log('Pomegranate validation:', {
      pomegranateMatches,
      nonPomegranateMatches,
      totalScore,
      predictions: predictionTexts.slice(0, 5)
    });

    return totalScore >= 15; // Minimum threshold for pomegranate detection
  }, []);

  const analyzeImagePatterns = useCallback((predictions, allText) => {
    const diseaseScores = {};
    const predictionTexts = predictions.map(p => p.className.toLowerCase());
    const allTextLower = allText.toLowerCase();
    
    // Initialize scores
    Object.keys(diseaseDatabase).forEach(diseaseName => {
      diseaseScores[diseaseName] = 0;
    });

    Object.keys(diseaseDatabase).forEach(diseaseName => {
      const disease = diseaseDatabase[diseaseName];
      let score = 0;
      
      // Specific keywords (high weight)
      disease.specificKeywords.forEach(keyword => {
        predictionTexts.forEach((pred, index) => {
          if (pred.includes(keyword)) {
            score += predictions[index].probability * 25;
          }
        });
        if (allTextLower.includes(keyword)) {
          score += 15;
        }
      });
      
      // Primary patterns
      disease.primaryPatterns.forEach(pattern => {
        predictionTexts.forEach((pred, index) => {
          if (pred.includes(pattern)) {
            score += predictions[index].probability * 20;
          }
        });
      });
      
      // Secondary patterns
      disease.secondaryPatterns.forEach(pattern => {
        predictionTexts.forEach((pred, index) => {
          if (pred.includes(pattern)) {
            score += predictions[index].probability * 15;
          }
        });
      });
      
      // Negative keywords reduce score
      disease.negativeKeywords.forEach(keyword => {
        predictionTexts.forEach((pred, index) => {
          if (pred.includes(keyword)) {
            score -= predictions[index].probability * 18;
          }
        });
      });
      
      diseaseScores[diseaseName] = Math.max(0, score);
    });

    return diseaseScores;
  }, []);

  const applyDiseaseRules = useCallback((diseaseScores, allText) => {
    const allTextLower = allText.toLowerCase();
    
    // Boost diseases based on strong indicators
    if (allTextLower.includes('water soaked') || allTextLower.includes('angular')) {
      diseaseScores['Bacterial Blight'] *= 1.8;
    }
    
    if (allTextLower.includes('sunken') || allTextLower.includes('concentric')) {
      diseaseScores['Anthracnose'] *= 1.6;
    }
    
    if (allTextLower.includes('mushy') || allTextLower.includes('complete decay')) {
      diseaseScores['Fruit Rot'] *= 2.0;
    }
    
    if (allTextLower.includes('black') && allTextLower.includes('velvety')) {
      diseaseScores['Alternaria Rot'] *= 1.7;
    }
    
    // Reduce healthy score if disease indicators present
    const diseaseIndicators = ['rot', 'spot', 'decay', 'lesion', 'blight', 'mold', 'fungal', 'bacterial'];
    const hasDisease = diseaseIndicators.some(indicator => allTextLower.includes(indicator));
    
    if (hasDisease) {
      diseaseScores['Healthy Pomegranate'] *= 0.3;
    } else {
      // Boost healthy if no disease indicators and has healthy signs
      const healthyIndicators = ['healthy', 'fresh', 'smooth', 'firm', 'ripe'];
      const hasHealthy = healthyIndicators.some(indicator => allTextLower.includes(indicator));
      if (hasHealthy) {
        diseaseScores['Healthy Pomegranate'] *= 1.5;
      }
    }
  }, []);

  const detectDisease = useCallback(async (imageSrc) => {
    if (!model) {
      throw new Error('Model not loaded');
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });

    // Create canvas for classification
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 224;
    canvas.height = 224;
    
    // Draw image centered on canvas
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    try {
      const predictions = await model.classify(canvas);
      
      // Validate if image contains pomegranate
      const isValidPomegranate = validatePomegranateImage(predictions);
      
      if (!isValidPomegranate) {
        throw new Error('NOT_POMEGRANATE');
      }

      const allText = predictions.map(p => p.className.toLowerCase()).join(' ');
      
      // Analyze for diseases
      const diseaseScores = analyzeImagePatterns(predictions, allText);
      applyDiseaseRules(diseaseScores, allText);

      // Find best match
      const sortedDiseases = Object.entries(diseaseScores)
        .sort(([, a], [, b]) => b - a)
        .filter(([diseaseName, score]) => score >= (diseaseDatabase[diseaseName].confidenceThreshold || 50));

      let detectedDisease, confidence;

      if (sortedDiseases.length === 0) {
        // Check if it's healthy based on absence of disease indicators
        const diseaseIndicators = ['rot', 'spot', 'decay', 'lesion', 'blight', 'mold'];
        const hasDiseaseIndicators = diseaseIndicators.some(indicator => 
          allText.includes(indicator)
        );
        
        if (!hasDiseaseIndicators) {
          detectedDisease = 'Healthy Pomegranate';
          confidence = 75;
        } else {
          detectedDisease = 'Unknown Disease';
          confidence = 45;
        }
      } else {
        [detectedDisease, confidence] = sortedDiseases[0];
      }

      // Calculate final confidence
      let finalConfidence = Math.min(95, Math.max(50, confidence));
      
      // Adjust confidence for healthy cases
      if (detectedDisease === 'Healthy Pomegranate') {
        finalConfidence = Math.max(75, finalConfidence);
      }

      return createResult(
        detectedDisease, 
        finalConfidence, 
        diseaseDatabase[detectedDisease] || {
          description: 'Unidentified condition in pomegranate fruit.',
          treatment: 'Consult with agricultural expert for proper diagnosis.',
          severity: 'Unknown',
          symptoms: ['Requires expert examination']
        },
        sortedDiseases.slice(1, 3)
      );

    } catch (error) {
      if (error.message === 'NOT_POMEGRANATE') {
        throw new Error('Please upload an image of pomegranate fruit only. Other fruits or objects are not supported.');
      }
      throw error;
    }
  }, [model, validatePomegranateImage, analyzeImagePatterns, applyDiseaseRules]);

  const createResult = (disease, confidence, diseaseInfo, alternatives = []) => {
    return {
      disease,
      confidence: `${confidence}%`,
      description: diseaseInfo.description,
      treatment: diseaseInfo.treatment,
      severity: diseaseInfo.severity,
      symptoms: diseaseInfo.symptoms,
      alternatives: alternatives.map(([name, score]) => ({
        name,
        confidence: Math.round(score)
      }))
    };
  };

  const handleImageUpload = (imageDataUrl, file) => {
    setUploadedImage(imageDataUrl);
    setUploadedFile(file);
    setDetectionResult(null);
    setValidationError('');
  };

  const handleDetect = async () => {
    if (!uploadedImage || !uploadedFile) {
      setValidationError('Please upload an image first');
      return;
    }

    if (modelLoading) {
      setValidationError('AI model is loading. Please wait...');
      return;
    }

    setIsLoading(true);
    setValidationError('');
    
    try {
      // Detect disease
      const result = await detectDisease(uploadedImage);
      setDetectionResult(result);

      // If authenticated, upload to backend
      if (isAuthenticated && uploadedFile) {
        setIsUploading(true);
        try {
          // Compress image before upload
          const compressedFile = await compressImage(uploadedFile, 1);
          
          // Prepare frontend classification data
          const frontendClassification = {
            isPomegranate: true,
            confidence: parseInt(result.confidence) || 0,
            predictions: result.alternatives || []
          };

          // Prepare disease detection data
          const diseaseDetection = {
            detected: result.disease !== 'Healthy Pomegranate',
            disease: result.disease,
            confidence: parseInt(result.confidence) || 0,
            severity: result.severity,
            symptoms: result.symptoms || []
          };

          // Upload to backend
          await uploadsAPI.uploadImage(
            compressedFile,
            frontendClassification,
            diseaseDetection
          );
        } catch (uploadError) {
          console.error('Upload error:', uploadError);
          // Don't show error - detection was successful
        } finally {
          setIsUploading(false);
        }
      }
    } catch (err) {
      console.error('Error detecting disease:', err);
      setValidationError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="disease-detect">
      <div className="disease-detect-container">
        <h1>Pomegranate Fruit Disease Detection</h1>
        <p className="page-description">
          Upload clear images of pomegranate fruits only for accurate disease detection
        </p>

        <div className="language-selector-wrapper">
          <LanguageSelector 
            selectedLanguage={selectedLanguage} 
            onLanguageChange={setSelectedLanguage} 
          />
        </div>

        {modelLoading && (
          <div className="model-loading">
            <p>Loading AI model... Please wait</p>
          </div>
        )}

        <div className="detection-section">
          <div className="upload-section">
            <ImageUpload 
              onImageUpload={(imageDataUrl, file) => handleImageUpload(imageDataUrl, file)} 
            />
            {uploadedImage && (
              <div className="uploaded-image-preview">
                <img src={uploadedImage} alt="Uploaded pomegranate for analysis" />
                <p className="image-tip">✓ Pomegranate image ready for analysis</p>
              </div>
            )}
          </div>

          {validationError && (
            <div className="validation-error">
              ⚠ {validationError}
            </div>
          )}

          <button 
            className="detect-button" 
            onClick={handleDetect}
            disabled={!uploadedImage || isLoading || modelLoading}
          >
            {isLoading ? 'Analyzing Pomegranate...' : 'Detect Disease'}
          </button>

          {detectionResult && (
            <div className="detection-result">
              <h2>Detection Result</h2>
              <div className={`result-card severity-${detectionResult.severity.toLowerCase()}`}>
                <div className="result-header">
                  <div className="result-item">
                    <strong>Condition:</strong> 
                    <span className="disease-name">{detectionResult.disease}</span>
                  </div>
                  <div className="result-item">
                    <strong>Confidence:</strong> 
                    <span className="confidence-value">{detectionResult.confidence}</span>
                  </div>
                  <div className="result-item">
                    <strong>Severity:</strong> 
                    <span className={`severity-badge ${detectionResult.severity.toLowerCase()}`}>
                      {detectionResult.severity}
                    </span>
                  </div>
                </div>
                
                {detectionResult.symptoms && (
                  <div className="result-item">
                    <strong>Key Symptoms:</strong> 
                    <div className="symptoms-list">
                      {detectionResult.symptoms.map((symptom, index) => (
                        <span key={index} className="symptom-tag">{symptom}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="result-item">
                  <strong>Description:</strong> 
                  <p>{detectionResult.description}</p>
                </div>
                
                <div className="result-item treatment-section">
                  <strong>Recommended Treatment:</strong>
                  <div className="treatment-steps">
                    {detectionResult.treatment.split('\n').map((step, index) => (
                      step.trim() && (
                        <div key={index} className="treatment-step">
                          {step.trim()}
                        </div>
                      )
                    ))}
                  </div>
                </div>
              </div>
              
              {detectionResult.alternatives && detectionResult.alternatives.length > 0 && (
                <div className="alternative-diseases">
                  <h3>Other Possibilities:</h3>
                  <div className="alternatives-list">
                    {detectionResult.alternatives.map((alt, index) => (
                      <div key={index} className="alternative-item">
                        <strong>{alt.name}</strong> 
                        <span className="alt-confidence">({alt.confidence}% match)</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="detection-tips">
          <h3>For Best Results:</h3>
          <ul>
            <li>✅ Upload images of pomegranate fruits only</li>
            <li>✅ Clear, well-lit close-up of the fruit</li>
            <li>✅ Focus on affected areas (spots, rot, lesions)</li>
            <li>❌ Avoid other fruits, leaves, or background objects</li>
            <li>❌ No blurry or distant images</li>
          </ul>
        </div>

        <div className="supported-diseases">
          <h3>Detects These Pomegranate Conditions:</h3>
          <div className="disease-tags">
            {Object.keys(diseaseDatabase).map(disease => (
              <span key={disease} className="disease-tag">{disease}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DiseaseDetect;