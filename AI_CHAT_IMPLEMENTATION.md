# BC AI Chat Implementation

## Overview
The BC AI Chat system provides intelligent assistance to students in the Library Management System. The AI assistant helps with book recommendations, library services, and academic support.

## Features

### 🤖 AI Assistant Capabilities
- **Personalized Greetings**: Uses student's name and course information
- **Book Recommendations**: Suggests books based on student's course and interests
- **Real-time Book Catalog**: Access to current library inventory
- **Academic Support**: Provides study tips and research guidance
- **Friendly Interface**: Enthusiastic and helpful personality with emojis

### 💭 Thinking Process
- **Transparent AI**: Shows thinking process when enabled
- **Context Awareness**: Remembers conversation history (1-10 messages)
- **Smart Memory Management**: Automatically clears old conversations

### 🎨 User Interface
- **Modern Chat Widget**: Floating chat interface
- **Minimizable**: Can be collapsed/expanded
- **Responsive Design**: Works on desktop and mobile
- **Dark Mode Support**: Adapts to user's theme preference

## Technical Implementation

### Backend Components

#### 1. AI Chat Service (`services/aiChatService.js`)
```javascript
// Features:
- Multiple HuggingFace API token fallback
- DeepSeek-R1 model integration
- Context-aware responses
- Fallback error handling
```

#### 2. Chat Routes (`routes/chat.js`)
```javascript
// Endpoints:
- POST /api/v1/chat/message - Send message to AI
- DELETE /api/v1/chat/history - Clear conversation
- GET /api/v1/chat/history - Get conversation history
```

#### 3. Environment Configuration
```env
# HuggingFace API Tokens (fallback system)
HF_1=your_huggingface_token_1
HF_2=your_huggingface_token_2
# ... (6 tokens total)

# AI Model Configuration
AI_MODEL=deepseek-ai/DeepSeek-R1-0528-Qwen3-8B:novita
AI_BASE_URL=https://router.huggingface.co/v1
```

### Frontend Components

#### 1. Chat Service (`services/chat.service.ts`)
```typescript
// Features:
- HTTP client for API communication
- Message state management
- Real-time message updates
- Error handling
```

#### 2. AI Chat Component (`components/ai-chat/ai-chat.component.ts`)
```typescript
// Features:
- Modern chat interface
- Typing indicators
- Thinking process display
- Message history
- Auto-scroll functionality
```

## AI Personality & Context

### System Prompt
The AI is instructed to be:
- **BC AI**: Friendly library assistant for Benedicto College
- **Team Recognition**: Created by 6 developers (Nathaniel, Marneil, Renfred, Aleson, Arjane, Jevy)
- **Student-Focused**: Provides academic and library assistance
- **Contextual**: Uses student's name, course, and available books

### Response Guidelines
- Keep responses 50-150 words typically
- Use student's name in greetings
- Include relevant emojis
- Focus on library and academic topics
- Provide book recommendations based on course

## API Integration

### HuggingFace Router
- **Model**: DeepSeek-R1-0528-Qwen3-8B (Novita)
- **Fallback System**: 6 API tokens for reliability
- **Token Management**: Automatic rotation on failure
- **Error Handling**: Graceful fallback responses

### Request Format
```json
{
  "model": "deepseek-ai/DeepSeek-R1-0528-Qwen3-8B:novita",
  "messages": [
    {"role": "system", "content": "System prompt with context"},
    {"role": "user", "content": "User message"}
  ],
  "max_tokens": 200,
  "temperature": 0.7
}
```

## Database Integration

### User Context
- Fetches student information (name, course, department, email)
- Loads available books for recommendations
- Maintains conversation history in memory

### Book Recommendations
- Real-time access to library catalog
- Filters by availability
- Considers student's course and interests

## Usage Instructions

### For Students
1. **Access**: Chat widget appears on student dashboard
2. **Interaction**: Click to open, type messages, press Enter
3. **Features**: Toggle "Show AI thinking" to see reasoning process
4. **History**: Conversations persist during session

### For Developers
1. **Testing**: Run `node test-ai-chat.js` to test AI service
2. **Configuration**: Update API tokens in `.env` file
3. **Customization**: Modify system prompt in `aiChatService.js`

## Error Handling

### Fallback System
- **API Failures**: Tries multiple tokens sequentially
- **Network Issues**: Provides friendly error messages
- **Token Exhaustion**: Falls back to predefined responses

### User Experience
- Never shows technical errors to users
- Always provides helpful fallback responses
- Maintains friendly personality even during errors

## Security Considerations

### Data Privacy
- No conversation data stored permanently
- User context limited to necessary information
- API tokens secured in environment variables

### Rate Limiting
- Inherits from main application rate limiting
- Token rotation prevents API abuse
- Conversation memory limits prevent excessive usage

## Future Enhancements

### Planned Features
- **Persistent Chat History**: Database storage for conversations
- **Advanced Recommendations**: ML-based book suggestions
- **Multi-language Support**: Support for different languages
- **Voice Integration**: Speech-to-text capabilities
- **File Attachments**: Share documents with AI

### Scalability
- **Redis Integration**: For distributed conversation storage
- **Load Balancing**: Multiple AI service instances
- **Caching**: Frequently asked questions cache
- **Analytics**: Usage tracking and optimization

## Troubleshooting

### Common Issues
1. **AI Not Responding**: Check API tokens and network connectivity
2. **Slow Responses**: Verify HuggingFace service status
3. **Context Issues**: Ensure user is properly authenticated
4. **UI Problems**: Check browser console for JavaScript errors

### Debug Mode
Enable debug logging by setting `NODE_ENV=development` in backend.

## Team Credits
Created by the talented development team:
- **Nathaniel Inocando**
- **Marneil Cabahug** 
- **Renfred Cornejo**
- **Aleson Irag**
- **Arjane Cabatingan**
- **Jevy Castro**

---

*BC AI - Your friendly library assistant at Benedicto College* 🤖📚