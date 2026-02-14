const axios = require('axios');

class OllamaClient {
  constructor(baseURL = 'http://localhost:11434') {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 60000, // 60 seconds
    });
  }

  /**
   * Test connection to Ollama
   */
  async ping() {
    try {
      await this.client.get('/');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * List all installed models
   */
  async listModels() {
    try {
      const response = await this.client.get('/api/tags');
      return response.data.models || [];
    } catch (error) {
      throw new Error(`Failed to list models: ${error.message}`);
    }
  }

  /**
   * Pull a model with progress callback
   */
  async pullModel(modelName, onProgress) {
    try {
      const response = await this.client.post(
        '/api/pull',
        { name: modelName },
        { responseType: 'stream' }
      );

      return new Promise((resolve, reject) => {
        let buffer = '';

        response.data.on('data', (chunk) => {
          buffer += chunk.toString();
          const lines = buffer.split('\n');
          buffer = lines.pop(); // Keep incomplete line

          lines.forEach((line) => {
            if (line.trim()) {
              try {
                const data = JSON.parse(line);
                if (onProgress && data.total && data.completed) {
                  onProgress({
                    percent: Math.round((data.completed / data.total) * 100),
                    completed: data.completed,
                    total: data.total,
                    status: data.status,
                  });
                }
              } catch (e) {
                // Ignore parsing errors
              }
            }
          });
        });

        response.data.on('end', () => resolve());
        response.data.on('error', reject);
      });
    } catch (error) {
      throw new Error(`Failed to pull model: ${error.message}`);
    }
  }

  /**
   * Delete a model
   */
  async deleteModel(modelName) {
    try {
      await this.client.delete('/api/delete', {
        data: { name: modelName },
      });
      return true;
    } catch (error) {
      throw new Error(`Failed to delete model: ${error.message}`);
    }
  }

  /**
   * Generate completion (non-streaming)
   */
  async generate(modelName, prompt, options = {}) {
    try {
      const response = await this.client.post('/api/generate', {
        model: modelName,
        prompt,
        stream: false,
        ...options,
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to generate: ${error.message}`);
    }
  }

  /**
   * Generate completion with streaming
   */
  async generateStream(modelName, prompt, options = {}, onProgress) {
    try {
      const response = await this.client.post(
        '/api/generate',
        {
          model: modelName,
          prompt,
          stream: true,
          ...options,
        },
        { responseType: 'stream' }
      );

      return new Promise((resolve, reject) => {
        let buffer = '';
        let fullResponse = '';

        response.data.on('data', (chunk) => {
          buffer += chunk.toString();
          const lines = buffer.split('\n');
          buffer = lines.pop(); // Keep incomplete line

          lines.forEach((line) => {
            if (line.trim()) {
              try {
                const data = JSON.parse(line);
                if (data.response) {
                  fullResponse += data.response;
                  if (onProgress) {
                    onProgress({
                      text: data.response,
                      fullText: fullResponse,
                      done: data.done || false,
                    });
                  }
                }
                if (data.done) {
                  resolve({ response: fullResponse });
                }
              } catch (e) {
                // Ignore parsing errors
              }
            }
          });
        });

        response.data.on('error', reject);
      });
    } catch (error) {
      throw new Error(`Failed to generate stream: ${error.message}`);
    }
  }

  /**
   * Load model into memory
   */
  async loadModel(modelName) {
    try {
      // Generate avec prompt vide pour forcer le chargement
      await this.generate(modelName, '', { max_tokens: 1 });
      return true;
    } catch (error) {
      throw new Error(`Failed to load model: ${error.message}`);
    }
  }
}

module.exports = OllamaClient;
