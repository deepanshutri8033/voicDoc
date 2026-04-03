import { generateChatResponse } from '../services/gptService.js';

// @desc    Get AI assistant response
// @route   POST /api/ai/chat
// @access  Private
export const getAIChatResponse = async (req, res) => {
  try {
    const { message, context } = req.body;
    if (!message) {
      return res.status(400).json({ message: 'Input message is required' });
    }

    const aiResponse = await generateChatResponse(message, {
      village: req.user.village,
      name: req.user.name,
      role: req.user.role,
      data: context || null
    });

    res.json({ response: aiResponse });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
