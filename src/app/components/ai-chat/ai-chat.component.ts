import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, ChatMessage } from '../../services/chat.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-container" [class.minimized]="isMinimized">
      <!-- Chat Header -->
      <div class="chat-header" (click)="toggleMinimize()">
        <div class="header-content">
          <div class="ai-avatar">🤖</div>
          <div class="ai-info">
            <h4>BC AI Assistant</h4>
            <span class="status" [class.online]="isOnline">{{ isOnline ? 'Online' : 'Offline' }}</span>
          </div>
        </div>
        <button class="minimize-btn" [innerHTML]="isMinimized ? '▲' : '▼'"></button>
      </div>

      <!-- Chat Body -->
      <div class="chat-body" *ngIf="!isMinimized">
        <div class="messages-container" #messagesContainer>
          <div class="welcome-message" *ngIf="messages.length === 0">
            <div class="ai-avatar">🤖</div>
            <div class="message-content">
              <p>Hi there! 👋 I'm BC AI, your friendly library assistant!</p>
              <p>I'm here to help you with book recommendations, library services, and academic support. How can I assist you today? 😊</p>
            </div>
          </div>

          <div *ngFor="let message of messages" class="message" [class.user]="message.role === 'user'" [class.assistant]="message.role === 'assistant'">
            <div class="message-avatar" *ngIf="message.role === 'assistant'">🤖</div>
            <div class="message-content">
              <p [innerHTML]="formatMessage(message.content)"></p>
              <span class="timestamp">{{ formatTime(message.timestamp) }}</span>
            </div>
            <div class="message-avatar user-avatar" *ngIf="message.role === 'user'">👤</div>
          </div>

          <div *ngIf="isLoading" class="message assistant">
            <div class="message-avatar">🤖</div>
            <div class="message-content">
              <div class="thinking-indicator" *ngIf="showThinking && currentThinking">
                <div class="thinking-box">
                  <small>💭 {{ currentThinking }}</small>
                </div>
              </div>
              <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>

        <!-- Input Area -->
        <div class="chat-input">
          <div class="thinking-toggle">
            <label>
              <input type="checkbox" [(ngModel)]="showThinking">
              <span>Show AI thinking 💭</span>
            </label>
          </div>
          <div class="input-container">
            <input 
              type="text" 
              [(ngModel)]="currentMessage" 
              (keyup.enter)="sendMessage()"
              [disabled]="isLoading"
              placeholder="Ask me anything about the library... 📚"
              #messageInput>
            <button 
              (click)="sendMessage()" 
              [disabled]="isLoading || !currentMessage.trim()"
              class="send-btn">
              {{ isLoading ? '⏳' : '📤' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chat-container {
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 350px;
      max-height: 500px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
      border: 1px solid #e1e5e9;
      z-index: 1000;
      transition: all 0.3s ease;
    }

    .chat-container.minimized {
      max-height: 60px;
    }

    .chat-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 12px 16px;
      border-radius: 12px 12px 0 0;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .ai-avatar {
      font-size: 24px;
    }

    .ai-info h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
    }

    .status {
      font-size: 11px;
      opacity: 0.8;
    }

    .status.online {
      color: #4ade80;
    }

    .minimize-btn {
      background: none;
      border: none;
      color: white;
      font-size: 16px;
      cursor: pointer;
      padding: 4px;
    }

    .chat-body {
      display: flex;
      flex-direction: column;
      height: 400px;
    }

    .messages-container {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .welcome-message {
      display: flex;
      gap: 10px;
      align-items: flex-start;
    }

    .welcome-message .ai-avatar {
      font-size: 20px;
    }

    .message {
      display: flex;
      gap: 8px;
      align-items: flex-start;
    }

    .message.user {
      flex-direction: row-reverse;
    }

    .message-avatar {
      font-size: 18px;
      flex-shrink: 0;
    }

    .user-avatar {
      background: #667eea;
      color: white;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
    }

    .message-content {
      max-width: 80%;
      background: #f8f9fa;
      padding: 8px 12px;
      border-radius: 12px;
      position: relative;
    }

    .message.user .message-content {
      background: #667eea;
      color: white;
    }

    .message-content p {
      margin: 0;
      font-size: 13px;
      line-height: 1.4;
    }

    .timestamp {
      font-size: 10px;
      opacity: 0.6;
      display: block;
      margin-top: 4px;
    }

    .thinking-indicator {
      margin-bottom: 8px;
    }

    .thinking-box {
      background: #e3f2fd;
      border: 1px solid #bbdefb;
      border-radius: 8px;
      padding: 6px 10px;
      font-style: italic;
    }

    .typing-indicator {
      display: flex;
      gap: 4px;
      align-items: center;
    }

    .typing-indicator span {
      width: 6px;
      height: 6px;
      background: #667eea;
      border-radius: 50%;
      animation: typing 1.4s infinite ease-in-out;
    }

    .typing-indicator span:nth-child(2) {
      animation-delay: 0.2s;
    }

    .typing-indicator span:nth-child(3) {
      animation-delay: 0.4s;
    }

    @keyframes typing {
      0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
      40% { transform: scale(1); opacity: 1; }
    }

    .chat-input {
      border-top: 1px solid #e1e5e9;
      padding: 12px;
    }

    .thinking-toggle {
      margin-bottom: 8px;
    }

    .thinking-toggle label {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: #666;
      cursor: pointer;
    }

    .thinking-toggle input[type="checkbox"] {
      width: 12px;
      height: 12px;
    }

    .input-container {
      display: flex;
      gap: 8px;
    }

    .input-container input {
      flex: 1;
      padding: 8px 12px;
      border: 1px solid #e1e5e9;
      border-radius: 20px;
      font-size: 13px;
      outline: none;
    }

    .input-container input:focus {
      border-color: #667eea;
    }

    .send-btn {
      background: #667eea;
      color: white;
      border: none;
      border-radius: 50%;
      width: 36px;
      height: 36px;
      cursor: pointer;
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .send-btn:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    /* Scrollbar styling */
    .messages-container::-webkit-scrollbar {
      width: 4px;
    }

    .messages-container::-webkit-scrollbar-track {
      background: #f1f1f1;
    }

    .messages-container::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 2px;
    }
  `]
})
export class AiChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('messageInput') messageInput!: ElementRef;

  messages: ChatMessage[] = [];
  currentMessage = '';
  isLoading = false;
  isMinimized = false;
  isOnline = true;
  showThinking = false;
  currentThinking = '';
  
  private subscription: Subscription = new Subscription();
  private shouldScrollToBottom = false;

  constructor(private chatService: ChatService) {}

  ngOnInit() {
    this.subscription.add(
      this.chatService.messages$.subscribe(messages => {
        this.messages = messages;
        this.shouldScrollToBottom = true;
      })
    );
  }

  ngAfterViewChecked() {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  toggleMinimize() {
    this.isMinimized = !this.isMinimized;
  }

  sendMessage() {
    if (!this.currentMessage.trim() || this.isLoading) return;

    const message = this.currentMessage.trim();
    this.currentMessage = '';
    this.isLoading = true;

    this.chatService.sendMessage(message).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success && response.data) {
          this.currentThinking = response.data.thinking;
          setTimeout(() => {
            this.chatService.addAssistantMessage(response.data!.message, response.data!.timestamp);
            this.currentThinking = '';
          }, this.showThinking ? 1500 : 500);
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Chat error:', error);
        this.chatService.addAssistantMessage(
          "Sorry, I'm having trouble connecting right now. Please try again! 😊",
          new Date().toISOString()
        );
      }
    });
  }

  formatMessage(content: string): string {
    return content.replace(/\n/g, '<br>');
  }

  formatTime(timestamp?: string): string {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private scrollToBottom() {
    if (this.messagesContainer) {
      const element = this.messagesContainer.nativeElement;
      element.scrollTop = element.scrollHeight;
    }
  }
}