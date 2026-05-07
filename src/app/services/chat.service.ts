import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface ChatResponse {
  success: boolean;
  data?: {
    message: string;
    thinking: string;
    timestamp: string;
  };
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = `${environment.apiUrl}/chat`;
  private messagesSubject = new BehaviorSubject<ChatMessage[]>([]);
  public messages$ = this.messagesSubject.asObservable();

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  sendMessage(message: string): Observable<ChatResponse> {
    const headers = this.getHeaders();
    
    // Add user message to local state
    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };
    
    const currentMessages = this.messagesSubject.value;
    this.messagesSubject.next([...currentMessages, userMessage]);

    return this.http.post<ChatResponse>(`${this.apiUrl}/message`, { message }, { headers });
  }

  addAssistantMessage(content: string, timestamp: string): void {
    const assistantMessage: ChatMessage = {
      role: 'assistant',
      content,
      timestamp
    };
    
    const currentMessages = this.messagesSubject.value;
    this.messagesSubject.next([...currentMessages, assistantMessage]);
  }

  clearHistory(): Observable<any> {
    const headers = this.getHeaders();
    this.messagesSubject.next([]);
    return this.http.delete(`${this.apiUrl}/history`, { headers });
  }

  getHistory(): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get(`${this.apiUrl}/history`, { headers });
  }

  getMessages(): ChatMessage[] {
    return this.messagesSubject.value;
  }
}