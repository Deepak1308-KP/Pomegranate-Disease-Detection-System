const tf = require('@tensorflow/tfjs-node');
const mobilenet = require('@tensorflow-models/mobilenet');
const fs = require('fs-extra');
const path = require('path');

let model = null;

// Load MobileNet model once
const loadModel = async () => {
  if (model) return model;
  
  try {
    console.log('🔄 Loading MobileNet model for backend verification...');
    model = await mobilenet.load({
      version: 1,
      alpha: 0.5
    });
    console.log('✅ MobileNet model loaded successfully');
    return model;
  } catch (error) {
    console.error('❌ Error loading model:', error);
    throw error;
  }
};

// Initialize model on module load
loadModel().catch(err => console.error('Failed to load model:', err));

// Classify image using MobileNet
const classifyImage = async (imagePath) => {
  try {
    if (!model) {
      await loadModel();
    }

    // Load image as tensor
    const imageBuffer = fs.readFileSync(imagePath);
    const tfimage = tf.node.decodeImage(imageBuffer, 3);
    const resized = tf.image.resizeBilinear(tfimage, [224, 224]);
    const batched = resized.expandDims(0);
    
    // Classify
    const predictions = await model.classify(batched);
    
    // Cleanup tensors
    tfimage.dispose();
    resized.dispose();
    batched.dispose();

    // Check if it's a pomegranate (threshold: 5% probability)
    const pomegranateKeywords = ['pomegranate', 'pom', 'grenade', 'pomelo'];
    let isPomegranate = false;
    let maxConfidence = 0;

    predictions.forEach(pred => {
      const className = pred.className.toLowerCase();
      if (pomegranateKeywords.some(keyword => className.includes(keyword))) {
        if (pred.probability > maxConfidence) {
          maxConfidence = pred.probability;
        }
        if (pred.probability > 0.05) {
          isPomegranate = true;
        }
      }
    });

    // Also check for generic fruit indicators
    const fruitKeywords = ['fruit', 'berry'];
    if (!isPomegranate) {
      predictions.forEach(pred => {
        const className = pred.className.toLowerCase();
        const isFruit = fruitKeywords.some(keyword => className.includes(keyword));
        const isNotPlant = !className.includes('plant') && !className.includes('leaf') && 
                          !className.includes('tree') && !className.includes('flower');
        if (isFruit && isNotPlant && pred.probability > 0.15) {
          isPomegranate = true;
          if (pred.probability > maxConfidence) {
            maxConfidence = pred.probability;
          }
        }
      });
    }

    return {
      isPomegranate,
      confidence: Math.round(maxConfidence * 100),
      predictions: predictions.map(p => ({
        className: p.className,
        probability: p.probability
      }))
    };
  } catch (error) {
    console.error('Error classifying image:', error);
    throw error;
  }
};

module.exports = { classifyImage, loadModel };

