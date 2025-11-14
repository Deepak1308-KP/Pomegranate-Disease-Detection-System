import React, { useRef, useState, useEffect } from 'react';
import * as mobilenet from '@tensorflow-models/mobilenet';
import '@tensorflow/tfjs';
import { compressImage } from '../utils/imageCompression';
import './ImageUpload.css';

function ImageUpload({ onImageUpload, onUploadComplete }) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [model, setModel] = useState(null);
  const [error, setError] = useState(null);
  const [isLoadingModel, setIsLoadingModel] = useState(false);
  const [modelLoadProgress, setModelLoadProgress] = useState(0);

  // Store loading promise to handle concurrent requests
  const loadingPromiseRef = useRef(null);

  // Lazy load MobileNet model - only load when first image is uploaded
  const loadModel = async () => {
    // If model is already loaded, return it
    if (model) return model;
    
    // If model is currently loading, return the existing promise
    if (loadingPromiseRef.current) {
      return loadingPromiseRef.current;
    }

    // Start loading
    setIsLoadingModel(true);
    setModelLoadProgress(10);
    
    // Create and store the loading promise
    loadingPromiseRef.current = (async () => {
      try {
        // Use MobileNet v1 which is smaller and faster (4MB vs 16MB)
        // This loads much faster than the default v2
        setModelLoadProgress(20);
        
        // Simulate progress updates during loading
        const progressInterval = setInterval(() => {
          setModelLoadProgress(prev => {
            if (prev < 80) return prev + 5;
            return prev;
          });
        }, 200);
        
        // Use MobileNet v1 with alpha 0.5 for faster inference (smaller model)
        // This is much faster while still maintaining good accuracy
        const loadedModel = await mobilenet.load({
          version: 1,
          alpha: 0.5  // Smaller model = faster inference
        });
        
        clearInterval(progressInterval);
        setModelLoadProgress(100);
        
        // Small delay to show completion
        await new Promise(resolve => setTimeout(resolve, 200));
        
        setModel(loadedModel);
        setIsLoadingModel(false);
        loadingPromiseRef.current = null; // Clear the promise
        return loadedModel;
      } catch (err) {
        console.error('Error loading model:', err);
        setError('Failed to load image classification model. Please refresh the page.');
        setIsLoadingModel(false);
        loadingPromiseRef.current = null; // Clear the promise on error
        throw err;
      }
    })();

    return loadingPromiseRef.current;
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  // Helper function to resize image for faster processing
  const resizeImage = (img, maxSize = 224) => {
    const canvas = document.createElement('canvas');
    let width = img.width;
    let height = img.height;

    // Calculate new dimensions maintaining aspect ratio
    if (width > height) {
      if (width > maxSize) {
        height = (height * maxSize) / width;
        width = maxSize;
      }
    } else {
      if (height > maxSize) {
        width = (width * maxSize) / height;
        height = maxSize;
      }
    }

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    return canvas;
  };

  const validatePomegranate = async (imageElement, modelToUse = null) => {
    const modelInstance = modelToUse || model;
    
    if (!modelInstance) {
      // If model is not loaded yet, reject to ensure validation
      return false;
    }

    try {
      // Resize image for faster processing (MobileNet expects 224x224 anyway)
      const resizedCanvas = resizeImage(imageElement, 224);
      
      // Classify with resized image - much faster!
      const predictions = await modelInstance.classify(resizedCanvas);
      
      // Get top 5 predictions for better accuracy (especially for diseased fruits)
      const topPredictions = predictions.slice(0, 5);
      
      // Keywords that strongly indicate pomegranate
      const pomegranateKeywords = [
        'pomegranate',
        'pom',
        'grenade',
        'pomelo', // Sometimes confused with pomegranate
        'pomme' // French for apple, but might match
      ];

      // Keywords for other fruits that should be rejected
      const otherFruitKeywords = [
        'apple', 'banana', 'orange', 'grape', 'strawberry', 
        'mango', 'pineapple', 'watermelon', 'kiwi', 'peach',
        'pear', 'cherry', 'lemon', 'lime', 'avocado', 'tomato',
        'cucumber', 'carrot', 'potato', 'onion', 'pepper'
      ];

      // Keywords for non-fruit items that should be rejected
      const nonFruitKeywords = [
        'leaf', 'plant', 'tree', 'flower', 'vegetable', 'vegetables',
        'person', 'dog', 'cat', 'bird', 'car', 'building', 'furniture'
      ];

      // More lenient validation for diseased pomegranates
      // Check all predictions for better accuracy
      
      // First, check for clear rejections (high confidence other fruits or non-fruits)
      const hasHighConfidenceOtherFruit = topPredictions.some(pred => {
        const className = pred.className.toLowerCase();
        return otherFruitKeywords.some(keyword => className.includes(keyword)) && pred.probability > 0.4;
      });

      const hasHighConfidenceNonFruit = topPredictions.some(pred => {
        const className = pred.className.toLowerCase();
        return nonFruitKeywords.some(keyword => className.includes(keyword)) && pred.probability > 0.5;
      });

      // Only reject if we're VERY sure it's not a pomegranate
      if (hasHighConfidenceOtherFruit || hasHighConfidenceNonFruit) {
        // But first, double-check if it might still be a pomegranate
        const mightBePomegranate = topPredictions.some(pred => {
          const className = pred.className.toLowerCase();
          return pomegranateKeywords.some(keyword => className.includes(keyword)) && pred.probability > 0.03;
        });
        if (!mightBePomegranate) {
          return false;
        }
      }

      // Check for pomegranate in any of the predictions (very lenient threshold)
      const hasPomegranate = topPredictions.some(pred => {
        const className = pred.className.toLowerCase();
        return pomegranateKeywords.some(keyword => className.includes(keyword)) && pred.probability > 0.02;
      });

      if (hasPomegranate) {
        return true;
      }

      // More lenient fallback: accept if it looks like a fruit/berry and not clearly something else
      // This helps with diseased pomegranates that might not be recognized
      const fruitKeywords = ['fruit', 'berry', 'round', 'sphere', 'ball'];
      const isGenericFruit = topPredictions.some(pred => {
        const className = pred.className.toLowerCase();
        const isFruit = fruitKeywords.some(keyword => className.includes(keyword));
        const isNotPlant = !className.includes('plant') && !className.includes('leaf') && 
                          !className.includes('tree') && !className.includes('flower') &&
                          !className.includes('vegetable');
        const isNotPerson = !className.includes('person') && !className.includes('face') && 
                           !className.includes('human');
        const isNotAnimal = !className.includes('dog') && !className.includes('cat') && 
                           !className.includes('bird');
        return isFruit && isNotPlant && isNotPerson && isNotAnimal && pred.probability > 0.1;
      });

      // Check if it's clearly another specific fruit (with medium confidence)
      const isClearOtherFruit = topPredictions.some(pred => {
        const className = pred.className.toLowerCase();
        return otherFruitKeywords.some(keyword => className.includes(keyword)) && pred.probability > 0.3;
      });

      // Accept if it looks like a generic fruit and not clearly another specific fruit
      // This is more lenient to catch diseased pomegranates
      if (isGenericFruit && !isClearOtherFruit) {
        return true;
      }

      // Last resort: if no clear classification but it's not clearly wrong, be lenient
      // This helps with edge cases like diseased fruits
      const topPred = topPredictions[0];
      if (topPred && topPred.probability < 0.3) {
        // Low confidence predictions - might be diseased/unusual pomegranate
        // Accept if it's not clearly wrong
        const isClearlyWrong = topPredictions.some(pred => {
          const className = pred.className.toLowerCase();
          return (otherFruitKeywords.some(keyword => className.includes(keyword)) && pred.probability > 0.25) ||
                 (nonFruitKeywords.some(keyword => className.includes(keyword)) && pred.probability > 0.3);
        });
        return !isClearlyWrong;
      }

      return false;
    } catch (err) {
      console.error('Error validating image:', err);
      // On error, reject the image to be safe
      return false;
    }
  };

  const handleFile = async (file) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    setIsValidating(true);
    setError(null);

    try {
      // Compress image first
      const compressedFile = await compressImage(file, 1);
      
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const imageDataUrl = e.target.result;
          
          // Create an image element to validate
          const img = new Image();
          img.src = imageDataUrl;
          
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          });

          // Load model if not already loaded (lazy loading)
          let currentModel = model;
          if (!currentModel) {
            currentModel = await loadModel();
          }

          // Validate if it's a pomegranate fruit (using optimized validation)
          const isValid = await validatePomegranate(img, currentModel);
          
          if (isValid) {
            onImageUpload(imageDataUrl, compressedFile);
            if (onUploadComplete) {
              onUploadComplete({ success: true, file: compressedFile });
            }
            setError(null);
          } else {
            setError('Please upload an image of a pomegranate fruit only. The uploaded image does not appear to be a pomegranate.');
            // Clear the file input
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
            }
          }
        } catch (err) {
          console.error('Error processing image:', err);
          setError('Error processing image. Please try again.');
        } finally {
          setIsValidating(false);
        }
      };
      
      reader.onerror = () => {
        setError('Error reading file. Please try again.');
        setIsValidating(false);
      };
      
      reader.readAsDataURL(compressedFile);
    } catch (err) {
      console.error('Error compressing image:', err);
      // Fallback to original file if compression fails
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const imageDataUrl = e.target.result;
          
          // Create an image element to validate
          const img = new Image();
          img.src = imageDataUrl;
          
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          });

          // Load model if not already loaded (lazy loading)
          let currentModel = model;
          if (!currentModel) {
            currentModel = await loadModel();
          }

          // Validate if it's a pomegranate fruit (using optimized validation)
          const isValid = await validatePomegranate(img, currentModel);
          
          if (isValid) {
            onImageUpload(imageDataUrl, file);
            if (onUploadComplete) {
              onUploadComplete({ success: true, file });
            }
            setError(null);
          } else {
            setError('Please upload an image of a pomegranate fruit only. The uploaded image does not appear to be a pomegranate.');
            // Clear the file input
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
            }
          }
        } catch (err) {
          console.error('Error processing image:', err);
          setError('Error processing image. Please try again.');
        } finally {
          setIsValidating(false);
        }
      };
      
      reader.onerror = () => {
        setError('Error reading file. Please try again.');
        setIsValidating(false);
      };
      
      reader.readAsDataURL(file);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="image-upload">
      <div
        className={`upload-area ${dragActive ? 'drag-active' : ''} ${isValidating ? 'validating' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="file-input"
          disabled={isValidating}
        />
        <div className="upload-content">
          {isLoadingModel ? (
            <>
              <div className="upload-icon">⏳</div>
              <p className="upload-text">Loading validator...</p>
              <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${modelLoadProgress}%` }}></div>
              </div>
              <p className="upload-hint">This will only take a moment...</p>
            </>
          ) : isValidating ? (
            <>
              <div className="upload-icon">🔍</div>
              <p className="upload-text">Validating image...</p>
              <div className="progress-bar-container">
                <div className="progress-bar validating-bar" style={{ width: '70%' }}></div>
              </div>
              <p className="upload-hint">Analyzing image content</p>
            </>
          ) : (
            <>
              <div className="upload-icon">📷</div>
              <p className="upload-text">
                Drag and drop a pomegranate fruit image here, or click to select
              </p>
              <p className="upload-hint">Supports: JPG, PNG, GIF | Only pomegranate fruit images accepted</p>
              <button className="upload-button" onClick={onButtonClick} disabled={isValidating}>
                Choose File
              </button>
            </>
          )}
        </div>
      </div>
      {error && (
        <div className="upload-error">
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}

export default ImageUpload;



