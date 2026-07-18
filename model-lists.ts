import 'dotenv/config';
import { ModelServiceClient } from '@google-ai/generativelanguage/build/src/v1beta';

async function listModels() {
  const client = new ModelServiceClient({
    apiKey: process.env.GEMINI_API_KEY,
  });

  try {
    // listModels returns [IModel[]], so destructure the first element
    const [models] = await client.listModels({});

    console.log('Available models:');
    models.forEach((model) => {
      console.log(
        `- ${model.name} (Capabilities: ${model.supportedGenerationMethods?.join(', ') || 'unknown'})`,
      );
    });
  } catch (err) {
    console.error('Error listing models:', err);
  }
}

listModels();
