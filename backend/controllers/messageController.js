import Message from '../models/Message.js';
import User from '../models/User.js';

// @desc    Get message history by roomId (ASHA-Supervisor)
// @route   GET /api/messages/history/:roomId
// @access  Private
export const getChatHistoryByRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const messages = await Message.find({ roomId }).sort({ createdAt: 1 });

    // Mark messages as read for the receiver
    await Message.updateMany(
      { roomId, receiver: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get message history
// @route   GET /api/messages/:otherUserId
// @access  Private
export const getMessages = async (req, res) => {
  try {
    const otherUserId = req.params.otherUserId;
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: otherUserId },
        { sender: otherUserId, receiver: req.user._id }
      ]
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get recent chat list
// @route   GET /api/messages
// @access  Private
export const getRecentChats = async (req, res) => {
  try {
    // For ASHA: Get all citizens she has messaged with
    // For Citizen: Just get her ASHA worker (simplified for now)
    
    if (req.user.role === 'citizen') {
      const asha = await User.findOne({ role: 'asha', village: req.user.village });
      if (!asha) return res.json([]);
      
      const lastMsg = await Message.findOne({
        $or: [
          { sender: req.user._id, receiver: asha._id },
          { sender: asha._id, receiver: req.user._id }
        ]
      }).sort({ createdAt: -1 });

      return res.json([{
        user: { _id: asha._id, name: asha.name, role: 'asha' },
        lastMessage: lastMsg
      }]);
    }

    // For ASHA: Find all unique senders/receivers
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    }).sort({ createdAt: -1 });

    const chatPartners = new Set();
    const recentChats = [];

    for (const msg of messages) {
      const partnerId = msg.sender.toString() === req.user._id.toString() 
        ? msg.receiver.toString() 
        : msg.sender.toString();
        
      if (!chatPartners.has(partnerId)) {
        chatPartners.add(partnerId);
        const partner = await User.findById(partnerId).select('name role village profilePhoto');
        if (partner) {
          recentChats.push({
            user: partner,
            lastMessage: msg
          });
        }
      }
    }

    res.json(recentChats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { receiverId, text } = req.body;
    
    if (!receiverId || !text) {
      return res.status(400).json({ message: 'Receiver and text are required' });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      text,
      senderRole: req.user.role,
      createdAt: new Date()
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
